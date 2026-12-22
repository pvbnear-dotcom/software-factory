/**
 * LLMIntentParser - Interpretação de intenção usando LLM.
 *
 * Substitui o RuleBasedIntentParser (baseado em keywords fixas) por uma
 * interpretação com linguagem natural mais complexa, respeitando o mesmo
 * contrato de retorno (`IntentAnalysis`).
 *
 * Em caso de falha do LLM (sem API key, erro de rede, etc.), faz fallback
 * automático para o RuleBasedIntentParser.
 */

import {
  AgentId,
  Domain,
  Action,
} from "@software-factory/agents-core";
import { z } from "zod";
import { FlowStep, OrchestrationRequest } from "./types";
import { RuleBasedIntentParser, IntentAnalysis } from "./intent-parser";
import { ILLMClient, createLLMClient, LLMMessage } from "./llm-client";

/**
 * Schema de validação da resposta JSON do LLM.
 */
const IntentAnalysisSchema = z.object({
  projectType: z.string(),
  complexity: z.enum(["low", "medium", "high"]),
  domains: z.array(z.string()),
  agents: z.array(z.string()),
  recommendedSteps: z.array(
    z.enum([
      "discovery",
      "design",
      "architecture",
      "implementation",
      "validation",
      "delivery",
    ])
  ),
  skipSteps: z.array(
    z.enum([
      "discovery",
      "design",
      "architecture",
      "implementation",
      "validation",
      "delivery",
    ])
  ),
  confidence: z.number().min(0).max(100),
  rationale: z.string(),
});

export type LLMIntentAnalysis = z.infer<typeof IntentAnalysisSchema>;

/**
 * Domínios válidos do agents-core (para orientar o LLM).
 */
const VALID_DOMAINS: Domain[] = [
  "ux-research",
  "ui-design",
  "design-system",
  "accessibility",
  "usability-testing",
  "design-tokens",
  "system-architecture",
  "tech-stack-selection",
  "code-standards",
  "adr",
  "performance-engineering",
  "security-engineering",
  "testing-strategy",
  "ci-cd",
  "technical-debt",
  "product-strategy",
  "requirements-engineering",
  "backlog-management",
  "stakeholder-management",
  "metrics-kpis",
  "roadmap-planning",
  "infrastructure",
  "deployment",
  "monitoring",
  "incident-response",
  "test-planning",
  "test-automation",
  "quality-gates",
  "threat-modeling",
  "vulnerability-assessment",
  "compliance",
  "backend-development",
  "frontend-development",
  "ui-implementation",
  "state-management",
  "api-development",
  "database-design",
] as Domain[];

/**
 * Agentes válidos do agents-core.
 */
const VALID_AGENTS: AgentId[] = [
  "ux-designer",
  "tech-lead",
  "product-manager",
  "devops",
  "qa",
  "security",
  "backend-developer",
  "frontend-developer",
] as AgentId[];

/**
 * Etapas válidas do fluxo.
 */
const VALID_STEPS: FlowStep[] = [
  "discovery",
  "design",
  "architecture",
  "implementation",
  "validation",
  "delivery",
] as FlowStep[];

const SYSTEM_PROMPT = `
Você é um arquiteto de software especialista da Software Factory. Sua tarefa é analisar a requisição livre de um usuário e determinar:

1. O tipo de projeto (web-app, mobile-app, api, desktop-app, cli, etc.)
2. A complexidade (low, medium, high)
3. Quais domínios de competência são necessários (lista abaixo)
4. Quais agentes especializados devem ser acionados (lista abaixo)
5. Quais etapas do fluxo padrão devem ser executadas (lista abaixo)
6. Quais etapas podem ser puladas
7. Um nível de confiança (0-100)
8. Uma justificativa curta em português

Domínios válidos: ${VALID_DOMAINS.join(", ")}

Agentes válidos: ${VALID_AGENTS.join(", ")}

Etapas do fluxo padrão:
- discovery: Product Manager (PRD, requisitos, backlog, roadmap)
- design: UX Designer (pesquisa, personas, wireframes, design system)
- architecture: Tech Lead (arquitetura, ADRs, stack, CI/CD)
- implementation: Paralelo (DevOps, Backend, Frontend, QA)
- validation: QA + Security (quality gates, threat modeling, compliance)
- delivery: PM + Tech Lead + DevOps (deploy checklist, release notes)

Regras de negócio:
- SEMPRE incluir "discovery" e "delivery" no recommendedSteps
- Se houver UI/UX na requisição, incluir "design"
- Se houver backend, API, banco de dados ou infraestrutura, incluir "implementation"
- Se houver QA, testes, segurança ou complexidade média/alta, incluir "validation"
- Se a requisição for muito vaga ou genérica, mantenha confidence baixo e inclua apenas discovery + delivery
- skipSteps deve conter apenas etapas que NÃO estão em recommendedSteps

Retorne APENAS um objeto JSON válido, sem markdown, sem texto antes ou depois. Campos obrigatórios:
- projectType: string
- complexity: "low" | "medium" | "high"
- domains: string[]
- agents: string[]
- recommendedSteps: string[]
- skipSteps: string[]
- confidence: number (0-100)
- rationale: string (em português)

Requisição do usuário:
{{USER_REQUEST}}
`.trim();

/**
 * Parser de intenção baseado em LLM.
 */
export class LLMIntentParser {
  private readonly text: string;
  private readonly llm: ILLMClient;
  private readonly fallback: RuleBasedIntentParser;

  constructor(text: string, llm?: ILLMClient) {
    this.text = text;
    this.llm = llm ?? createLLMClient();
    this.fallback = new RuleBasedIntentParser(text);
  }

  /**
   * Analisa a requisição do usuário usando LLM, com fallback para regras
   * caso o LLM não esteja disponível ou falhe.
   */
  async analyze(): Promise<IntentAnalysis> {
    try {
      const rawResponse = await this.llm.chat([
        { role: "system", content: SYSTEM_PROMPT.replace("{{USER_REQUEST}}", this.text) },
        { role: "user", content: this.text },
      ]);

      const parsed = this.extractAndValidateJSON(rawResponse);

      return this.buildIntentAnalysis(parsed);
    } catch (err) {
      // Fallback silencioso para o parser baseado em regras
      console.warn(
        `[LLMIntentParser] LLM falhou, usando RuleBasedIntentParser como fallback: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
      return this.fallback.analyze();
    }
  }

  /**
   * Extrai o objeto JSON da resposta do LLM (tenta parsear direto, senão
     * procura por um bloco JSON dentro do texto).
   */
  private extractAndValidateJSON(rawResponse: string): LLMIntentAnalysis {
    let jsonStr = rawResponse.trim();

    // Se a resposta estiver envolta em markdown code block, remove as crases
    const codeBlockMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (codeBlockMatch) {
      jsonStr = codeBlockMatch[1].trim();
    } else {
      // Tenta extrair o primeiro objeto JSON encontrado
      const braceStart = jsonStr.indexOf("{");
      const braceEnd = jsonStr.lastIndexOf("}");
      if (braceStart !== -1 && braceEnd !== -1 && braceEnd > braceStart) {
        jsonStr = jsonStr.substring(braceStart, braceEnd + 1);
      }
    }

    const parsed = JSON.parse(jsonStr);
    return IntentAnalysisSchema.parse(parsed);
  }

  private buildIntentAnalysis(parsed: LLMIntentAnalysis): IntentAnalysis {
    // Sanitiza domínios: remove itens inválidos
    const domains = parsed.domains.filter((d) => VALID_DOMAINS.includes(d as Domain)) as Domain[];

    // Sanitiza agentes: remove itens inválidos
    const agents = parsed.agents.filter((a) => VALID_AGENTS.includes(a as AgentId)) as AgentId[];

    // Sanitiza etapas: remove itens inválidos
    const recommendedSteps = parsed.recommendedSteps.filter((s) =>
      VALID_STEPS.includes(s as FlowStep)
    ) as FlowStep[];

    const skipSteps = parsed.skipSteps.filter((s) =>
      VALID_STEPS.includes(s as FlowStep)
    ) as FlowStep[];

    // Garante que discovery e delivery estejam sempre presentes
    if (!recommendedSteps.includes("discovery")) {
      recommendedSteps.push("discovery");
    }
    if (!recommendedSteps.includes("delivery")) {
      recommendedSteps.push("delivery");
    }

    // skipSteps não deve conter etapas recomendadas
    const filteredSkipSteps = skipSteps.filter((s) => !recommendedSteps.includes(s));

    return {
      projectType: parsed.projectType || "web-app",
      complexity: parsed.complexity || "medium",
      domains: domains.length > 0 ? domains : ["requirements-engineering", "system-architecture"],
      agents: agents.length > 0 ? agents : ["product-manager", "tech-lead"],
      recommendedSteps,
      skipSteps: filteredSkipSteps,
      confidence: parsed.confidence ?? 50,
      rationale: parsed.rationale || "Análise realizada pelo LLMIntentParser.",
    };
  }
}

/**
 * Função de conveniência para criar um OrchestrationRequest a partir de um texto livre.
 * (Mantida para compatibilidade com o RuleBasedIntentParser.)
 */
export function createOrchestrationRequest(
  userRequest: string,
  opts?: {
    projectName?: string;
    projectDescription?: string;
    preferredAgents?: AgentId[];
    skipSteps?: FlowStep[];
    dryRun?: boolean;
  }
): OrchestrationRequest {
  return {
    userRequest,
    projectName: opts?.projectName,
    projectDescription: opts?.projectDescription,
    preferredAgents: opts?.preferredAgents,
    skipSteps: opts?.skipSteps,
    dryRun: opts?.dryRun ?? false,
  };
}
