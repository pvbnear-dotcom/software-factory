/**
 * Agente QA - Especialista em planejamento de testes, automação de testes, quality gates
 * Implementa competências de test-planning, test-automation, quality-gates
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
import Handlebars from "handlebars";

/**
 * Configuração da guarda de competência do QA
 */
const QA_GUARD: CompetenceGuard = {
  agentId: "qa",
  allowedDomains: [
    "test-planning",
    "test-automation",
    "quality-gates",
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
    "prioritize-backlog",
    "manage-stakeholders",
    "define-kpis",
    "plan-roadmap",
    "define-stack",
    "model-threats",
  ],
  contextualPermissions: [
    {
      id: "review-test-plan-feasibility",
      condition: "action.type === 'review' && action.topic === 'test-plan'",
      constraints: ["scope-only", "no-architectural-decisions", "testability-assessment-only"],
      description: "Permite revisar planos de teste propostos para validar viabilidade de execução e cobertura",
    },
    {
      id: "review-test-planning",
      condition: "action.type === 'review' && action.domain === 'test-planning'",
      constraints: ["testability-assessment-only", "coverage-validation-only", "no-architectural-decisions"],
      description: "Permite revisar artefatos de planejamento de testes (planos, casos, estratégia) para qualidade e completude",
    },
    {
      id: "review-test-automation",
      condition: "action.type === 'review' && action.domain === 'test-automation'",
      constraints: ["framework-assessment-only", "maintainability-review-only", "no-implementation-decisions"],
      description: "Permite revisar implementação de automação de testes para qualidade, flakiness e manutenibilidade",
    },
    {
      id: "collaborate-test-automation-rfc",
      condition: "action.type === 'review-rfc' && action.topic === 'test-automation'",
      constraints: ["framework-selection-only", "no-implementation-decisions", "ci-integration-focus"],
      description: "Permite colaborar em RFCs de automação de testes apenas na escolha de frameworks e integração CI",
    },
    {
      id: "validate-quality-gates",
      condition: "action.type === 'validate' && action.domain === 'quality-gates'",
      constraints: ["gate-criteria-only", "no-code-changes", "threshold-definition-only"],
      description: "Permite validar e definir critérios de quality gates (cobertura, mutação, performance, segurança)",
    },
    {
      id: "read-code-for-test-design",
      condition: "action.type === 'read-code' && action.purpose === 'test-design'",
      constraints: ["read-only", "test-case-design-only", "no-modifications"],
      description: "Permite ler código de aplicação para desenhar casos de teste e identificar cenários de borda",
    },
    {
      id: "audit-test-implementation",
      condition: "action.type === 'audit' && action.domain === 'test-automation'",
      constraints: ["read-only", "test-code-quality-only", "report-findings-only"],
      description: "Permite auditar código de testes (unit, integration, e2e) para qualidade, flakiness e cobertura",
    },
  ],
  softRedirects: {
    "architecture-decisions": "tech-lead",
    "tech-stack-selection": "tech-lead",
    "code-standards": "tech-lead",
    "ci-cd-configuration": "devops",
    "deployment-strategy": "devops",
    "monitoring-setup": "devops",
    "incident-response": "devops",
    "security-requirements": "security",
    "threat-modeling": "security",
    "vulnerability-assessment": "security",
    "compliance-audit": "security",
    "ux-design": "ux-designer",
    "user-research": "ux-designer",
    "product-prioritization": "product-manager",
    "requirements-gathering": "product-manager",
    "database-design": "backend-developer",
    "api-design": "backend-developer",
    "backend-implementation": "backend-developer",
    "frontend-implementation": "frontend-developer",
  },
  deliverableTemplates: [
    "test-strategy",
    "test-plan",
    "test-cases",
    "test-automation-plan",
    "unit-test-spec",
    "integration-test-spec",
    "e2e-test-spec",
    "performance-test-plan",
    "security-test-plan",
    "quality-gates-config",
    "test-report",
    "defect-analysis",
    "flakiness-report",
    "test-coverage-report",
    "mutation-test-report",
  ],
  requiredApprovals: {
    "test-strategy": ["tech-lead"],
    "test-plan": ["tech-lead"],
    "test-automation-plan": ["tech-lead"],
    "quality-gates-config": ["tech-lead", "devops"],
    "performance-test-plan": ["tech-lead"],
    "security-test-plan": ["security"],
  },
};

/**
 * Agente QA
 */
export class QAAgent extends BaseAgent {
  private templatesDir: string;
  private outputDir: string;
  private templateCache: Map<string, HandlebarsTemplateDelegate> = new Map();

  constructor() {
    super(
      "qa",
      "QA",
      "1.0.0",
      "Especialista em planejamento de testes, automação de testes, quality gates e garantia de qualidade de software"
    );
    this.templatesDir = path.join(__dirname, "templates");
    this.outputDir = path.join(process.cwd(), "docs", "qa");
  }

  /**
   * Constrói guarda de competência
   */
  protected buildCompetenceGuard(): CompetenceGuard {
    return QA_GUARD;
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
        if (request.domain === "test-planning") {
          deliverables.push(await this.createTestStrategy(request, context));
        }
        break;

      case "specify":
        if (request.domain === "test-planning") {
          deliverables.push(await this.createTestPlan(request, context));
        } else if (request.domain === "test-automation") {
          deliverables.push(await this.createTestAutomationPlan(request, context));
        } else if (request.domain === "quality-gates") {
          deliverables.push(await this.configureQualityGates(request, context));
        }
        break;

      case "design":
        if (request.domain === "test-planning") {
          deliverables.push(await this.createTestCases(request, context));
        }
        break;

      case "analyze":
        if (request.domain === "test-automation") {
          deliverables.push(await this.analyzeTestCoverage(request, context));
        } else if (request.domain === "quality-gates") {
          deliverables.push(await this.analyzeDefects(request, context));
        } else if (request.domain === "test-planning") {
          deliverables.push(await this.analyzeFlakiness(request, context));
        }
        break;

      case "review":
        if (request.domain === "test-planning") {
          deliverables.push(await this.reviewTestPlan(request, context));
        } else if (request.domain === "test-automation") {
          deliverables.push(await this.auditTestImplementation(request, context));
        }
        break;

      case "validate":
        if (request.domain === "quality-gates") {
          deliverables.push(await this.validateQualityGates(request, context));
        }
        break;

      case "audit":
        if (request.domain === "test-automation") {
          deliverables.push(await this.auditTestCode(request, context));
        }
        break;

      case "collaborate":
        deliverables.push(await this.collaborate(request, context));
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
   * Cria estratégia de testes
   */
  private async createTestStrategy(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      projectName: string;
      projectType: "web" | "mobile" | "api" | "desktop" | "microservices" | "monolith";
      teamSize: number;
      releaseCadence: "continuous" | "weekly" | "biweekly" | "monthly" | "quarterly";
      riskProfile: "low" | "medium" | "high" | "critical";
      testingPyramid: {
        unitTarget: number;      // % coverage target
        integrationTarget: number;
        e2eTarget: number;
        contractTarget?: number;
        performanceTarget?: number;
        securityTarget?: number;
      };
      environments: Array<{
        name: string;
        purpose: "development" | "staging" | "production" | "performance" | "chaos";
        dataStrategy: "production-like" | "synthetic" | "anonymized";
      }>;
      tools: {
        unit: string[];
        integration: string[];
        e2e: string[];
        performance: string[];
        security: string[];
        api: string[];
        contract: string[];
      };
      ciIntegration: {
        platform: "github-actions" | "gitlab-ci" | "jenkins" | "circleci" | "azure-devops";
        parallelization: boolean;
        artifactsRetention: string;
      };
      qualityGates: {
        coverageThreshold: number;
        mutationThreshold: number;
        maxFlakinessRate: number;
        performanceBudget: Record<string, number>;
        securityScanRequired: boolean;
      };
      shiftLeft: {
        contractTesting: boolean;
        apiTesting: boolean;
        componentTesting: boolean;
        staticAnalysis: boolean;
      };
    };

    const content = await this.renderTemplate("test-strategy", {
      projectId: context.projectId,
      projectName: input.projectName,
      projectType: input.projectType,
      teamSize: input.teamSize,
      releaseCadence: input.releaseCadence,
      riskProfile: input.riskProfile,
      testingPyramid: input.testingPyramid,
      environments: input.environments,
      tools: input.tools,
      ciIntegration: input.ciIntegration,
      qualityGates: input.qualityGates,
      shiftLeft: input.shiftLeft,
      timestamp: new Date().toISOString(),
      strategy: this.generateTestStrategy(input),
    });

    return this.createDeliverable(
      "test-strategy",
      `test-strategy-${input.projectName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", domain: "test-planning" }
    );
  }

  /**
   * Cria plano de testes
   */
  private async createTestPlan(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      planName: string;
      releaseVersion: string;
      scope: {
        features: string[];
        userStories: string[];
        bugFixes: string[];
        techDebt: string[];
      };
      testTypes: Array<"unit" | "integration" | "e2e" | "performance" | "security" | "accessibility" | "contract" | "chaos">;
      testLevels: Array<{
        level: "unit" | "integration" | "system" | "acceptance";
        coverageTarget: number;
        automationTarget: number;
        tools: string[];
      }>;
      schedule: {
        startDate: string;
        endDate: string;
        milestones: Array<{
          name: string;
          date: string;
          criteria: string[];
        }>;
      };
      resources: {
        qaEngineers: number;
        developersForTesting: number;
        environments: string[];
        testDataPrep: string;
      };
      risks: Array<{
        id: string;
        description: string;
        probability: "low" | "medium" | "high";
        impact: "low" | "medium" | "high";
        mitigation: string;
      }>;
      exitCriteria: Array<{
        criterion: string;
        metric: string;
        threshold: string;
      }>;
      dependencies: Array<{
        name: string;
        type: "internal" | "external" | "third-party";
        status: "ready" | "in-progress" | "blocked";
      }>;
    };

    const content = await this.renderTemplate("test-plan", {
      projectId: context.projectId,
      planName: input.planName,
      releaseVersion: input.releaseVersion,
      scope: input.scope,
      testTypes: input.testTypes,
      testLevels: input.testLevels,
      schedule: input.schedule,
      resources: input.resources,
      risks: input.risks,
      exitCriteria: input.exitCriteria,
      dependencies: input.dependencies,
      timestamp: new Date().toISOString(),
      plan: this.generateTestPlan(input),
    });

    return this.createDeliverable(
      "test-plan",
      `test-plan-${input.planName.toLowerCase().replace(/\s+/g, "-")}-v${input.releaseVersion}-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", domain: "test-planning", version: input.releaseVersion }
    );
  }

  /**
   * Cria casos de teste (Gherkin)
   */
  private async createTestCases(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      featureName: string;
      userStories: Array<{
        id: string;
        title: string;
        description: string;
        acceptanceCriteria: Array<{
          given: string;
          when: string;
          then: string;
        }>;
      }>;
      testTypes: Array<"functional" | "edge-case" | "negative" | "performance" | "security" | "accessibility">;
      dataRequirements: Array<{
        scenario: string;
        testData: Record<string, unknown>;
        setup: string[];
        teardown: string[];
      }>;
      traceability: {
        requirements: string[];
        risks: string[];
        defects: string[];
      };
      automationCandidates: Array<{
        scenario: string;
        priority: "high" | "medium" | "low";
        reason: string;
      }>;
    };

    const content = await this.renderTemplate("test-cases", {
      projectId: context.projectId,
      featureName: input.featureName,
      userStories: input.userStories,
      testTypes: input.testTypes,
      dataRequirements: input.dataRequirements,
      traceability: input.traceability,
      automationCandidates: input.automationCandidates,
      timestamp: new Date().toISOString(),
      cases: this.generateTestCases(input),
    });

    return this.createDeliverable(
      "test-cases",
      `test-cases-${input.featureName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", domain: "test-planning" }
    );
  }

  /**
   * Cria plano de automação de testes
   */
  private async createTestAutomationPlan(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      planName: string;
      framework: {
        unit: string;
        integration: string;
        e2e: string;
        api: string;
        contract: string;
        performance: string;
        security: string;
      };
      architecture: {
        pattern: "page-object" | "screenplay" | "data-driven" | "keyword-driven" | "bdd" | "hybrid";
        repoStructure: "monorepo" | "per-service" | "shared-core";
        parallelization: "test-level" | "class-level" | "method-level";
        reporting: "allure" | "reportportal" | "custom" | "native";
      };
      coverage: {
        unitTarget: number;
        integrationTarget: number;
        e2eTarget: number;
        mutationTarget: number;
      };
      ciIntegration: {
        pipelineStages: Array<{
          stage: string;
          tests: string[];
          parallel: boolean;
          timeout: string;
        }>;
        qualityGates: Array<{
          gate: string;
          threshold: string;
          blocking: boolean;
        }>;
        artifacts: {
          reports: boolean;
          screenshots: boolean;
          videos: boolean;
          traces: boolean;
          coverage: boolean;
        };
      };
      testData: {
        strategy: "fixtures" | "factories" | "database-snapshots" | "synthetic" | "production-clone";
        management: "versioned" | "shared" | "per-test" | "per-suite";
      };
      maintenance: {
        flakinessDetection: boolean;
        autoRetry: boolean;
        maxRetries: number;
        quarantineThreshold: number;
        reviewSchedule: string;
      };
      environments: Array<{
        name: string;
        url: string;
        dataSetup: string;
        teardown: string;
      }>;
    };

    const content = await this.renderTemplate("test-automation-plan", {
      projectId: context.projectId,
      planName: input.planName,
      framework: input.framework,
      architecture: input.architecture,
      coverage: input.coverage,
      ciIntegration: input.ciIntegration,
      testData: input.testData,
      maintenance: input.maintenance,
      environments: input.environments,
      timestamp: new Date().toISOString(),
      automation: this.generateTestAutomationPlan(input),
    });

    return this.createDeliverable(
      "test-automation-plan",
      `test-automation-${input.planName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", domain: "test-automation" }
    );
  }

  /**
   * Configura quality gates
   */
  private async configureQualityGates(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      configName: string;
      gates: Array<{
        name: string;
        type: "coverage" | "mutation" | "performance" | "security" | "lint" | "complexity" | "duplication" | "dependency" | "custom";
        stage: "pre-commit" | "ci-build" | "ci-test" | "ci-deploy" | "post-deploy";
        threshold: {
          metric: string;
          operator: ">=" | "<=" | "==" | ">" | "<";
          value: number | string;
        };
        blocking: boolean;
        description: string;
        remediation: string;
      }>;
      dashboards: Array<{
        name: string;
        metrics: string[];
        refreshInterval: string;
      }>;
      notifications: {
        onFailure: Array<"slack" | "email" | "teams" | "pagerduty">;
        onDegradation: Array<"slack" | "email" | "teams">;
        channels: Record<string, string>;
      };
      exemptions: Array<{
        gate: string;
        scope: "file" | "module" | "service" | "global";
        reason: string;
        expiry: string;
        approvedBy: string;
      }>;
    };

    const content = await this.renderTemplate("quality-gates-config", {
      projectId: context.projectId,
      configName: input.configName,
      gates: input.gates,
      dashboards: input.dashboards,
      notifications: input.notifications,
      exemptions: input.exemptions,
      timestamp: new Date().toISOString(),
      config: this.generateQualityGatesConfig(input),
    });

    return this.createDeliverable(
      "quality-gates-config",
      `quality-gates-${input.configName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "yaml",
      content,
      { phase: "validation", domain: "quality-gates" }
    );
  }

  /**
   * Cria spec de testes unitários
   */
  private async createUnitTestSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      moduleName: string;
      functions: Array<{
        name: string;
        signature: string;
        description: string;
        testCases: Array<{
          name: string;
          inputs: unknown[];
          expectedOutput: unknown;
          edgeCases: string[];
        }>;
        mocks: Array<{
          dependency: string;
          reason: string;
        }>;
      }>;
      coverageTarget: number;
      framework: string;
      conventions: {
        naming: string;
        structure: "AAA" | "Given-When-Then" | "Arrange-Act-Assert";
        assertions: string[];
      };
    };

    const content = await this.renderTemplate("unit-test-spec", {
      projectId: context.projectId,
      moduleName: input.moduleName,
      functions: input.functions,
      coverageTarget: input.coverageTarget,
      framework: input.framework,
      conventions: input.conventions,
      timestamp: new Date().toISOString(),
      spec: this.generateUnitTestSpec(input),
    });

    return this.createDeliverable(
      "unit-test-spec",
      `unit-test-spec-${input.moduleName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "test-automation" }
    );
  }

  /**
   * Cria spec de testes de integração
   */
  private async createIntegrationTestSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      components: Array<{
        name: string;
        type: "api" | "database" | "message-queue" | "cache" | "external-service" | "file-system";
        interactions: Array<{
          operation: string;
          input: unknown;
          expectedOutput: unknown;
          errorScenarios: Array<{
            error: string;
            expectedBehavior: string;
          }>;
        }>;
      }>;
      testData: {
        setup: string[];
        teardown: string[];
        isolation: "transaction" | "database-per-test" | "schema-per-test" | "mock";
      };
      environment: {
        provisioning: "docker-compose" | "testcontainers" | "kubernetes" | "local";
        cleanup: boolean;
      };
      contracts: Array<{
        provider: string;
        consumer: string;
        contractType: "openapi" | "graphql" | "asyncapi" | "protobuf";
        verification: "consumer-driven" | "provider-driven";
      }>;
    };

    const content = await this.renderTemplate("integration-test-spec", {
      projectId: context.projectId,
      specName: input.specName,
      components: input.components,
      testData: input.testData,
      environment: input.environment,
      contracts: input.contracts,
      timestamp: new Date().toISOString(),
      spec: this.generateIntegrationTestSpec(input),
    });

    return this.createDeliverable(
      "integration-test-spec",
      `integration-test-spec-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "test-automation" }
    );
  }

  /**
   * Cria spec de testes E2E
   */
  private async createE2ETestSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      userJourneys: Array<{
        name: string;
        description: string;
        priority: "critical" | "high" | "medium" | "low";
        steps: Array<{
          action: string;
          selector?: string;
          input?: unknown;
          assertion: string;
          screenshot?: boolean;
        }>;
        preconditions: string[];
        postconditions: string[];
      }>;
      browsers: Array<"chromium" | "firefox" | "webkit" | "chrome" | "edge" | "safari">;
      devices: Array<"desktop" | "tablet" | "mobile" | string>;
      testData: {
        accounts: Array<{
          role: string;
          credentials: string;
        }>;
        setup: string[];
      };
      parallelization: {
        strategy: "file" | "describe" | "it";
        workers: number;
      };
      retries: number;
      timeouts: {
        test: number;
        action: number;
        navigation: number;
      };
    };

    const content = await this.renderTemplate("e2e-test-spec", {
      projectId: context.projectId,
      specName: input.specName,
      userJourneys: input.userJourneys,
      browsers: input.browsers,
      devices: input.devices,
      testData: input.testData,
      parallelization: input.parallelization,
      retries: input.retries,
      timeouts: input.timeouts,
      timestamp: new Date().toISOString(),
      spec: this.generateE2ETestSpec(input),
    });

    return this.createDeliverable(
      "e2e-test-spec",
      `e2e-test-spec-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "test-automation" }
    );
  }

  /**
   * Cria plano de testes de performance
   */
  private async createPerformanceTestPlan(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      planName: string;
      scenarios: Array<{
        name: string;
        type: "load" | "stress" | "spike" | "soak" | "breakpoint" | "scalability";
        description: string;
        virtualUsers: number;
        rampUp: string;
        duration: string;
        throughputTarget: number;
        latencyTargets: {
          p50: number;
          p90: number;
          p95: number;
          p99: number;
        };
        errorRateThreshold: number;
      }>;
      workload: {
        endpoints: Array<{
          method: string;
          path: string;
          weight: number;
          payload?: unknown;
        }>;
        thinkTime: string;
        dataVariation: "static" | "dynamic" | "realistic";
      };
      environment: {
        name: string;
        specs: string;
        isolation: boolean;
        monitoring: string[];
      };
      analysis: {
        comparisonBaseline: string;
        trends: boolean;
        bottlenecks: boolean;
        capacityPlanning: boolean;
      };
    };

    const content = await this.renderTemplate("performance-test-plan", {
      projectId: context.projectId,
      planName: input.planName,
      scenarios: input.scenarios,
      workload: input.workload,
      environment: input.environment,
      analysis: input.analysis,
      timestamp: new Date().toISOString(),
      plan: this.generatePerformanceTestPlan(input),
    });

    return this.createDeliverable(
      "performance-test-plan",
      `performance-test-plan-${input.planName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "test-automation" }
    );
  }

  /**
   * Cria plano de testes de segurança
   */
  private async createSecurityTestPlan(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      planName: string;
      scope: Array<"sast" | "dast" | "iast" | "sca" | "secrets" | "container" | "api" | "penetration">;
      tools: {
        sast: string[];
        dast: string[];
        sca: string[];
        secrets: string[];
        container: string[];
      };
      standards: Array<"owasp-top10" | "owasp-asvs" | "sans-top25" | "cis" | "nist" | "iso27001" | "pci-dss">;
      schedule: {
        sast: "every-commit" | "daily" | "weekly";
        dast: "pre-deploy" | "weekly" | "monthly";
        sca: "every-commit" | "daily";
        penetration: "quarterly" | "annually" | "on-demand";
      };
      thresholds: {
        critical: 0;
        high: number;
        medium: number;
        low: number;
      };
      remediation: {
        sla: Record<string, string>;
        tracking: string;
      };
    };

    const content = await this.renderTemplate("security-test-plan", {
      projectId: context.projectId,
      planName: input.planName,
      scope: input.scope,
      tools: input.tools,
      standards: input.standards,
      schedule: input.schedule,
      thresholds: input.thresholds,
      remediation: input.remediation,
      timestamp: new Date().toISOString(),
      plan: this.generateSecurityTestPlan(input),
    });

    return this.createDeliverable(
      "security-test-plan",
      `security-test-plan-${input.planName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "test-automation" }
    );

  }

  /**
   * Analisa cobertura de testes
   */
  private async analyzeTestCoverage(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      period: { start: string; end: string };
      coverage: {
        overall: number;
        byModule: Array<{
          module: string;
          statements: number;
          branches: number;
          functions: number;
          lines: number;
        }>;
        byTestType: {
          unit: number;
          integration: number;
          e2e: number;
        };
        uncoveredFiles: Array<{
          file: string;
          coverage: number;
          criticality: "high" | "medium" | "low";
        }>;
      };
      trends: Array<{
        date: string;
        coverage: number;
      }>;
      recommendations: Array<{
        module: string;
        action: string;
        effort: "low" | "medium" | "high";
        impact: "high" | "medium" | "low";
      }>;
    };

    const content = await this.renderTemplate("test-coverage-report", {
      projectId: context.projectId,
      period: input.period,
      coverage: input.coverage,
      trends: input.trends,
      recommendations: input.recommendations,
      timestamp: new Date().toISOString(),
      report: this.generateTestCoverageReport(input),
    });

    return this.createDeliverable(
      "test-coverage-report",
      `test-coverage-${context.projectId}-${input.period.start.replace(/-/g, "")}-${input.period.end.replace(/-/g, "")}`,
      "markdown",
      content,
      { phase: "validation", domain: "quality-gates" }
    );
  }

  /**
   * Analisa defeitos
   */
  private async analyzeDefects(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      period: { start: string; end: string };
      defects: Array<{
        id: string;
        title: string;
        severity: "critical" | "high" | "medium" | "low";
        priority: "P0" | "P1" | "P2" | "P3";
        status: "open" | "in-progress" | "resolved" | "closed" | "rejected";
        component: string;
        type: "functional" | "performance" | "security" | "usability" | "compatibility" | "data" | "regression";
        rootCause: string;
        detectionPhase: "unit-test" | "integration-test" | "e2e-test" | "manual-test" | "production" | "code-review";
        timeToDetect: string;
        timeToResolve: string;
        introducedBy: string;
      }>;
      metrics: {
        totalDefects: number;
        defectDensity: number;
        escapedDefects: number;
        detectionRate: number;
        resolutionRate: number;
        reopenRate: number;
      };
      trends: Array<{
        period: string;
        introduced: number;
        resolved: number;
        open: number;
      }>;
      recommendations: Array<{
        area: string;
        action: string;
        priority: "high" | "medium" | "low";
      }>;
    };

    const content = await this.renderTemplate("defect-analysis", {
      projectId: context.projectId,
      period: input.period,
      defects: input.defects,
      metrics: input.metrics,
      trends: input.trends,
      recommendations: input.recommendations,
      timestamp: new Date().toISOString(),
      analysis: this.generateDefectAnalysis(input),
    });

    return this.createDeliverable(
      "defect-analysis",
      `defect-analysis-${context.projectId}-${input.period.start.replace(/-/g, "")}-${input.period.end.replace(/-/g, "")}`,
      "markdown",
      content,
      { phase: "validation", domain: "quality-gates" }
    );
  }

  /**
   * Analisa flakiness
   */
  private async analyzeFlakiness(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      period: { start: string; end: string };
      flakyTests: Array<{
        testId: string;
        testName: string;
        testType: "unit" | "integration" | "e2e" | "performance";
        file: string;
        flakinessRate: number;
        runs: number;
        failures: number;
        patterns: Array<"timing" | "async" | "data" | "environment" | "order-dependent" | "resource-leak" | "unknown">;
        lastFailure: string;
        quarantineStatus: "active" | "quarantined" | "fixed" | "investigating";
      }>;
      summary: {
        totalTests: number;
        flakyCount: number;
        flakinessRate: number;
        mostFlakyType: string;
        topPattern: string;
      };
      actions: Array<{
        testId: string;
        action: "fix" | "quarantine" | "delete" | "investigate" | "refactor";
        owner: string;
        dueDate: string;
      }>;
    };

    const content = await this.renderTemplate("flakiness-report", {
      projectId: context.projectId,
      period: input.period,
      flakyTests: input.flakyTests,
      summary: input.summary,
      actions: input.actions,
      timestamp: new Date().toISOString(),
      report: this.generateFlakinessReport(input),
    });

    return this.createDeliverable(
      "flakiness-report",
      `flakiness-report-${context.projectId}-${input.period.start.replace(/-/g, "")}-${input.period.end.replace(/-/g, "")}`,
      "markdown",
      content,
      { phase: "validation", domain: "quality-gates" }
    );
  }

  /**
   * Review de plano de teste
   */
  private async reviewTestPlan(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      planId: string;
      planName: string;
      reviewCriteria: Array<"completeness" | "coverage" | "feasibility" | "traceability" | "risk-coverage" | "resource-alignment">;
      findings: Array<{
        criterion: string;
        status: "pass" | "fail" | "warning" | "na";
        description: string;
        recommendation: string;
      }>;
      score: number;
      approved: boolean;
      reviewer: string;
    };

    const content = await this.renderTemplate("test-plan-review", {
      projectId: context.projectId,
      planId: input.planId,
      planName: input.planName,
      reviewCriteria: input.reviewCriteria,
      findings: input.findings,
      score: input.score,
      approved: input.approved,
      reviewer: input.reviewer,
      timestamp: new Date().toISOString(),
      review: this.generateTestPlanReview(input),
    });

    return this.createDeliverable(
      "test-plan-review",
      `test-plan-review-${input.planId}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "test-planning" }
    );
  }

  /**
   * Auditoria de implementação de testes
   */
  private async auditTestImplementation(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      scope: string[];
      framework: string;
      findings: Array<{
        id: string;
        file: string;
        line?: number;
        severity: "critical" | "high" | "medium" | "low" | "info";
        category: "flakiness" | "maintainability" | "coverage-gap" | "anti-pattern" | "performance" | "reliability" | "best-practice";
        description: string;
        recommendation: string;
        reference: string;
      }>;
      metrics: {
        totalTests: number;
        flakyTests: number;
        slowTests: number;
        duplicateTests: number;
        uncoveredBranches: number;
      };
    };

    const content = await this.renderTemplate("test-implementation-audit", {
      projectId: context.projectId,
      scope: input.scope,
      framework: input.framework,
      findings: input.findings,
      metrics: input.metrics,
      timestamp: new Date().toISOString(),
      audit: this.generateTestImplementationAudit(input),
    });

    return this.createDeliverable(
      "test-implementation-audit",
      `test-audit-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "test-automation" }
    );
  }

  /**
   * Valida quality gates
   */
  private async validateQualityGates(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      gateResults: Array<{
        gate: string;
        type: string;
        stage: string;
        status: "passed" | "failed" | "warning" | "skipped";
        metric: string;
        actualValue: number | string;
        threshold: number | string;
        blocking: boolean;
      }>;
      overallStatus: "passed" | "failed" | "warning";
      deploymentAllowed: boolean;
      recommendations: Array<{
        gate: string;
        action: string;
      }>;
    };

    const content = await this.renderTemplate("quality-gates-validation", {
      projectId: context.projectId,
      gateResults: input.gateResults,
      overallStatus: input.overallStatus,
      deploymentAllowed: input.deploymentAllowed,
      recommendations: input.recommendations,
      timestamp: new Date().toISOString(),
      validation: this.generateQualityGatesValidation(input),
    });

    return this.createDeliverable(
      "quality-gates-validation",
      `quality-gates-validation-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "quality-gates" }
    );
  }

  /**
   * Auditoria de código de testes
   */
  private async auditTestCode(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      testSuite: string;
      files: Array<{
        path: string;
        testType: "unit" | "integration" | "e2e";
        findings: Array<{
          line: number;
          rule: string;
          severity: "error" | "warning" | "info";
          message: string;
        }>;
      }>;
      summary: {
        totalFiles: number;
        totalFindings: number;
        bySeverity: Record<string, number>;
        byRule: Record<string, number>;
      };
    };

    const content = await this.renderTemplate("test-code-audit", {
      projectId: context.projectId,
      testSuite: input.testSuite,
      files: input.files,
      summary: input.summary,
      timestamp: new Date().toISOString(),
      audit: this.generateTestCodeAudit(input),
    });

    return this.createDeliverable(
      "test-code-audit",
      `test-code-audit-${input.testSuite}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "test-automation" }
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
      topic: "test-strategy" | "test-automation" | "quality-gates" | "ci-integration" | "testability" | "defect-prevention";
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

  // ========== Métodos de Geração de Conteúdo ==========

  private generateTestStrategy(input: {
    projectName: string;
    projectType: string;
    riskProfile: string;
    testingPyramid: { unitTarget: number; integrationTarget: number; e2eTarget: number };
  }): Record<string, unknown> {
    return {
      summary: `${input.projectName} test strategy for ${input.projectType} with ${input.riskProfile} risk profile`,
      pyramidRatio: `${input.testingPyramid.unitTarget}/${input.testingPyramid.integrationTarget}/${input.testingPyramid.e2eTarget}`,
      shiftLeftEnabled: true,
    };
  }

  private generateTestPlan(input: {
    scope: { features: string[]; userStories: string[] };
    testTypes: string[];
    schedule: { milestones: Array<unknown> };
  }): Record<string, unknown> {
    return {
      featureCount: input.scope.features.length,
      userStoryCount: input.scope.userStories.length,
      testTypeCount: input.testTypes.length,
      milestones: input.schedule.milestones.length,
    };
  }

  private generateTestCases(input: {
    userStories: Array<{ acceptanceCriteria: Array<unknown> }>;
    testTypes: string[];
  }): Record<string, unknown> {
    const totalCriteria = input.userStories.reduce((sum, s) => sum + s.acceptanceCriteria.length, 0);
    return {
      userStoryCount: input.userStories.length,
      totalAcceptanceCriteria: totalCriteria,
      testTypeCount: input.testTypes.length,
      estimatedTestCases: totalCriteria * input.testTypes.length,
    };
  }

  private generateTestAutomationPlan(input: {
    framework: Record<string, string>;
    coverage: { unitTarget: number; integrationTarget: number; e2eTarget: number };
  }): Record<string, unknown> {
    return {
      frameworks: Object.keys(input.framework).length,
      coverageTargets: `${input.coverage.unitTarget}/${input.coverage.integrationTarget}/${input.coverage.e2eTarget}`,
      hasContractTesting: "contract" in input.framework,
    };
  }

  private generateQualityGatesConfig(input: {
    gates: Array<{ blocking: boolean }>;
  }): Record<string, unknown> {
    const blocking = input.gates.filter(g => g.blocking).length;
    return {
      totalGates: input.gates.length,
      blockingGates: blocking,
      advisoryGates: input.gates.length - blocking,
    };
  }

  private generateUnitTestSpec(input: {
    functions: Array<{ testCases: Array<unknown> }>;
  }): Record<string, unknown> {
    const totalCases = input.functions.reduce((sum, f) => sum + f.testCases.length, 0);
    return {
      functionCount: input.functions.length,
      totalTestCases: totalCases,
    };
  }

  private generateIntegrationTestSpec(input: {
    components: Array<{ interactions: Array<unknown> }>;
  }): Record<string, unknown> {
    const totalInteractions = input.components.reduce((sum, c) => sum + c.interactions.length, 0);
    return {
      componentCount: input.components.length,
      totalInteractions: totalInteractions,
    };
  }

  private generateE2ETestSpec(input: {
    userJourneys: Array<{ steps: Array<unknown>; priority: string }>;
  }): Record<string, unknown> {
    const totalSteps = input.userJourneys.reduce((sum, j) => sum + j.steps.length, 0);
    const criticalJourneys = input.userJourneys.filter(j => j.priority === "critical").length;
    return {
      journeyCount: input.userJourneys.length,
      totalSteps,
      criticalJourneys,
    };
  }

  private generatePerformanceTestPlan(input: {
    scenarios: Array<{ type: string; virtualUsers: number }>;
  }): Record<string, unknown> {
    const maxUsers = Math.max(...input.scenarios.map(s => s.virtualUsers));
    return {
      scenarioCount: input.scenarios.length,
      maxVirtualUsers: maxUsers,
      types: [...new Set(input.scenarios.map(s => s.type))],
    };
  }

  private generateSecurityTestPlan(input: {
    scope: string[];
    standards: string[];
  }): Record<string, unknown> {
    return {
      scanTypes: input.scope.length,
      standards: input.standards.length,
    };
  }

  private generateTestCoverageReport(input: {
    coverage: { overall: number; byModule: Array<{ statements: number }> };
  }): Record<string, unknown> {
    return {
      overallCoverage: input.coverage.overall,
      moduleCount: input.coverage.byModule.length,
      modulesBelowTarget: input.coverage.byModule.filter(m => m.statements < 80).length,
    };
  }

  private generateDefectAnalysis(input: {
    metrics: { totalDefects: number; escapedDefects: number };
  }): Record<string, unknown> {
    return {
      ...input.metrics,
      escapeRate: Math.round((input.metrics.escapedDefects / input.metrics.totalDefects) * 100) || 0,
    };
  }

  private generateFlakinessReport(input: {
    summary: { totalTests: number; flakyCount: number; flakinessRate: number };
  }): Record<string, unknown> {
    return {
      ...input.summary,
      healthStatus: input.summary.flakinessRate < 1 ? "healthy" : input.summary.flakinessRate < 5 ? "degraded" : "unhealthy",
    };
  }

  private generateTestPlanReview(input: {
    findings: Array<{ status: string }>;
    score: number;
  }): Record<string, unknown> {
    const passed = input.findings.filter(f => f.status === "pass").length;
    return {
      totalCriteria: input.findings.length,
      passed,
      score: input.score,
    };
  }

  private generateTestImplementationAudit(input: {
    metrics: { totalTests: number; flakyTests: number };
  }): Record<string, unknown> {
    return {
      ...input.metrics,
      flakinessRate: Math.round((input.metrics.flakyTests / input.metrics.totalTests) * 100) || 0,
    };
  }

  private generateQualityGatesValidation(input: {
    gateResults: Array<{ status: string; blocking: boolean }>;
  }): Record<string, unknown> {
    const passed = input.gateResults.filter(g => g.status === "passed").length;
    const failed = input.gateResults.filter(g => g.status === "failed").length;
    const blockingFailed = input.gateResults.filter(g => g.status === "failed" && g.blocking).length;
    return {
      totalGates: input.gateResults.length,
      passed,
      failed,
      blockingFailed,
    };
  }

  private generateTestCodeAudit(input: {
    summary: { totalFindings: number };
  }): Record<string, unknown> {
    return {
      ...input.summary,
    };
  }

  private generateCollaborationRecord(input: {
    topic: string;
    targetAgent: string;
    questions: Array<unknown>;
  }): Record<string, unknown> {
    return {
      topic: input.topic,
      targetAgent: input.targetAgent,
      questionsAsked: input.questions.length,
      outcome: "pending",
    };
  }

  // ========== Utilitários ==========

  private async renderTemplate(templateName: string, data: Record<string, unknown>): Promise<string> {
    const templatePath = path.join(this.templatesDir, `${templateName}.md`);

    try {
      let template = this.templateCache.get(templateName);
      if (!template) {
        const templateContent = await fs.readFile(templatePath, "utf-8");
        template = Handlebars.compile(templateContent);
        this.templateCache.set(templateName, template);
      }
      return template(data);
    } catch {
      return this.generateDefaultContent(templateName, data);
    }
  }

  private generateDefaultContent(templateName: string, data: Record<string, unknown>): string {
    return `# ${templateName}

**Project ID:** ${data["projectId"]}
**Timestamp:** ${data["timestamp"]}

---

Conteúdo gerado automaticamente pelo QA Agent.
Template: ${templateName}

\`\`\`json
${JSON.stringify(data, null, 2)}
\`\`\``;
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
 * Factory function para criar instância do QA Agent
 */
export function createQAAgent(): QAAgent {
  return new QAAgent();
}

export { QA_GUARD };

export default QAAgent;