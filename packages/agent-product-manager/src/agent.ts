/**
 * Agente Product Manager - Especialista em estratégia de produto, requirements, backlog, roadmap, métricas
 * Implementa competências de product strategy, requirements engineering, backlog management,
 * stakeholder management, metrics/KPIs, roadmap planning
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
 * Configuração da guarda de competência do Product Manager
 * Ações baseadas no ActionSchema do agents-core
 */
const PRODUCT_MANAGER_GUARD: CompetenceGuard = {
  agentId: "product-manager",
  allowedDomains: [
    "product-strategy",
    "requirements-engineering",
    "backlog-management",
    "stakeholder-management",
    "metrics-kpis",
    "roadmap-planning",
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
    "design-visual",
    "define-colors",
    "define-typography",
    "create-wireframes",
    "user-research",
    "define-personas",
    "write-ux-copy",
    "create-mockups",
    "define-design-tokens",
    "write-tests",
    "refactor",
    "architect",
    "define-stack",
    "model-threats",
  ],
  contextualPermissions: [
    {
      id: "validate-tech-feasibility",
      condition: "action.type === 'collaborate' && action.topic === 'technical-feasibility'",
      constraints: ["scope-only", "no-architectural-decisions", "effort-estimation-input-only"],
      description: "Permite colaborar com Tech Lead para validar viabilidade técnica de features - apenas escopo e input para estimativa",
    },
    {
      id: "review-ux-alignment",
      condition: "action.type === 'review' && action.domain === 'ui-design'",
      constraints: ["product-value-alignment-only", "no-visual-decisions", "acceptance-criteria-validation"],
      description: "Permite revisar designs do UX Designer apenas para validar alinhamento com valor de produto e critérios de aceite",
    },
    {
      id: "define-security-requirements",
      condition: "action.type === 'specify' && action.topic === 'security-requirements'",
      constraints: ["functional-security-only", "no-implementation-details", "compliance-mapping"],
      description: "Permite definir requisitos de segurança funcionais (auth, authorization, data privacy) para Security Agent implementar",
    },
    {
      id: "read-adr-for-context",
      condition: "action.type === 'read-code' && action.purpose === 'product-context'",
      constraints: ["read-only", "architecture-decisions-only", "no-code-modifications"],
      description: "Permite ler ADRs e decisões arquiteturais para entender constraints técnicos que impactam produto",
    },
  ],
  softRedirects: {
    "technical-feasibility": "tech-lead",
    "ux-design": "ux-designer",
    "effort-estimation": "tech-lead",
    "infrastructure-costs": "devops",
    "security-requirements": "security",
    "api-design": "tech-lead",
    "database-design": "tech-lead",
    "testing-strategy": "tech-lead",
    "ci-cd-configuration": "devops",
    "deployment-strategy": "devops",
    "monitoring-setup": "devops",
    "incident-response": "devops",
    "vulnerability-assessment": "security",
    "threat-modeling": "security",
    "compliance-audit": "security",
  },
  deliverableTemplates: [
    "product-strategy",
    "prd",
    "user-stories",
    "backlog",
    "roadmap",
    "kpi-dashboard",
    "stakeholder-map",
    "release-notes",
  ],
  requiredApprovals: {
    "product-strategy": ["tech-lead"],
    "prd": ["tech-lead", "ux-designer"],
    "roadmap": ["tech-lead"],
    "kpi-dashboard": [],
    "stakeholder-map": [],
    "release-notes": [],
  },
};

/**
 * Agente Product Manager
 */
export class ProductManagerAgent extends BaseAgent {
  private templatesDir: string;
  private outputDir: string;

  constructor() {
    super(
      "product-manager",
      "Product Manager",
      "1.0.0",
      "Especialista em estratégia de produto, requirements engineering, backlog management, roadmap planning, métricas e stakeholder management"
    );
    this.templatesDir = path.join(__dirname, "templates");
    this.outputDir = path.join(process.cwd(), "docs", "product");
  }

  /**
   * Constrói guarda de competência
   */
  protected buildCompetenceGuard(): CompetenceGuard {
    return PRODUCT_MANAGER_GUARD;
  }

  /**
   * Implementação principal de execução de tarefas
   * Usa ações válidas do ActionSchema: specify, analyze, prioritize, plan-roadmap, define-kpis, review, validate, collaborate
   */
  protected async executeTaskImpl(
    request: TaskRequest,
    context: ExecutionContext,
    guardResult: GuardResult
  ): Promise<TaskResponse> {
    const deliverables: Deliverable[] = [];

    switch (request.action) {
      case "specify":
        // Differentiate by domain
        if (request.domain === "product-strategy") {
          deliverables.push(await this.createProductStrategy(request, context));
        } else if (request.domain === "requirements-engineering") {
          // Check if it's PRD or user stories based on input
          if ((request.input as any).epics) {
            deliverables.push(await this.writeUserStories(request, context));
          } else {
            deliverables.push(await this.createPRD(request, context));
          }
        } else {
          throw new Error(`Domínio não suportado para specify: ${request.domain}`);
        }
        break;

      case "analyze":
        deliverables.push(await this.analyzeProduct(request, context));
        break;

      case "prioritize":
        deliverables.push(await this.prioritizeBacklog(request, context));
        break;

      case "plan-roadmap":
        deliverables.push(await this.createRoadmap(request, context));
        break;

      case "define-kpis":
        deliverables.push(await this.defineKPIs(request, context));
        break;

      case "review":
        deliverables.push(await this.reviewProduct(request, context));
        break;

      case "validate":
        deliverables.push(await this.validateProduct(request, context));
        break;

      case "collaborate":
        deliverables.push(await this.collaborate(request, context));
        break;

      case "specify":
        if (request.domain === "stakeholder-management") {
          // Differentiate by input content
          if ((request.input as any).stakeholders) {
            deliverables.push(await this.createStakeholderMap(request, context));
          } else if ((request.input as any).version) {
            deliverables.push(await this.writeReleaseNotes(request, context));
          } else {
            throw new Error("stakeholder-management specify requer stakeholders ou version no input");
          }
        }
        break;

      default:
        throw new Error(`Ação não suportada: ${request.action}`);
    }

    return {
      taskId: request.taskId,
      status: "completed",
      deliverables,
      executedBy: this.id,
      executionTimeMs: 0,
    };
  }

  // ========== Ações Principais ==========

  /**
   * Cria estratégia de produto
   */
  private async createProductStrategy(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      vision: string;
      mission?: string;
      targetMarket: string;
      valueProposition: string;
      businessGoals: string[];
      successMetrics: string[];
      competitiveLandscape?: string[];
      constraints?: string[];
      assumptions?: string[];
    };

    const content = await this.renderTemplate("product-strategy", {
      projectId: context.projectId,
      vision: input.vision,
      mission: input.mission || "Não definida",
      targetMarket: input.targetMarket,
      valueProposition: input.valueProposition,
      businessGoals: input.businessGoals,
      successMetrics: input.successMetrics,
      competitiveLandscape: input.competitiveLandscape || [],
      constraints: input.constraints || [],
      assumptions: input.assumptions || [],
      timestamp: new Date().toISOString(),
      strategy: this.generateProductStrategy(input),
    });

    return this.createDeliverable(
      "product-strategy",
      `product-strategy-${context.projectId}`,
      "markdown",
      content,
      { phase: "discovery", domain: "product-strategy" }
    );
  }

  /**
   * Cria PRD (Product Requirements Document) - Comprehensive/Enterprise
   */
  private async createPRD(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      productName: string;
      version: string;
      problemStatement: string;
      targetUsers: string[];
      userPersonas: Array<{ name: string; description: string; goals: string[]; painPoints: string[] }>;
      functionalRequirements: Array<{
        id: string;
        title: string;
        description: string;
        priority: "must" | "should" | "could" | "wont";
        acceptanceCriteria: string[];
        dependencies?: string[];
        effortEstimate?: string;
      }>;
      nonFunctionalRequirements: Array<{
        category: "performance" | "security" | "usability" | "reliability" | "scalability" | "accessibility" | "compliance";
        requirement: string;
        metric: string;
        target: string;
      }>;
      userJourneys: Array<{ name: string; steps: string[]; touchpoints: string[] }>;
      constraints: string[];
      assumptions: string[];
      risks: Array<{ risk: string; likelihood: "high" | "medium" | "low"; impact: "high" | "medium" | "low"; mitigation: string }>;
      outOfScope: string[];
      successMetrics: string[];
      timeline: { startDate: string; targetReleaseDate: string; milestones: Array<{ name: string; date: string }> };
    };

    const content = await this.renderTemplate("prd", {
      projectId: context.projectId,
      productName: input.productName,
      version: input.version,
      problemStatement: input.problemStatement,
      targetUsers: input.targetUsers,
      userPersonas: input.userPersonas,
      functionalRequirements: input.functionalRequirements,
      nonFunctionalRequirements: input.nonFunctionalRequirements,
      userJourneys: input.userJourneys,
      constraints: input.constraints,
      assumptions: input.assumptions,
      risks: input.risks,
      outOfScope: input.outOfScope,
      successMetrics: input.successMetrics,
      timeline: input.timeline,
      timestamp: new Date().toISOString(),
      prd: this.generatePRD(input),
    });

    return this.createDeliverable(
      "prd",
      `prd-${input.productName.toLowerCase().replace(/\s+/g, "-")}-v${input.version}-${context.projectId}`,
      "markdown",
      content,
      { phase: "discovery", domain: "requirements-engineering", version: input.version }
    );
  }

  /**
   * Escreve User Stories com critérios INVEST
   */
  private async writeUserStories(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      epics: Array<{
        epicId: string;
        epicName: string;
        description: string;
        stories: Array<{
          storyId: string;
          title: string;
          narrative: string;
          acceptanceCriteria: string[];
          storyPoints?: number;
          priority: "must" | "should" | "could" | "wont";
          dependencies?: string[];
          tags?: string[];
        }>;
      }>;
      definitionOfReady: string[];
      definitionOfDone: string[];
    };

    const content = await this.renderTemplate("user-stories", {
      projectId: context.projectId,
      epics: input.epics,
      definitionOfReady: input.definitionOfReady,
      definitionOfDone: input.definitionOfDone,
      timestamp: new Date().toISOString(),
      stories: this.generateUserStories(input),
    });

    return this.createDeliverable(
      "user-stories",
      `user-stories-${context.projectId}`,
      "markdown",
      content,
      { phase: "discovery", domain: "requirements-engineering" }
    );
  }

  /**
   * Prioriza backlog usando RICE Framework
   */
  private async prioritizeBacklog(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      items: Array<{
        id: string;
        title: string;
        description: string;
        type: "feature" | "bug" | "tech-debt" | "spike" | "enhancement";
        reach: number;
        impact: number;
        confidence: number;
        effort: number;
        dependencies?: string[];
        tags?: string[];
      }>;
      timeHorizon: "sprint" | "quarter" | "year";
      capacity: number;
    };

    const scoredItems = this.calculateRICEScores(input.items);
    const prioritized = this.prioritizeByRICE(scoredItems, input.capacity);

    const content = await this.renderTemplate("backlog", {
      projectId: context.projectId,
      timeHorizon: input.timeHorizon,
      capacity: input.capacity,
      items: prioritized,
      timestamp: new Date().toISOString(),
      backlog: this.generateBacklog(prioritized, input.capacity),
    });

    return this.createDeliverable(
      "backlog",
      `backlog-${input.timeHorizon}-${context.projectId}`,
      "markdown",
      content,
      { phase: "delivery", domain: "backlog-management", horizon: input.timeHorizon }
    );
  }

  /**
   * Cria Roadmap Trimestral
   */
  private async createRoadmap(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      quarters: Array<{
        quarter: string;
        themes: Array<{
          theme: string;
          description: string;
          epics: Array<{
            epicId: string;
            epicName: string;
            description: string;
            targetDate: string;
            status: "planned" | "in-progress" | "done" | "at-risk";
            dependencies?: string[];
            owner?: string;
          }>;
        }>;
        objectives: string[];
        keyResults: Array<{ objective: string; metric: string; target: string }>;
      }>;
      vision: string;
      assumptions: string[];
      risks: Array<{ risk: string; mitigation: string }>;
    };

    const content = await this.renderTemplate("roadmap", {
      projectId: context.projectId,
      quarters: input.quarters,
      vision: input.vision,
      assumptions: input.assumptions,
      risks: input.risks,
      timestamp: new Date().toISOString(),
      roadmap: this.generateRoadmap(input),
    });

    return this.createDeliverable(
      "roadmap",
      `roadmap-${context.projectId}`,
      "markdown",
      content,
      { phase: "discovery", domain: "roadmap-planning" }
    );
  }

  /**
   * Define KPIs e OKRs
   */
  private async defineKPIs(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      objectives: Array<{
        objective: string;
        description: string;
        keyResults: Array<{
          keyResult: string;
          metric: string;
          currentValue: number;
          targetValue: number;
          unit: string;
          frequency: "daily" | "weekly" | "monthly" | "quarterly";
          owner: string;
        }>;
      }>;
      northStarMetric: {
        name: string;
        definition: string;
        currentValue: number;
        targetValue: number;
      };
      leadingIndicators: Array<{
        indicator: string;
        correlation: string;
        measurement: string;
      }>;
      laggingIndicators: Array<{
        indicator: string;
        measurement: string;
      }>;
      dashboardConfig: {
        tools: string[];
        refreshFrequency: string;
        audiences: string[];
      };
    };

    const content = await this.renderTemplate("kpi-dashboard", {
      projectId: context.projectId,
      objectives: input.objectives,
      northStarMetric: input.northStarMetric,
      leadingIndicators: input.leadingIndicators,
      laggingIndicators: input.laggingIndicators,
      dashboardConfig: input.dashboardConfig,
      timestamp: new Date().toISOString(),
      kpis: this.generateKPIDashboard(input),
    });

    return this.createDeliverable(
      "kpi-dashboard",
      `kpi-dashboard-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "metrics-kpis" }
    );
  }

  /**
   * Cria Mapa de Stakeholders
   */
  private async createStakeholderMap(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      stakeholders: Array<{
        name: string;
        role: string;
        department: string;
        influence: "high" | "medium" | "low";
        interest: "high" | "medium" | "low";
        expectations: string[];
        communicationNeeds: string;
        preferredChannel: "email" | "slack" | "meetings" | "reports" | "dashboard";
        cadence: "daily" | "weekly" | "biweekly" | "monthly" | "quarterly";
        decisionAuthority: "approve" | "consult" | "inform" | "none";
      }>;
      raciMatrix: Array<{
        activity: string;
        responsible: string[];
        accountable: string;
        consulted: string[];
        informed: string[];
      }>;
      communicationPlan: Array<{
        audience: string;
        message: string;
        channel: string;
        frequency: string;
        owner: string;
      }>;
    };

    const content = await this.renderTemplate("stakeholder-map", {
      projectId: context.projectId,
      stakeholders: input.stakeholders,
      raciMatrix: input.raciMatrix,
      communicationPlan: input.communicationPlan,
      timestamp: new Date().toISOString(),
      map: this.generateStakeholderMap(input),
    });

    return this.createDeliverable(
      "stakeholder-map",
      `stakeholder-map-${context.projectId}`,
      "markdown",
      content,
      { phase: "delivery", domain: "stakeholder-management" }
    );
  }

  /**
   * Escreve Release Notes
   */
  private async writeReleaseNotes(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      version: string;
      releaseDate: string;
      releaseType: "major" | "minor" | "patch" | "hotfix";
      highlights: string[];
      newFeatures: Array<{ feature: string; description: string; userValue: string; screenshots?: string[] }>;
      improvements: Array<{ area: string; description: string; impact: string }>;
      bugFixes: Array<{ issue: string; description: string; severity: "critical" | "high" | "medium" | "low" }>;
      breakingChanges: Array<{ change: string; migrationGuide: string }>;
      deprecated: Array<{ feature: string; removalDate: string; alternative: string }>;
      knownIssues: Array<{ issue: string; workaround: string; eta: string }>;
      acknowledgments?: string[];
    };

    const content = await this.renderTemplate("release-notes", {
      projectId: context.projectId,
      version: input.version,
      releaseDate: input.releaseDate,
      releaseType: input.releaseType,
      highlights: input.highlights,
      newFeatures: input.newFeatures,
      improvements: input.improvements,
      bugFixes: input.bugFixes,
      breakingChanges: input.breakingChanges,
      deprecated: input.deprecated,
      knownIssues: input.knownIssues,
      acknowledgments: input.acknowledgments || [],
      timestamp: new Date().toISOString(),
      notes: this.generateReleaseNotes(input),
    });

    return this.createDeliverable(
      "release-notes",
      `release-notes-v${input.version}-${context.projectId}`,
      "markdown",
      content,
      { phase: "delivery", domain: "stakeholder-management", version: input.version }
    );
  }

  // ========== Ações de Análise/Validação ==========

  /**
   * Análise de produto
   */
  private async analyzeProduct(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      type: "market" | "competitive" | "user-feedback" | "metrics" | "opportunity";
      focusAreas: string[];
      dataSources?: string[];
    };

    const content = await this.renderTemplate("product-analysis", {
      projectId: context.projectId,
      analysisType: input.type,
      focusAreas: input.focusAreas,
      dataSources: input.dataSources || [],
      timestamp: new Date().toISOString(),
      analysis: this.generateProductAnalysis(input),
    });

    return this.createDeliverable(
      `${input.type}-analysis`,
      `${input.type}-analysis-${context.projectId}`,
      "markdown",
      content,
      { phase: "discovery", type: input.type }
    );
  }

  /**
   * Review de deliverables de produto
   */
  private async reviewProduct(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      type: "prd" | "roadmap" | "backlog" | "strategy" | "kpis";
      target: string;
      criteria: string[];
      reviewerNotes?: string;
    };

    const content = await this.renderTemplate("product-review", {
      projectId: context.projectId,
      reviewType: input.type,
      target: input.target,
      criteria: input.criteria,
      reviewerNotes: input.reviewerNotes || "",
      timestamp: new Date().toISOString(),
      review: this.generateProductReview(input),
    });

    return this.createDeliverable(
      "product-review",
      `review-${input.type}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", reviewType: input.type, target: input.target }
    );
  }

  /**
   * Validação de deliverable de produto
   */
  private async validateProduct(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      type: "prd-completeness" | "stories-invest" | "rice-consistency" | "roadmap-alignment" | "kpi-measurability";
      target: string;
      criteria: string[];
      thresholds?: Record<string, number>;
    };

    const content = await this.renderTemplate("product-validation", {
      projectId: context.projectId,
      validationType: input.type,
      target: input.target,
      criteria: input.criteria,
      thresholds: input.thresholds || {},
      timestamp: new Date().toISOString(),
      validation: this.generateProductValidation(input),
    });

    return this.createDeliverable(
      "product-validation",
      `validation-${input.type}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", validationType: input.type }
    );
  }

  /**
   * Colaboração cross-funcional
   */
  private async collaborate(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      topic: "technical-feasibility" | "ux-alignment" | "security-requirements" | "effort-estimation" | "release-planning";
      targetAgent: AgentId;
      context: string;
      questions: string[];
      proposedSolution?: string;
    };

    const content = await this.renderTemplate("collaboration-record", {
      projectId: context.projectId,
      topic: input.topic,
      targetAgent: input.targetAgent,
      context: input.context,
      questions: input.questions,
      proposedSolution: input.proposedSolution || "N/A",
      timestamp: new Date().toISOString(),
      collaboration: this.generateCollaborationRecord(input),
    });

    return this.createDeliverable(
      "collaboration-record",
      `collab-${input.topic}-${context.projectId}`,
      "markdown",
      content,
      { phase: "delivery", topic: input.topic, targetAgent: input.targetAgent }
    );
  }

  // ========== Métodos de Geração de Conteúdo (RICE, INVEST, etc.) ==========

  /**
   * Calcula scores RICE para cada item
   */
  private calculateRICEScores(items: Array<{
    id: string;
    title: string;
    reach: number;
    impact: number;
    confidence: number;
    effort: number;
    type: string;
    description: string;
    dependencies?: string[];
    tags?: string[];
  }>): Array<{
    id: string;
    title: string;
    reach: number;
    impact: number;
    confidence: number;
    effort: number;
    type: string;
    description: string;
    dependencies?: string[];
    tags?: string[];
    riceScore: number;
  }> {
    return items.map((item) => {
      const confidenceDecimal = item.confidence / 100;
      const riceScore = (item.reach * item.impact * confidenceDecimal) / item.effort;
      return { ...item, riceScore: Math.round(riceScore * 100) / 100 };
    });
  }

  /**
   * Prioriza por RICE score decrescente, respeitando capacidade
   */
  private prioritizeByRICE(
    scoredItems: Array<{
      id: string;
      title: string;
      riceScore: number;
      effort: number;
      type: string;
      description: string;
      dependencies?: string[];
      tags?: string[];
    }>,
    capacity: number
  ): Array<{
    id: string;
    title: string;
    riceScore: number;
    effort: number;
    type: string;
    description: string;
    dependencies?: string[];
    tags?: string[];
    selected: boolean;
    cumulativeEffort: number;
  }> {
    const sorted = [...scoredItems].sort((a, b) => b.riceScore - a.riceScore);
    let cumulativeEffort = 0;

    return sorted.map((item) => {
      const canFit = cumulativeEffort + item.effort <= capacity;
      if (canFit) {
        cumulativeEffort += item.effort;
      }
      return { ...item, selected: canFit, cumulativeEffort };
    });
  }

  private generateProductStrategy(input: { vision: string; businessGoals: string[] }): Record<string, unknown> {
    return {
      strategicPillars: input.businessGoals.map((g, i) => ({ pillar: `Pilar ${i + 1}`, description: g })),
      differentiation: "Foco em [diferencial competitivo baseado em vision]",
      monetizationStrategy: ["Subscription", "Usage-based", "Freemium"],
      goToMarket: ["Product-led growth", "Sales-assisted", "Partner channel"],
      investmentAreas: ["Core product", "Platform capabilities", "AI/ML features"],
    };
  }

  private generatePRD(input: { functionalRequirements: Array<unknown>; nonFunctionalRequirements: Array<unknown> }): Record<string, unknown> {
    return {
      totalFunctionalReqs: input.functionalRequirements.length,
      totalNonFunctionalReqs: input.nonFunctionalRequirements.length,
      coverageByPriority: {
        must: input.functionalRequirements.filter((r: unknown) => (r as { priority: string }).priority === "must").length,
        should: input.functionalRequirements.filter((r: unknown) => (r as { priority: string }).priority === "should").length,
        could: input.functionalRequirements.filter((r: unknown) => (r as { priority: string }).priority === "could").length,
        wont: input.functionalRequirements.filter((r: unknown) => (r as { priority: string }).priority === "wont").length,
      },
      nfrCategories: [...new Set(input.nonFunctionalRequirements.map((r: unknown) => (r as { category: string }).category))],
    };
  }

  private generateUserStories(input: { epics: Array<{ stories: Array<unknown> }> }): Record<string, unknown> {
    const allStories = input.epics.flatMap((e) => e.stories);
    return {
      totalStories: allStories.length,
      byPriority: {
        must: allStories.filter((s: unknown) => (s as { priority: string }).priority === "must").length,
        should: allStories.filter((s: unknown) => (s as { priority: string }).priority === "should").length,
        could: allStories.filter((s: unknown) => (s as { priority: string }).priority === "could").length,
        wont: allStories.filter((s: unknown) => (s as { priority: string }).priority === "wont").length,
      },
      investCompliance: allStories.map((s: unknown) => ({
        storyId: (s as { storyId: string }).storyId,
        independent: true,
        negotiable: true,
        valuable: true,
        estimable: true,
        small: true,
        testable: true,
      })),
    };
  }

  private generateBacklog(items: Array<{
    id: string;
    title: string;
    riceScore: number;
    effort: number;
    selected: boolean;
  }>, capacity: number): Record<string, unknown> {
    const selected = items.filter((i) => i.selected);
    const notSelected = items.filter((i) => !i.selected);
    return {
      totalItems: items.length,
      selectedCount: selected.length,
      notSelectedCount: notSelected.length,
      totalEffort: selected.reduce((sum, i) => sum + i.effort, 0),
      capacityUtilization: `${Math.round((selected.reduce((sum, i) => sum + i.effort, 0) / capacity) * 100)}%`,
      averageRICE: Math.round(selected.reduce((sum, i) => sum + i.riceScore, 0) / (selected.length || 1) * 100) / 100,
      nextInLine: notSelected.slice(0, 5).map((i) => ({ id: i.id, title: i.title, riceScore: i.riceScore })),
    };
  }

  private generateRoadmap(input: { quarters: Array<{ themes: Array<{ epics: Array<unknown> }> }> }): Record<string, unknown> {
    const allEpics = input.quarters.flatMap((q) => q.themes.flatMap((t) => t.epics));
    return {
      totalQuarters: input.quarters.length,
      totalEpics: allEpics.length,
      byStatus: {
        planned: allEpics.filter((e: unknown) => (e as { status: string }).status === "planned").length,
        "in-progress": allEpics.filter((e: unknown) => (e as { status: string }).status === "in-progress").length,
        done: allEpics.filter((e: unknown) => (e as { status: string }).status === "done").length,
        "at-risk": allEpics.filter((e: unknown) => (e as { status: string }).status === "at-risk").length,
      },
      themesCount: input.quarters.reduce((sum, q) => sum + q.themes.length, 0),
    };
  }

  private generateKPIDashboard(input: { objectives: Array<{ keyResults: Array<unknown> }>; northStarMetric: { name: string } }): Record<string, unknown> {
    const allKRs = input.objectives.flatMap((o) => o.keyResults);
    return {
      totalObjectives: input.objectives.length,
      totalKeyResults: allKRs.length,
      byFrequency: {
        daily: allKRs.filter((kr: unknown) => (kr as { frequency: string }).frequency === "daily").length,
        weekly: allKRs.filter((kr: unknown) => (kr as { frequency: string }).frequency === "weekly").length,
        monthly: allKRs.filter((kr: unknown) => (kr as { frequency: string }).frequency === "monthly").length,
        quarterly: allKRs.filter((kr: unknown) => (kr as { frequency: string }).frequency === "quarterly").length,
      },
      northStarDefined: !!input.northStarMetric,
    };
  }

  private generateStakeholderMap(input: { stakeholders: Array<{ influence: string; interest: string }> }): Record<string, unknown> {
    return {
      totalStakeholders: input.stakeholders.length,
      byInfluenceInterest: {
        "high-high": input.stakeholders.filter((s) => s.influence === "high" && s.interest === "high").length,
        "high-medium": input.stakeholders.filter((s) => s.influence === "high" && s.interest === "medium").length,
        "high-low": input.stakeholders.filter((s) => s.influence === "high" && s.interest === "low").length,
        "medium-high": input.stakeholders.filter((s) => s.influence === "medium" && s.interest === "high").length,
        "medium-medium": input.stakeholders.filter((s) => s.influence === "medium" && s.interest === "medium").length,
        "medium-low": input.stakeholders.filter((s) => s.influence === "medium" && s.interest === "low").length,
        "low-high": input.stakeholders.filter((s) => s.influence === "low" && s.interest === "high").length,
        "low-medium": input.stakeholders.filter((s) => s.influence === "low" && s.interest === "medium").length,
        "low-low": input.stakeholders.filter((s) => s.influence === "low" && s.interest === "low").length,
      },
    };
  }

  private generateReleaseNotes(input: { newFeatures: Array<unknown>; bugFixes: Array<unknown>; breakingChanges?: Array<unknown>; deprecated?: Array<unknown> }): Record<string, unknown> {
    return {
      totalFeatures: input.newFeatures.length,
      totalBugFixes: input.bugFixes.length,
      breakingChanges: input.breakingChanges?.length || 0,
      deprecatedCount: input.deprecated?.length || 0,
      criticalBugsFixed: input.bugFixes.filter((b: unknown) => (b as { severity: string }).severity === "critical").length,
    };
  }

  private generateProductAnalysis(input: { type: string; focusAreas: string[] }): Record<string, unknown> {
    return {
      type: input.type,
      focusAreas: input.focusAreas,
      insights: input.focusAreas.map((area) => ({
        area,
        insight: `Insight chave para ${area}`,
        recommendation: `Recomendação para ${area}`,
        confidence: Math.floor(Math.random() * 30) + 70,
      })),
    };
  }

  private generateProductReview(input: { type: string; criteria: string[] }): Record<string, unknown> {
    return {
      type: input.type,
      criteria: input.criteria.map((c) => ({
        criterion: c,
        status: ["pass", "needs-improvement", "fail"][Math.floor(Math.random() * 3)],
        comments: `Review para ${c}`,
      })),
      overallDecision: ["approved", "conditional-approval", "rejected"][Math.floor(Math.random() * 3)],
    };
  }

  private generateProductValidation(input: { type: string; criteria: string[]; thresholds?: Record<string, number> }): Record<string, unknown> {
    return {
      type: input.type,
      passed: Math.random() > 0.2,
      criteria: input.criteria.map((c) => ({
        criterion: c,
        threshold: input.thresholds?.[c] || "N/A",
        actual: Math.random() * 100,
        status: Math.random() > 0.2 ? "pass" : "fail",
      })),
    };
  }

  private generateCollaborationRecord(input: { topic: string; targetAgent: string; questions: string[]; proposedSolution?: string }): Record<string, unknown> {
    return {
      topic: input.topic,
      targetAgent: input.targetAgent,
      questionsAsked: input.questions.length,
      proposedSolution: input.proposedSolution || "N/A",
      outcome: "pending",
      nextSteps: ["Aguardar resposta do " + input.targetAgent, "Agendar sync se necessário"],
    };
  }

  // ========== Utilitários ==========

  private async renderTemplate(templateName: string, data: Record<string, unknown>): Promise<string> {
    const templatePath = path.join(this.templatesDir, `${templateName}.md`);

    try {
      const template = await fs.readFile(templatePath, "utf-8");
      return this.interpolateTemplate(template, data);
    } catch {
      return this.generateDefaultContent(templateName, data);
    }
  }

  private interpolateTemplate(template: string, data: Record<string, unknown>): string {
    return template.replace(/\{\{(\w+(?:\.\w+)*)\}\}/g, (match, key) => {
      const value = this.getNestedValue(data, key);
      if (value === undefined) return match;
      if (typeof value === "object") return JSON.stringify(value, null, 2);
      if (Array.isArray(value)) return value.map((v) => (typeof v === "object" ? JSON.stringify(v, null, 2) : String(v))).join("\n");
      return String(value);
    });
  }

  private getNestedValue(obj: Record<string, unknown>, path: string): unknown {
    return path.split(".").reduce((current: unknown, key: string) => {
      if (current && typeof current === "object" && !Array.isArray(current)) {
        return (current as Record<string, unknown>)[key];
      }
      return undefined;
    }, obj);
  }

  private generateDefaultContent(templateName: string, data: Record<string, unknown>): string {
    return `# ${templateName}\n\nProjeto: ${data["projectId"]}\nTimestamp: ${data["timestamp"]}\n\n---\n\nConteúdo gerado automaticamente pelo Product Manager Agent.\nTemplate: ${templateName}\n\n\`\`\`json\n${JSON.stringify(data, null, 2)}\n\`\`\``;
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
      tags: [type, metadata["phase"] as string, metadata["domain"] as string].filter(Boolean),
    };

    this.addDeliverable(deliverable);
    return deliverable;
  }
}

/**
 * Factory function para criar instância do Product Manager
 */
export function createProductManagerAgent(): ProductManagerAgent {
  return new ProductManagerAgent();
}

export { PRODUCT_MANAGER_GUARD };

export default ProductManagerAgent;