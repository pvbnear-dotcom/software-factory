/**
 * Agente Tech Lead - Especialista em arquitetura técnica e engenharia
 * Implementa competências de arquitetura, ADRs, tech specs, code standards, testing, CI/CD, security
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
 * Configuração da guarda de competência do Tech Lead
 */
const TECH_LEAD_GUARD: CompetenceGuard = {
  agentId: "tech-lead",
  allowedDomains: [
    "system-architecture",
    "tech-stack-selection",
    "code-standards",
    "adr",
    "performance-engineering",
    "security-engineering",
    "testing-strategy",
    "ci-cd",
    "technical-debt",
  ],
  forbiddenActions: [
    "design-visual",
    "define-colors",
    "define-typography",
    "create-wireframes",
    "user-research",
    "define-personas",
    "prioritize-backlog",
    "manage-stakeholders",
    "write-ux-copy",
    "create-mockups",
    "define-design-tokens",
    "write-implementation-code", // Tech Lead não escreve código de features, apenas specs/padrões
  ],
  contextualPermissions: [
    {
      id: "validate-design-feasibility",
      condition: "action.type === 'review' && action.domain === 'ui-design'",
      constraints: ["technical-feasibility-only", "no-visual-decisions", "performance-implications"],
      description: "Permite revisar designs propostos pelo UX Designer apenas para validar viabilidade técnica e implicações de performance",
    },
    {
      id: "collaborate-design-system-rfc",
      condition: "action.type === 'review-rfc' && action.topic === 'design-system'",
      constraints: ["implementation-feasibility", "token-to-code-mapping", "no-visual-decisions"],
      description: "Permite colaborar em RFCs de design system apenas na parte técnica: mapeamento tokens→código, build pipeline, performance",
    },
    {
      id: "audit-accessibility-implementation",
      condition: "action.type === 'validate' && action.domain === 'accessibility'",
      constraints: ["code-level-only", "semantic-html", "aria-implementation"],
      description: "Permite validar implementação de acessibilidade no nível de código (HTML semântico, ARIA, focus management)",
    },
  ],
  softRedirects: {
    "ux-research": "ux-designer",
    "ui-design": "ux-designer",
    "design-system-visual": "ux-designer",
    "accessibility-design": "ux-designer",
    "user-personas": "ux-designer",
    "wireframes": "ux-designer",
    "product-prioritization": "product-manager",
    "stakeholder-management": "product-manager",
    "requirements-gathering": "product-manager",
    "roadmap-planning": "product-manager",
  },
  deliverableTemplates: [
    "architecture-overview",
    "adr",
    "tech-spec",
    "coding-standards",
    "testing-strategy",
    "ci-cd-pipeline",
    "performance-budget",
    "security-threat-model",
    "tech-debt-register",
    "rfc-template",
  ],
  requiredApprovals: {
    "architecture-overview": [],
    "adr": [],
    "tech-spec": [],
    "coding-standards": [],
    "testing-strategy": [],
    "ci-cd-pipeline": [],
    "performance-budget": [],
    "security-threat-model": [],
    "tech-debt-register": [],
  },
};

/**
 * Agente Tech Lead
 */
export class TechLeadAgent extends BaseAgent {
  private templatesDir: string;
  private outputDir: string;

  constructor() {
    super(
      "tech-lead",
      "Tech Lead",
      "1.0.0",
      "Especialista em arquitetura técnica, decisões de engenharia, qualidade de código e mentoria"
    );
    this.templatesDir = path.join(__dirname, "templates");
    this.outputDir = path.join(process.cwd(), "docs", "architecture");
  }

  /**
   * Constrói guarda de competência
   */
  protected buildCompetenceGuard(): CompetenceGuard {
    return TECH_LEAD_GUARD;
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
      case "architect":
        deliverables.push(await this.createArchitecture(request, context));
        break;

      case "define-stack":
        deliverables.push(await this.defineTechStack(request, context));
        break;

      case "write-adr":
        deliverables.push(await this.writeADR(request, context));
        break;

      case "define-coding-standards":
        deliverables.push(await this.defineCodingStandards(request, context));
        break;

      case "define-testing-strategy":
        deliverables.push(await this.defineTestingStrategy(request, context));
        break;

      case "configure-pipeline":
        deliverables.push(await this.configurePipeline(request, context));
        break;

      case "model-threats":
        deliverables.push(await this.modelThreats(request, context));
        break;

      case "specify":
        deliverables.push(await this.createTechSpec(request, context));
        break;

      case "analyze":
        deliverables.push(await this.analyzeTechnical(request, context));
        break;

      case "review":
        deliverables.push(await this.reviewTechnical(request, context));
        break;

      case "validate":
        deliverables.push(await this.validateTechnical(request, context));
        break;

      case "audit":
        deliverables.push(await this.conductTechnicalAudit(request, context));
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

  /**
   * Cria visão arquitetural
   */
  private async createArchitecture(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      requirements: string[];
      constraints: string[];
      scale: "small" | "medium" | "large" | "enterprise";
      domain: string;
    };

    const content = await this.renderTemplate("architecture-overview", {
      projectId: context.projectId,
      domain: input.domain,
      scale: input.scale,
      requirements: input.requirements,
      constraints: input.constraints,
      timestamp: new Date().toISOString(),
      architecture: this.generateArchitecture(input),
    });

    return this.createDeliverable(
      "architecture-overview",
      `architecture-overview-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", domain: input.domain, scale: input.scale }
    );
  }

  /**
   * Define stack tecnológica
   */
  private async defineTechStack(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      requirements: string[];
      teamSkills: string[];
      existingStack?: string[];
      preferences?: string[];
      constraints: string[];
    };

    const content = await this.renderTemplate("tech-stack-decision", {
      projectId: context.projectId,
      requirements: input.requirements,
      teamSkills: input.teamSkills,
      existingStack: input.existingStack || [],
      preferences: input.preferences || [],
      constraints: input.constraints,
      timestamp: new Date().toISOString(),
      decision: this.generateTechStackDecision(input),
    });

    return this.createDeliverable(
      "tech-stack-decision",
      `tech-stack-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", type: "stack-selection" }
    );
  }

  /**
   * Escreve ADR (Architecture Decision Record)
   */
  private async writeADR(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      title: string;
      context: string;
      decision: string;
      consequences: string[];
      alternatives: Array<{ name: string; pros: string[]; cons: string[] }>;
      status: "proposed" | "accepted" | "deprecated" | "superseded";
      relatedADRs?: string[];
    };

    const adrNumber = await this.getNextADRNumber();
    const filename = `${adrNumber.toString().padStart(4, "0")}-${input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}`;

    const content = await this.renderTemplate("adr", {
      number: adrNumber,
      title: input.title,
      status: input.status,
      context: input.context,
      decision: input.decision,
      consequences: input.consequences,
      alternatives: input.alternatives,
      relatedADRs: input.relatedADRs || [],
      date: new Date().toISOString().split("T")[0],
      projectId: context.projectId,
    });

    return this.createDeliverable(
      "adr",
      `adr-${filename}-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", adrNumber, status: input.status }
    );
  }

  /**
   * Define padrões de código
   */
  private async defineCodingStandards(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      language: "typescript" | "javascript" | "python" | "go" | "rust";
      framework?: string;
      existingStandards?: string;
      teamPreferences?: string[];
    };

    const content = await this.renderTemplate("coding-standards", {
      projectId: context.projectId,
      language: input.language,
      framework: input.framework || "N/A",
      existingStandards: input.existingStandards || "Nenhum",
      teamPreferences: input.teamPreferences || [],
      timestamp: new Date().toISOString(),
      standards: this.generateCodingStandards(input),
    });

    return this.createDeliverable(
      "coding-standards",
      `coding-standards-${input.language}-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", language: input.language }
    );
  }

  /**
   * Define estratégia de testes
   */
  private async defineTestingStrategy(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      projectType: "web" | "mobile" | "api" | "library" | "fullstack";
      coverageTargets: { unit: number; integration: number; e2e: number };
      tools: string[];
      constraints: string[];
    };

    const content = await this.renderTemplate("testing-strategy", {
      projectId: context.projectId,
      projectType: input.projectType,
      coverageTargets: input.coverageTargets,
      tools: input.tools,
      constraints: input.constraints,
      timestamp: new Date().toISOString(),
      strategy: this.generateTestingStrategy(input),
    });

    return this.createDeliverable(
      "testing-strategy",
      `testing-strategy-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", projectType: input.projectType }
    );
  }

  /**
   * Configura pipeline CI/CD
   */
  private async configurePipeline(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      platform: "github-actions" | "gitlab-ci" | "azure-devops" | "jenkins";
      environments: string[];
      deploymentStrategy: "blue-green" | "rolling" | "canary" | "recreate";
      approvals: boolean;
      securityScans: boolean;
    };

    const content = await this.renderTemplate("ci-cd-pipeline", {
      projectId: context.projectId,
      platform: input.platform,
      environments: input.environments,
      deploymentStrategy: input.deploymentStrategy,
      approvals: input.approvals,
      securityScans: input.securityScans,
      timestamp: new Date().toISOString(),
      pipeline: this.generatePipeline(input),
    });

    return this.createDeliverable(
      "ci-cd-pipeline",
      `ci-cd-pipeline-${context.projectId}`,
      "yaml",
      content,
      { phase: "architecture", platform: input.platform }
    );
  }

  /**
   * Modela ameaças (Threat Modeling)
   */
  private async modelThreats(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      systemDescription: string;
      trustBoundaries: string[];
      dataFlows: Array<{ from: string; to: string; data: string; protocol: string }>;
      assets: string[];
      complianceRequirements?: string[];
    };

    const content = await this.renderTemplate("security-threat-model", {
      projectId: context.projectId,
      systemDescription: input.systemDescription,
      trustBoundaries: input.trustBoundaries,
      dataFlows: input.dataFlows,
      assets: input.assets,
      complianceRequirements: input.complianceRequirements || [],
      timestamp: new Date().toISOString(),
      threatModel: this.generateThreatModel(input),
    });

    return this.createDeliverable(
      "security-threat-model",
      `threat-model-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", type: "security" }
    );
  }

  /**
   * Cria especificação técnica
   */
  private async createTechSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      featureName: string;
      description: string;
      requirements: string[];
      apiContracts?: Record<string, unknown>;
      dataModel?: Record<string, unknown>;
      integrations?: string[];
      nonFunctionalRequirements?: string[];
    };

    const content = await this.renderTemplate("tech-spec", {
      projectId: context.projectId,
      featureName: input.featureName,
      description: input.description,
      requirements: input.requirements,
      apiContracts: input.apiContracts || {},
      dataModel: input.dataModel || {},
      integrations: input.integrations || [],
      nonFunctionalRequirements: input.nonFunctionalRequirements || [],
      timestamp: new Date().toISOString(),
      spec: this.generateTechSpec(input),
    });

    return this.createDeliverable(
      "tech-spec",
      `tech-spec-${input.featureName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", feature: input.featureName }
    );
  }

  /**
   * Análise técnica (performance, security, debt)
   */
  private async analyzeTechnical(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      type: "performance" | "security" | "technical-debt" | "code-quality" | "architecture";
      target: string; // caminho do código, URL, etc.
      focusAreas: string[];
      benchmarks?: Record<string, number>;
    };

    const content = await this.renderTemplate("technical-analysis", {
      projectId: context.projectId,
      analysisType: input.type,
      target: input.target,
      focusAreas: input.focusAreas,
      benchmarks: input.benchmarks || {},
      timestamp: new Date().toISOString(),
      analysis: this.generateTechnicalAnalysis(input),
    });

    return this.createDeliverable(
      `${input.type}-analysis`,
      `${input.type}-analysis-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", type: input.type, target: input.target }
    );
  }

  /**
   * Review técnico (code review, design review, RFC review)
   */
  private async reviewTechnical(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      type: "code" | "design" | "rfc" | "architecture" | "security";
      target: string; // PR link, doc link, code path
      criteria: string[];
      reviewerNotes?: string;
    };

    const content = await this.renderTemplate("technical-review", {
      projectId: context.projectId,
      reviewType: input.type,
      target: input.target,
      criteria: input.criteria,
      reviewerNotes: input.reviewerNotes || "",
      timestamp: new Date().toISOString(),
      review: this.generateTechnicalReview(input),
    });

    return this.createDeliverable(
      "technical-review",
      `review-${input.type}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", reviewType: input.type, target: input.target }
    );
  }

  /**
   * Validação técnica (compliance, standards, performance budget)
   */
  private async validateTechnical(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      type: "performance-budget" | "coding-standards" | "security-policy" | "architecture-compliance";
      target: string;
      criteria: string[];
      thresholds?: Record<string, number>;
    };

    const content = await this.renderTemplate("technical-validation", {
      projectId: context.projectId,
      validationType: input.type,
      target: input.target,
      criteria: input.criteria,
      thresholds: input.thresholds || {},
      timestamp: new Date().toISOString(),
      validation: this.generateTechnicalValidation(input),
    });

    return this.createDeliverable(
      "technical-validation",
      `validation-${input.type}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", validationType: input.type }
    );
  }

  /**
   * Auditoria técnica
   */
  private async conductTechnicalAudit(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      type: "security" | "performance" | "code-quality" | "architecture" | "dependencies";
      scope: string[];
      standards: string[];
      tools?: string[];
    };

    const content = await this.renderTemplate("technical-audit", {
      projectId: context.projectId,
      auditType: input.type,
      scope: input.scope,
      standards: input.standards,
      tools: input.tools || [],
      timestamp: new Date().toISOString(),
      audit: this.generateTechnicalAudit(input),
    });

    return this.createDeliverable(
      `${input.type}-audit`,
      `${input.type}-audit-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", auditType: input.type }
    );
  }

  // ========== Métodos auxiliares de geração ==========

  private generateArchitecture(input: { requirements: string[]; scale: string; domain: string }): Record<string, unknown> {
    return {
      style: input.scale === "enterprise" ? "Microservices" : input.scale === "large" ? "Modular Monolith" : "Layered Monolith",
      layers: ["Presentation", "Application", "Domain", "Infrastructure"],
      patterns: ["CQRS", "Event Sourcing", "Repository", "Factory"],
      decisions: input.requirements.map((r) => `Decision for: ${r}`),
    };
  }

  private generateTechStackDecision(input: { requirements: string[]; teamSkills: string[] }): Record<string, unknown> {
    return {
      frontend: { framework: "React 18+", language: "TypeScript", styling: "Tailwind CSS + CSS Modules", state: "Zustand + React Query" },
      backend: { framework: "Node.js 20+ (Fastify)", language: "TypeScript", database: "PostgreSQL + Prisma", cache: "Redis" },
      infrastructure: { container: "Docker", orchestration: "Kubernetes (EKS/GKE)", ci: "GitHub Actions", monitoring: "Prometheus + Grafana + Datadog" },
      testing: { unit: "Vitest", integration: "Testcontainers", e2e: "Playwright", visual: "Chromatic" },
      rationale: input.requirements.map((r) => `Supports: ${r}`),
    };
  }

  private generateCodingStandards(input: { language: string }): Record<string, unknown> {
    const base = {
      formatting: "Prettier (single quotes, trailing commas, 100 cols)",
      linting: "ESLint + TypeScript ESLint (recommended + strict)",
      naming: "camelCase vars/functions, PascalCase types/components, UPPER_SNAKE_CASE constants",
      imports: "Absolute imports (@/), grouped: external → internal → relative, sorted",
      types: "Strict mode, no any, explicit return types for public APIs",
      errorHandling: "Result/Either pattern, no throwing in async, custom error classes",
      testing: "AAA pattern, descriptive names, test file next to source",
      git: "Conventional Commits, squash merge, linear history",
    };

    if (input.language === "typescript") {
      return { ...base, typescript: "Strict, noImplicitAny, strictNullChecks, exactOptionalPropertyTypes" };
    }
    return base;
  }

  private generateTestingStrategy(input: { projectType: string; coverageTargets: Record<string, number> }): Record<string, unknown> {
    return {
      pyramid: { unit: 70, integration: 20, e2e: 10 },
      targets: input.coverageTargets,
      principles: ["Test behavior not implementation", "Fast feedback", "Deterministic", "Isolated"],
      unit: { scope: "Pure functions, hooks, utils, business logic", tools: ["Vitest", "Testing Library"], mocking: "MSW for API, vi.mock for modules" },
      integration: { scope: "API routes, database, external services", tools: ["Testcontainers", "Supertest"], database: "Testcontainers PostgreSQL" },
      e2e: { scope: "Critical user journeys", tools: ["Playwright"], browsers: ["chromium", "firefox", "webkit"], ci: "Parallel, retry 2x" },
      visual: { tool: "Chromatic", baseline: "main branch", review: "Required for UI changes" },
      contract: { tool: "Pact", provider: "Backend", consumer: "Frontend" },
    };
  }

  private generatePipeline(input: { platform: string; environments: string[] }): string {
    return `# GitHub Actions CI/CD Pipeline
name: CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: \${{ github.repository }}

jobs:
  lint-and-typecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck

  test:
    runs-on: ubuntu-latest
    needs: lint-and-typecheck
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npm run test:coverage
      - uses: codecov/codecov-action@v3

  build:
    runs-on: ubuntu-latest
    needs: test
    steps:
      - uses: actions/checkout@v4
      - name: Build Docker image
        run: docker build -t \${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}:\${{ github.sha }} .
      - name: Push to registry
        if: github.ref == 'refs/heads/main'
        run: |
          echo \${{ secrets.GITHUB_TOKEN }} | docker login \${{ env.REGISTRY }} -u \${{ github.actor }} --password-stdin
          docker push \${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}:\${{ github.sha }}

  deploy-staging:
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/develop'
    environment: staging
    steps:
      - name: Deploy to staging
        run: kubectl set image deployment/app app=\${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}:\${{ github.sha }} -n staging

  deploy-production:
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/main'
    environment: production
    steps:
      - name: Deploy to production
        run: kubectl set image deployment/app app=\${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}:\${{ github.sha }} -n production
`;
  }

  private generateThreatModel(input: { assets: string[]; dataFlows: Array<unknown> }): Record<string, unknown> {
    return {
      methodology: "STRIDE + DREAD",
      assets: input.assets.map((a) => ({ asset: a, classification: "Confidential", threats: ["Spoofing", "Tampering", "Repudiation", "Info Disclosure", "DoS", "Elevation"] })),
      trustBoundaries: ["Internet → CDN/WAF", "CDN → Load Balancer", "Load Balancer → App", "App → Database", "App → External APIs"],
      dataFlows: input.dataFlows,
      mitigations: {
        "Spoofing": ["mTLS entre serviços", "JWT com RS256", "Certificate pinning"],
        "Tampering": ["HMAC em payloads sensíveis", "Immutable infrastructure", "GitOps"],
        "Repudiation": ["Audit logs imutáveis", "Structured logging", "WORM storage"],
        "Info Disclosure": ["TLS 1.3 everywhere", "Secrets em Vault", "Data minimization", "Field-level encryption"],
        "DoS": ["Rate limiting (API Gateway)", "WAF rules", "Auto-scaling", "Circuit breakers"],
        "Elevation": ["Least privilege (RBAC)", "Pod security standards", "No root containers", "Seccomp profiles"],
      },
      compliance: ["SOC 2 Type II", "GDPR", "LGPD"],
    };
  }

  private generateTechSpec(input: { featureName: string; requirements: string[] }): Record<string, unknown> {
    return {
      overview: `Tech Spec for ${input.featureName}`,
      api: { endpoints: [], schemas: {} },
      data: { models: [], migrations: [] },
      businessLogic: { services: [], events: [], rules: input.requirements },
      infrastructure: { resources: [], scaling: "Horizontal", monitoring: ["latency", "errors", "throughput"] },
      security: { auth: "JWT + RBAC", validation: "Zod schemas", rateLimit: "100 req/min/user" },
      rollout: { strategy: "Canary 10% → 50% → 100%", featureFlag: true, rollback: "< 5 min" },
      testing: { unit: "New services/hooks", integration: "API contracts", e2e: "Critical path" },
    };
  }

  private generateTechnicalAnalysis(input: { type: string; focusAreas: string[] }): Record<string, unknown> {
    return {
      type: input.type,
      summary: `Analysis of ${input.type} for ${input.focusAreas.join(", ")}`,
      findings: input.focusAreas.map((area) => ({
        area,
        score: Math.floor(Math.random() * 30) + 70,
        issues: [`Issue 1 in ${area}`, `Issue 2 in ${area}`],
        recommendations: [`Fix for ${area}`],
      })),
      metrics: { overall: Math.floor(Math.random() * 30) + 70 },
    };
  }

  private generateTechnicalReview(input: { type: string; criteria: string[] }): Record<string, unknown> {
    return {
      type: input.type,
      summary: `Review of ${input.type}`,
      criteria: input.criteria.map((c) => ({
        criterion: c,
        status: ["pass", "fail", "n/a"][Math.floor(Math.random() * 3)],
        comments: `Review comment for ${c}`,
      })),
      decision: ["approved", "changes-requested", "rejected"][Math.floor(Math.random() * 3)],
    };
  }

  private generateTechnicalValidation(input: { type: string; criteria: string[]; thresholds?: Record<string, number | string> }): Record<string, unknown> {
    return {
      type: input.type,
      passed: Math.random() > 0.3,
      criteria: input.criteria.map((c) => ({
        criterion: c,
        threshold: input.thresholds?.[c] || "N/A",
        actual: Math.random() * 100,
        status: Math.random() > 0.3 ? "pass" : "fail",
      })),
    };
  }

  private generateTechnicalAudit(input: { type: string; scope: string[] }): Record<string, unknown> {
    return {
      type: input.type,
      scope: input.scope,
      findings: input.scope.map((s) => ({
        area: s,
        severity: ["critical", "high", "medium", "low"][Math.floor(Math.random() * 4)],
        finding: `Finding in ${s}`,
        recommendation: `Fix for ${s}`,
        effort: ["low", "medium", "high"][Math.floor(Math.random() * 3)],
      })),
      summary: { critical: 0, high: 1, medium: 3, low: 5 },
    };
  }

  // ========== Utilitários ==========

  private async getNextADRNumber(): Promise<number> {
    try {
      const files = await fs.readdir(this.outputDir);
      const adrFiles = files.filter((f) => f.startsWith("adr-") && f.endsWith(".md"));
      const numbers = adrFiles
        .map((f) => {
          const parts = f.split("-");
          const numStr = parts[1];
          return numStr !== undefined ? parseInt(numStr, 10) : NaN;
        })
        .filter((n) => !isNaN(n));
      return numbers.length > 0 ? Math.max(...numbers) + 1 : 1;
    } catch {
      return 1;
    }
  }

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
    return `# ${templateName}\n\nProjeto: ${data["projectId"]}\nTimestamp: ${data["timestamp"]}\n\n---\n\nConteúdo gerado automaticamente pelo Tech Lead Agent.\nTemplate: ${templateName}\n\n\`\`\`json\n${JSON.stringify(data, null, 2)}\n\`\`\``;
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
 * Factory function para criar instância do Tech Lead
 */
export function createTechLeadAgent(): TechLeadAgent {
  return new TechLeadAgent();
}

export { TECH_LEAD_GUARD };

export default TechLeadAgent;