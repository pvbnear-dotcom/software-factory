/**
 * IntentParser - Interpreta a requisição do usuário e decide
 * quais etapas e agentes do fluxo padrão devem ser acionados.
 *
 * Implementação baseada em regras (keywords). Pode ser estendida
 * com um LLM no futuro para interpretar linguagem natural mais complexa.
 */

import {
  AgentId,
  Domain,
  Action,
} from "@software-factory/agents-core";
import { FlowStep, OrchestrationRequest } from "./types";

/**
 * Palavras-chave por domínio para classificação simples da intenção
 */
const DOMAIN_KEYWORDS: Record<Domain, string[]> = {
  // UX Designer
  "ux-research": ["pesquisa", "usuario", "user", "persona", "entrevista", "journey"],
  "ui-design": ["interface", "tela", "layout", "visual", "tema", "cor", "tipografia"],
  "design-system": ["design system", "sistema de design", "tokens", "componentes", "biblioteca"],
  "accessibility": ["acessibilidade", "wcag", "aria", "inclusivo", "leitor de tela"],
  "usability-testing": ["usabilidade", "teste de usabilidade", "heuristica"],
  "design-tokens": ["tokens", "cores", "spacing", "tipografia"],

  // Tech Lead
  "system-architecture": ["arquitetura", "estrutura", "modular", "microsservicos", "monolito"],
  "tech-stack-selection": ["stack", "tecnologia", "framework", "linguagem", "banco"],
  "code-standards": ["padrao de codigo", "coding standard", "lint", "estilo"],
  "adr": ["adr", "decision record", "decisao de arquitetura"],
  "performance-engineering": ["performance", "escalabilidade", "carga", "latencia"],
  "security-engineering": ["seguranca tecnica", "hardening", "seguranca"],
  "testing-strategy": ["estrategia de teste", "piramide de teste"],
  "ci-cd": ["ci/cd", "pipeline", "deploy", "integracao continua"],
  "technical-debt": ["divida tecnica", "refatoracao", "legacy"],

  // Product Manager
  "product-strategy": ["estrategia", "produto", "visao", "objetivo"],
  "requirements-engineering": ["requisito", "prd", "escopo", "necessidade"],
  "backlog-management": ["backlog", "priorizacao", "rice"],
  "stakeholder-management": ["stakeholder", "parte interessada"],
  "metrics-kpis": ["kpi", "metrica", "okr", "north star"],
  "roadmap-planning": ["roadmap", "cronograma", "trimestral", "epico"],

  // DevOps
  "infrastructure": ["infraestrutura", "nuvem", "aws", "azure", "gcp", "terraform"],
  "deployment": ["deploy", "implantação", "producao", "staging"],
  "monitoring": ["monitoramento", "observabilidade", "prometheus", "grafana"],
  "incident-response": ["incidente", "resposta a incidente", "runbook"],

  // QA
  "test-planning": ["plano de teste", "estrategia de teste", "casos de teste"],
  "test-automation": ["automacao", "automatizacao", "e2e", "unitario", "integracao"],
  "quality-gates": ["quality gate", "portal de qualidade", "cobertura"],

  // Security
  "threat-modeling": ["threat model", "modelagem de ameaca", "stride", "ameaca"],
  "vulnerability-assessment": ["vulnerabilidade", "sast", "dast", "sca", "scan"],
  "compliance": ["compliance", "lgpd", "gdpr", "iso", "soc2"],

  // Developers
  "backend-development": ["backend", "api", "rest", "graphql", "servidor"],
  "frontend-development": ["frontend", "react", "vue", "angular", "cliente"],
  "ui-implementation": ["implementacao ui", "componente", "pagina"],
  "state-management": ["estado", "zustand", "redux", "context", "pinia"],
  "api-development": ["api", "endpoint", "rota", "servico"],
  "database-design": ["banco", "sql", "nosql", "schema", "tabela", "migracao"],
};

/**
 * Mapeamento de keywords de tipo de projeto
 */
const PROJECT_TYPE_KEYWORDS: Record<string, string[]> = {
  "web-app": ["web", "site", "aplicacao web", "spa", "frontend web"],
  "mobile-app": ["mobile", "android", "ios", "aplicativo", "app"],
  "api": ["api", "backend", "servidor", "rest", "graphql", "microsservico"],
  "desktop-app": ["desktop", "electron", "aplicacao desktop"],
  "cli": ["cli", "linha de comando", "terminal", "console"],
};

/**
 * Palavras que indicam complexidade alta
 */
const HIGH_COMPLEXITY_KEYWORDS = [
  "empresa", "enterprise", "escala", "escavel", "multi-tenant",
  "microsservico", "distribuido", "complexo", "grande",
];

/**
 * Resultado da interpretação de intenção
 */
export interface IntentAnalysis {
  projectType: string;
  complexity: "low" | "medium" | "high";
  domains: Domain[];
  agents: AgentId[];
  recommendedSteps: FlowStep[];
  skipSteps: FlowStep[];
  confidence: number;
  rationale: string;
}

/**
 * Parser de intenção baseado em regras
 */
export class RuleBasedIntentParser {
  private readonly text: string;

  constructor(text: string) {
    this.text = text.toLowerCase();
  }

  analyze(): IntentAnalysis {
    const projectType = this.detectProjectType();
    const complexity = this.detectComplexity();
    const domains = this.detectDomains();
    const agents = this.detectAgents(domains);
    const { recommendedSteps, skipSteps } = this.determineFlow(
      projectType,
      complexity,
      domains,
      agents
    );
    const confidence = this.calculateConfidence(domains, agents);

    return {
      projectType,
      complexity,
      domains,
      agents,
      recommendedSteps,
      skipSteps,
      confidence,
      rationale: this.buildRationale(projectType, complexity, domains),
    };
  }

  private detectProjectType(): string {
    for (const [type, keywords] of Object.entries(PROJECT_TYPE_KEYWORDS)) {
      if (keywords.some((kw) => this.text.includes(kw.toLowerCase()))) {
        return type;
      }
    }
    return "web-app"; // default
  }

  private detectComplexity(): "low" | "medium" | "high" {
    if (HIGH_COMPLEXITY_KEYWORDS.some((kw) => this.text.includes(kw))) {
      return "high";
    }
    const hasFrontendOrUI =
      this.text.includes("frontend") ||
      this.text.includes("ui") ||
      this.text.includes("web");
    const hasBackend =
      this.text.includes("api") ||
      this.text.includes("backend") ||
      this.text.includes("servidor") ||
      this.text.includes("rest");
    const hasDatabase =
      this.text.includes("banco") ||
      this.text.includes("sql") ||
      this.text.includes("nosql") ||
      this.text.includes("database");
    const aspectCount = [hasFrontendOrUI, hasBackend, hasDatabase].filter(
      Boolean
    ).length;
    return aspectCount >= 2 ? "medium" : "low";
  }

  private detectDomains(): Domain[] {
    const found: Domain[] = [];
    for (const [domain, keywords] of Object.entries(DOMAIN_KEYWORDS)) {
      if (keywords.some((kw) => this.text.includes(kw.toLowerCase()))) {
        found.push(domain as Domain);
      }
    }
    // Sempre incluir domínios essenciais se nenhum foi detectado explicitamente
    if (found.length === 0) {
      return [
        "requirements-engineering",
        "system-architecture",
        "backend-development",
        "frontend-development",
      ] as Domain[];
    }
    return found;
  }

  private detectAgents(domains: Domain[]): AgentId[] {
    const agents = new Set<AgentId>();
    for (const domain of domains) {
      // Mapeamento domínio -> agente (do DOMAIN_TO_AGENT do agents-core)
      const agent = this.domainToAgent(domain);
      if (agent) agents.add(agent);
    }
    return Array.from(agents);
  }

  private domainToAgent(domain: Domain): AgentId | null {
    const mapping: Record<Domain, AgentId> = {
      "ux-research": "ux-designer",
      "ui-design": "ux-designer",
      "design-system": "ux-designer",
      "accessibility": "ux-designer",
      "usability-testing": "ux-designer",
      "design-tokens": "ux-designer",
      "system-architecture": "tech-lead",
      "tech-stack-selection": "tech-lead",
      "code-standards": "tech-lead",
      "adr": "tech-lead",
      "performance-engineering": "tech-lead",
      "security-engineering": "tech-lead",
      "testing-strategy": "tech-lead",
      "ci-cd": "tech-lead",
      "technical-debt": "tech-lead",
      "product-strategy": "product-manager",
      "requirements-engineering": "product-manager",
      "backlog-management": "product-manager",
      "stakeholder-management": "product-manager",
      "metrics-kpis": "product-manager",
      "roadmap-planning": "product-manager",
      "infrastructure": "devops",
      "deployment": "devops",
      "monitoring": "devops",
      "incident-response": "devops",
      "test-planning": "qa",
      "test-automation": "qa",
      "quality-gates": "qa",
      "threat-modeling": "security",
      "vulnerability-assessment": "security",
      "compliance": "security",
      "backend-development": "backend-developer",
      "frontend-development": "frontend-developer",
      "ui-implementation": "frontend-developer",
      "state-management": "frontend-developer",
      "api-development": "backend-developer",
      "database-design": "backend-developer",
    };
    return mapping[domain] || null;
  }

  private determineFlow(
    projectType: string,
    complexity: "low" | "medium" | "high",
    domains: Domain[],
    agents: AgentId[]
  ): { recommendedSteps: FlowStep[]; skipSteps: FlowStep[] } {
    const allSteps: FlowStep[] = [
      "discovery",
      "design",
      "architecture",
      "implementation",
      "validation",
      "delivery",
    ];

    // Sempre incluir discovery (requisitos)
    const recommended: FlowStep[] = ["discovery"];

    // Se houver domínios de UX/UI, incluir design
    const hasUX = domains.some(
      (d) =>
        d.startsWith("ux-") ||
        d === "ui-design" ||
        d === "design-system" ||
        d === "accessibility" ||
        d === "design-tokens"
    );
    if (hasUX || complexity !== "low") {
      recommended.push("design");
    }

    // Sempre incluir architecture para projetos não-triviais
    if (complexity !== "low" || domains.includes("system-architecture")) {
      recommended.push("architecture");
    }

    // Implementation sempre incluída se houver desenvolvedores ou infra
    const hasDevOrInfra =
      agents.includes("backend-developer") ||
      agents.includes("frontend-developer") ||
      agents.includes("devops") ||
      domains.includes("infrastructure") ||
      domains.includes("database-design") ||
      domains.includes("api-development");
    if (hasDevOrInfra || complexity !== "low") {
      recommended.push("implementation");
    }

    // Validation se houver QA/security ou complexidade média/alta
    const hasQAOrSec =
      agents.includes("qa") ||
      agents.includes("security") ||
      domains.includes("test-planning") ||
      domains.includes("threat-modeling") ||
      domains.includes("compliance");
    if (hasQAOrSec || complexity !== "low") {
      recommended.push("validation");
    }

    // Delivery sempre no final
    recommended.push("delivery");

    const skip = allSteps.filter((s) => !recommended.includes(s));
    return { recommendedSteps: recommended, skipSteps: skip };
  }

  private calculateConfidence(domains: Domain[], agents: AgentId[]): number {
    let score = 0;
    if (domains.length > 0) score += 40;
    if (agents.length > 0) score += 30;
    if (this.text.length > 20) score += 20;
    if (this.text.length > 50) score += 10;
    return Math.min(score, 100);
  }

  private buildRationale(
    projectType: string,
    complexity: "low" | "medium" | "high",
    domains: Domain[]
  ): string {
    return `Projeto detectado como "${projectType}" com complexidade "${complexity}". ` +
      `Domínios identificados: ${domains.join(", ")}. ` +
      `Fluxo recomendado com base nas travas de competência e domínio de cada agente.`;
  }
}

/**
 * Exporta o parser baseado em LLM para uso pelo orchestrator.
 * Reexportado de ./llm-intent-parser para manter a API pública estável.
 */
export { LLMIntentParser, LLMIntentAnalysis } from "./llm-intent-parser";

/**
 * Função de conveniência para criar um OrchestrationRequest a partir de um texto livre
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
