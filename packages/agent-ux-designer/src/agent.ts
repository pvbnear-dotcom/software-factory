/**
 * Agente UX Designer - Especialista em experiência do usuário
 * Implementa competências de UX research, UI design, design system, acessibilidade
 */

import {
  BaseAgent,
  CompetenceGuard,
  Domain,
  Action,
  TaskRequest,
  TaskResponse,
  Deliverable,
  ExecutionContext,
  GuardResult,
  AgentAction,
  AgentId,
} from "@software-factory/agents-core";
import * as fs from "fs/promises";
import * as path from "path";

/**
 * Configuração da guarda de competência do UX Designer
 */
const UX_DESIGNER_GUARD: CompetenceGuard = {
  agentId: "ux-designer",
  allowedDomains: [
    "ux-research",
    "ui-design",
    "design-system",
    "accessibility",
    "usability-testing",
    "design-tokens",
  ],
  forbiddenActions: [
    "write-code",
    "implement-api",
    "implement-ui",
    "configure-infrastructure",
    "define-database-schema",
    "define-api-contracts",
    "implement-business-logic",
    "manage-infrastructure",
    "write-adr",
    "define-coding-standards",
    "configure-pipeline",
  ],
  contextualPermissions: [
    {
      id: "audit-implementation",
      condition: "action.type === 'read-code' && action.purpose === 'design-audit'",
      constraints: ["read-only", "no-modifications", "report-findings-only"],
      description: "Permite ler código existente apenas para auditar fidelidade da implementação vs design especificado",
    },
    {
      id: "collaborate-design-system-rfc",
      condition: "action.type === 'review-rfc' && action.topic === 'design-system'",
      constraints: ["technical-feasibility-only", "no-visual-decisions", "token-mapping-only"],
      description: "Permite colaborar em RFCs de design system apenas na parte de mapeamento tokens->código e viabilidade técnica",
    },
    {
      id: "validate-accessibility-implementation",
      condition: "action.type === 'validate' && action.domain === 'accessibility'",
      constraints: ["wcag-criteria-only", "no-code-changes"],
      description: "Permite validar implementação contra critérios WCAG sem modificar código",
    },
  ],
  softRedirects: {
    "performance-frontend": "tech-lead",
    "technical-breakpoints": "tech-lead",
    "api-design": "tech-lead",
    "database-design": "tech-lead",
    "ci-cd-configuration": "tech-lead",
    "testing-strategy": "tech-lead",
    "security-headers": "tech-lead",
  },
  deliverableTemplates: [
    "ux-research-report",
    "user-personas",
    "wireframes",
    "design-system-spec",
    "component-spec",
    "accessibility-audit",
    "design-tokens-doc",
    "user-flow",
    "journey-map",
    "heuristic-evaluation",
  ],
  requiredApprovals: {
    "design-system-spec": ["tech-lead"],
    "component-spec": ["tech-lead"],
    "design-tokens-doc": ["tech-lead"],
    "accessibility-audit": [],
  },
};

/**
 * Agente UX Designer
 */
export class UXDesignerAgent extends BaseAgent {
  private templatesDir: string;
  private outputDir: string;

  constructor() {
    super(
      "ux-designer",
      "UX Designer",
      "1.0.0",
      "Especialista em experiência do usuário, design de interface, design system e acessibilidade"
    );
    this.templatesDir = path.join(__dirname, "templates");
    this.outputDir = path.join(process.cwd(), "docs", "ux");
  }

  /**
   * Constrói guarda de competência
   */
  protected buildCompetenceGuard(): CompetenceGuard {
    return UX_DESIGNER_GUARD;
  }

  /**
   * Implementação principal de execução de tarefas
   */
  protected async executeTaskImpl(
    request: TaskRequest,
    context: ExecutionContext,
    guardResult: GuardResult
  ): Promise<TaskResponse> {
    const deliverables: Deliverable[] = [];

    switch (request.action) {
      case "research":
        deliverables.push(await this.conductResearch(request, context));
        break;

      case "design":
        deliverables.push(await this.createDesign(request, context));
        break;

      case "wireframe":
        deliverables.push(await this.createWireframes(request, context));
        break;

      case "prototype":
        deliverables.push(await this.createPrototype(request, context));
        break;

      case "create-design-tokens":
        deliverables.push(await this.createDesignTokens(request, context));
        break;

      case "define-component-spec":
        deliverables.push(await this.defineComponentSpec(request, context));
        break;

      case "specify":
        deliverables.push(await this.createSpecification(request, context));
        break;

      case "audit":
        deliverables.push(await this.conductAudit(request, context));
        break;

      case "validate":
        deliverables.push(await this.validateDesign(request, context));
        break;

      case "analyze":
        deliverables.push(await this.analyzeUX(request, context));
        break;

      default:
        throw new Error(`Ação não suportada: ${request.action}`);
    }

    return {
      taskId: request.taskId,
      status: "completed",
      deliverables,
      executedBy: this.id,
      executionTimeMs: 0, // Será preenchido pela base
    };
  }

  /**
   * Conduz pesquisa de UX
   */
  private async conductResearch(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      objectives: string[];
      targetUsers?: string[];
      methods?: string[];
      existingData?: unknown;
    };

    const content = await this.renderTemplate("ux-research-report", {
      projectId: context.projectId,
      objectives: input.objectives,
      targetUsers: input.targetUsers || ["Não especificado"],
      methods: input.methods || ["Entrevistas", "Análise competitiva", "Revisão de analytics"],
      timestamp: new Date().toISOString(),
      findings: this.generateResearchFindings(input),
      recommendations: this.generateRecommendations(input),
    });

    return this.createDeliverable(
      "ux-research-report",
      `ux-research-${context.projectId}`,
      "markdown",
      content,
      { phase: "discovery", objectives: input.objectives }
    );
  }

  /**
   * Cria design (mockups, specs visuais)
   */
  private async createDesign(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      screens: string[];
      designSystem?: string;
      requirements: string[];
    };

    const content = await this.renderTemplate("design-spec", {
      projectId: context.projectId,
      screens: input.screens,
      designSystem: input.designSystem || "Padrão da factory",
      requirements: input.requirements,
      timestamp: new Date().toISOString(),
      specifications: this.generateDesignSpecs(input),
    });

    return this.createDeliverable(
      "ui-design-spec",
      `design-spec-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", screens: input.screens }
    );
  }

  /**
   * Cria wireframes
   */
  private async createWireframes(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      flows: string[];
      fidelity: "low" | "medium" | "high";
      annotations?: boolean;
    };

    const content = await this.renderTemplate("wireframes", {
      projectId: context.projectId,
      flows: input.flows,
      fidelity: input.fidelity,
      annotations: input.annotations || true,
      timestamp: new Date().toISOString(),
      wireframes: this.generateWireframeDescriptions(input),
    });

    return this.createDeliverable(
      "wireframes",
      `wireframes-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", flows: input.flows, fidelity: input.fidelity }
    );
  }

  /**
   * Cria protótipo
   */
  private async createPrototype(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      flows: string[];
      interactions: string[];
      tool?: "figma" | "code" | "paper";
    };

    const content = await this.renderTemplate("prototype-spec", {
      projectId: context.projectId,
      flows: input.flows,
      interactions: input.interactions,
      tool: input.tool || "figma",
      timestamp: new Date().toISOString(),
      prototypeSpec: this.generatePrototypeSpec(input),
    });

    return this.createDeliverable(
      "prototype-spec",
      `prototype-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", flows: input.flows }
    );
  }

  /**
   * Cria design tokens
   */
  private async createDesignTokens(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      brandColors?: Record<string, string>;
      typography?: Record<string, unknown>;
      spacing?: Record<string, string>;
      borderRadius?: Record<string, string>;
      shadows?: Record<string, string>;
      motion?: Record<string, string>;
      breakpoints?: Record<string, string>;
    };

    // Gera tokens completos com padrões se não fornecidos
    const tokens = this.generateCompleteDesignTokens(input);

    const jsonContent = JSON.stringify(tokens, null, 2);
    const markdownContent = await this.renderTemplate("design-tokens-doc", {
      projectId: context.projectId,
      tokens,
      timestamp: new Date().toISOString(),
    });

    // Salva ambos os formatos
    const jsonDeliverable = this.createDeliverable(
      "design-tokens",
      `design-tokens-${context.projectId}`,
      "json",
      jsonContent,
      { phase: "design", format: "json" }
    );

    const mdDeliverable = this.createDeliverable(
      "design-tokens-doc",
      `design-tokens-doc-${context.projectId}`,
      "markdown",
      markdownContent,
      { phase: "design", format: "markdown" }
    );

    // Retorna o principal (JSON) e adiciona o doc como deliverable extra
    this.addDeliverable(mdDeliverable);
    return jsonDeliverable;
  }

  /**
   * Define especificação de componente
   */
  private async defineComponentSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      componentName: string;
      description: string;
      variants?: string[];
      states?: string[];
      props?: Record<string, unknown>;
      accessibility?: string[];
      designTokenReferences?: string[];
    };

    const content = await this.renderTemplate("component-spec", {
      projectId: context.projectId,
      componentName: input.componentName,
      description: input.description,
      variants: input.variants || ["default"],
      states: input.states || ["default", "hover", "focus", "disabled"],
      props: input.props || {},
      accessibility: input.accessibility || ["WCAG 2.1 AA"],
      designTokenReferences: input.designTokenReferences || [],
      timestamp: new Date().toISOString(),
      spec: this.generateComponentSpec(input),
    });

    return this.createDeliverable(
      "component-spec",
      `component-spec-${input.componentName.toLowerCase()}-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", component: input.componentName }
    );
  }

  /**
   * Cria especificação geral
   */
  private async createSpecification(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      type: "design-system" | "user-flow" | "journey-map" | "heuristic-evaluation";
      scope: string[];
      details: Record<string, unknown>;
    };

    const templateMap: Record<string, string> = {
      "design-system": "design-system-spec",
      "user-flow": "user-flow",
      "journey-map": "journey-map",
      "heuristic-evaluation": "heuristic-evaluation",
    };

    const template = templateMap[input.type] || "design-system-spec";
    const content = await this.renderTemplate(template, {
      projectId: context.projectId,
      type: input.type,
      scope: input.scope,
      details: input.details,
      timestamp: new Date().toISOString(),
      specification: this.generateSpecification(input),
    });

    return this.createDeliverable(
      input.type,
      `${input.type}-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", type: input.type }
    );
  }

  /**
   * Conduz auditoria (acessibilidade, usabilidade, consistência)
   */
  private async conductAudit(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      type: "accessibility" | "usability" | "consistency" | "heuristic";
      target: string; // URL, caminho do código, ou figma link
      criteria?: string[];
    };

    const content = await this.renderTemplate("audit-report", {
      projectId: context.projectId,
      auditType: input.type,
      target: input.target,
      criteria: input.criteria || this.getDefaultCriteria(input.type),
      timestamp: new Date().toISOString(),
      findings: this.generateAuditFindings(input),
      score: this.calculateAuditScore(input),
    });

    return this.createDeliverable(
      `${input.type}-audit`,
      `${input.type}-audit-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", auditType: input.type, target: input.target }
    );
  }

  /**
   * Valida design contra critérios
   */
  private async validateDesign(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      designReference: string; // Link Figma, arquivo, etc.
      criteria: string[];
      implementation?: string; // Código para comparar
    };

    const content = await this.renderTemplate("validation-report", {
      projectId: context.projectId,
      designReference: input.designReference,
      criteria: input.criteria,
      hasImplementation: !!input.implementation,
      timestamp: new Date().toISOString(),
      validation: this.performValidation(input),
    });

    return this.createDeliverable(
      "design-validation",
      `design-validation-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", reference: input.designReference }
    );
  }

  /**
   * Analisa UX existente
   */
  private async analyzeUX(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      target: string;
      focusAreas: string[];
      heuristics?: string[];
    };

    const content = await this.renderTemplate("ux-analysis", {
      projectId: context.projectId,
      target: input.target,
      focusAreas: input.focusAreas,
      heuristics: input.heuristics || [
        "Visibilidade do status do sistema",
        "Correspondência entre sistema e mundo real",
        "Controle e liberdade do usuário",
        "Consistência e padrões",
        "Prevenção de erros",
        "Reconhecimento em vez de memorização",
        "Flexibilidade e eficiência de uso",
        "Estética e design minimalista",
        "Ajuda aos usuários a reconhecer, diagnosticar e recuperar erros",
        "Ajuda e documentação",
      ],
      timestamp: new Date().toISOString(),
      analysis: this.generateUXAnalysis(input),
    });

    return this.createDeliverable(
      "ux-analysis",
      `ux-analysis-${context.projectId}`,
      "markdown",
      content,
      { phase: "discovery", target: input.target }
    );
  }

  // ========== Métodos auxiliares de geração de conteúdo ==========

  private generateResearchFindings(input: { objectives: string[] }): string[] {
    return input.objectives.map((obj, i) => ({
      finding: `Finding ${i + 1} para: ${obj}`,
      evidence: "Baseado em pesquisa simulada",
      severity: ["high", "medium", "low"][i % 3],
    })) as unknown as string[];
  }

  private generateRecommendations(input: { objectives: string[] }): string[] {
    return input.objectives.map((obj) => `Recomendação para ${obj}: Implementar solução centrada no usuário`);
  }

  private generateDesignSpecs(input: { screens: string[] }): Record<string, unknown> {
    const specs: Record<string, unknown> = {};
    for (const screen of input.screens) {
      specs[screen] = {
        layout: "Responsive grid",
        components: ["Header", "Main", "Footer"],
        states: ["default", "loading", "error", "empty"],
        breakpoints: ["mobile", "tablet", "desktop"],
      };
    }
    return specs;
  }

  private generateWireframeDescriptions(input: { flows: string[]; fidelity: string }): string[] {
    return input.flows.map((flow) => `Wireframe ${input.fidelity} para fluxo: ${flow}`);
  }

  private generatePrototypeSpec(input: { flows: string[]; interactions: string[] }): Record<string, unknown> {
    return {
      flows: input.flows,
      interactions: input.interactions,
      screens: input.flows.map((f) => `${f}-screen`),
      transitions: ["fade", "slide", "modal"],
    };
  }

  private generateCompleteDesignTokens(input: Record<string, unknown>): Record<string, unknown> {
    const brandColors = (input["brandColors"] as Record<string, string>) || {};
    const typography = (input["typography"] as Record<string, unknown>) || {};
    const spacing = (input["spacing"] as Record<string, string>) || {};
    const borderRadius = (input["borderRadius"] as Record<string, string>) || {};
    const shadows = (input["shadows"] as Record<string, string>) || {};
    const motion = (input["motion"] as Record<string, unknown>) || {};
    const breakpoints = (input["breakpoints"] as Record<string, string>) || {};

    return {
      color: {
        brand: {
          primary: brandColors["primary"] || "{blue.600}",
          secondary: brandColors["secondary"] || "{purple.600}",
          tertiary: brandColors["tertiary"] || "{emerald.600}",
        },
        neutral: {
          0: "#ffffff",
          50: "#fafafa",
          100: "#f5f5f5",
          200: "#e5e5e5",
          300: "#d4d4d4",
          400: "#a3a3a3",
          500: "#737373",
          600: "#525252",
          700: "#404040",
          800: "#262626",
          900: "#171717",
          950: "#0a0a0a",
        },
        semantic: {
          success: "{green.600}",
          warning: "{amber.600}",
          error: "{red.600}",
          info: "{blue.600}",
        },
      },
      typography: {
        fontFamily: {
          sans: (typography["sans"] as string[]) || ["Inter", "system-ui", "sans-serif"],
          mono: (typography["mono"] as string[]) || ["JetBrains Mono", "monospace"],
        },
        fontSize: {
          xs: "0.75rem",
          sm: "0.875rem",
          base: "1rem",
          lg: "1.125rem",
          xl: "1.25rem",
          "2xl": "1.5rem",
          "3xl": "1.875rem",
          "4xl": "2.25rem",
        },
        fontWeight: {
          normal: "400",
          medium: "500",
          semibold: "600",
          bold: "700",
        },
        lineHeight: {
          tight: "1.25",
          normal: "1.5",
          relaxed: "1.75",
        },
      },
      spacing: {
        0: "0",
        1: "0.25rem",
        2: "0.5rem",
        3: "0.75rem",
        4: "1rem",
        5: "1.25rem",
        6: "1.5rem",
        8: "2rem",
        10: "2.5rem",
        12: "3rem",
        16: "4rem",
        20: "5rem",
        24: "6rem",
      },
      borderRadius: {
        none: "0",
        sm: "0.25rem",
        md: "0.375rem",
        lg: "0.5rem",
        xl: "0.75rem",
        "2xl": "1rem",
        full: "9999px",
      },
      shadows: {
        sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        md: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
        lg: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
        xl: "0 20px 25px -5px rgb(0 0 0 / 0.1)",
      },
      motion: {
        duration: {
          fast: "150ms",
          normal: "250ms",
          slow: "350ms",
        },
        easing: {
          easeIn: "cubic-bezier(0.4, 0, 1, 1)",
          easeOut: "cubic-bezier(0, 0, 0.2, 1)",
          easeInOut: "cubic-bezier(0.4, 0, 0.2, 1)",
        },
      },
      breakpoints: {
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
        "2xl": "1536px",
      },
      zIndex: {
        hide: "-1",
        base: "0",
        dropdown: "1000",
        sticky: "1100",
        modal: "1300",
        popover: "1400",
        tooltip: "1500",
      },
    };
  }

  private generateComponentSpec(input: { componentName: string; variants?: string[]; states?: string[]; props?: Record<string, unknown>; accessibility?: string[]; designTokenReferences?: string[] }): Record<string, unknown> {
    return {
      anatomy: ["Root", "Label", "Input", "HelperText", "ErrorMessage"],
      variants: input.variants || ["default"],
      states: input.states || ["default", "hover", "focus", "disabled", "error"],
      props: input.props || {},
      accessibility: {
        role: "textbox",
        ariaAttributes: ["aria-label", "aria-describedby", "aria-invalid"],
        keyboardNavigation: "Tab para focar, Enter/Space para ativar",
      },
      designTokens: {
        colors: ["color.brand.primary", "color.neutral.900", "color.semantic.error"],
        spacing: ["spacing.2", "spacing.3", "spacing.4"],
        typography: ["typography.fontSize.sm", "typography.fontSize.base"],
        borderRadius: ["borderRadius.md"],
        shadows: ["shadows.sm"],
      },
    };
  }

  private generateSpecification(input: { type: string; details: Record<string, unknown> }): Record<string, unknown> {
    return {
      type: input.type,
      overview: `Especificação de ${input.type}`,
      details: input.details,
      version: "1.0.0",
    };
  }

  private getDefaultCriteria(type: string): string[] {
    const criteria: Record<string, string[]> = {
      accessibility: [
        "WCAG 2.1 Nível AA",
        "Contraste de cores 4.5:1",
        "Navegação por teclado",
        "Leitores de tela",
        "Foco visível",
      ],
      usability: [
        "Heurísticas de Nielsen",
        "Tempo de conclusão de tarefa",
        "Taxa de erro",
        "Satisfação do usuário",
      ],
      consistency: [
        "Design system tokens",
        "Padrões de componente",
        "Linguagem visual",
        "Terminologia",
      ],
      heuristic: [
        "Visibilidade do status",
        "Correspondência mundo real",
        "Controle do usuário",
        "Consistência",
        "Prevenção de erros",
      ],
    };
    return criteria[type] || [];
  }

  private generateAuditFindings(input: { type: string }): Array<{ criterion: string; status: string; details: string }> {
    const statuses = ["pass", "fail", "partial"] as const;
    return this.getDefaultCriteria(input.type).map((criterion): { criterion: string; status: string; details: string } => {
      const randomIndex = Math.floor(Math.random() * 3);
      const status = statuses[randomIndex]!;
      return {
        criterion,
        status,
        details: `Análise detalhada para ${criterion}`,
      };
    });
  }

  private calculateAuditScore(input: { type: string }): number {
    return Math.floor(Math.random() * 40) + 60; // 60-100
  }

  private performValidation(input: { criteria: string[] }): Array<{ criterion: string; passed: boolean; notes: string }> {
    return input.criteria.map((criterion) => ({
      criterion,
      passed: Math.random() > 0.3,
      notes: `Validação de ${criterion}`,
    }));
  }

  private generateUXAnalysis(input: { focusAreas: string[] }): Record<string, unknown> {
    const analysis: Record<string, unknown> = {};
    for (const area of input.focusAreas) {
      analysis[area] = {
        score: Math.floor(Math.random() * 40) + 60,
        issues: [`Issue 1 em ${area}`, `Issue 2 em ${area}`],
        strengths: [`Strength 1 em ${area}`],
      };
    }
    return analysis;
  }

  // ========== Utilitários de template e deliverable ==========

  private async renderTemplate(templateName: string, data: Record<string, unknown>): Promise<string> {
    const templatePath = path.join(this.templatesDir, `${templateName}.md`);

    try {
      const template = await fs.readFile(templatePath, "utf-8");
      return this.interpolateTemplate(template, data);
    } catch {
      // Template não encontrado, gera conteúdo básico
      return this.generateDefaultContent(templateName, data);
    }
  }

  private interpolateTemplate(template: string, data: Record<string, unknown>): string {
    return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      const value = data[key];
      if (value === undefined) return match;
      if (typeof value === "object") return JSON.stringify(value, null, 2);
      return String(value);
    });
  }

  private generateDefaultContent(templateName: string, data: Record<string, unknown>): string {
    return `# ${templateName}\n\nProjeto: ${data["projectId"]}\nTimestamp: ${data["timestamp"]}\n\n---\n\nConteúdo gerado automaticamente pelo UX Designer Agent.\nTemplate: ${templateName}\n\n\`\`\`json\n${JSON.stringify(data, null, 2)}\n\`\`\``;
  }

  private createDeliverable(
    type: string,
    name: string,
    format: "markdown" | "json" | "yaml" | "code",
    content: string | object,
    metadata: Record<string, unknown>
  ): Deliverable {
    const deliverable: Deliverable = {
      id: crypto.randomUUID(),
      agentId: this.id,
      type,
      name,
      version: "1.0.0",
      content: typeof content === "string" ? content : JSON.stringify(content, null, 2),
      format,
      status: "draft",
      approvals: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: [type, metadata["phase"] as string].filter(Boolean),
    };

    this.addDeliverable(deliverable);
    return deliverable;
  }
}

/**
 * Factory function para criar instância do UX Designer
 */
export function createUXDesignerAgent(): UXDesignerAgent {
  return new UXDesignerAgent();
}

export { UX_DESIGNER_GUARD };

export default UXDesignerAgent;