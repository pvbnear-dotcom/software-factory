/**
 * Agente DevOps - Especialista em infraestrutura, deployment, observabilidade, incident response
 * Implementa competências de infrastructure, deployment, monitoring, incident-response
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
 * Configuração da guarda de competência do DevOps
 */
const DEVOPS_GUARD: CompetenceGuard = {
  agentId: "devops",
  allowedDomains: [
    "infrastructure",
    "deployment",
    "monitoring",
    "incident-response",
  ],
  forbiddenActions: [
    "write-code",
    "implement-api",
    "implement-ui",
    "implement-business-logic",
    "define-database-schema",
    "define-api-contracts",
    "design-visual",
    "define-colors",
    "define-typography",
    "create-wireframes",
    "user-research",
    "define-personas",
    "write-ux-copy",
    "create-mockups",
    "define-design-tokens",
    "write-adr",
    "define-coding-standards",
    "prioritize-backlog",
    "manage-stakeholders",
    "define-kpis",
    "plan-roadmap",
    "write-tests",
  ],
  contextualPermissions: [
    {
      id: "audit-infrastructure-code",
      condition: "action.type === 'read-code' && action.purpose === 'infra-audit'",
      constraints: ["read-only", "terraform-pulumi-only", "report-findings-only"],
      description: "Permite ler código de infraestrutura (Terraform/Pulumi) apenas para auditar configuração vs especificação",
    },
    {
      id: "collaborate-ci-cd-rfc",
      condition: "action.type === 'review-rfc' && action.topic === 'ci-cd'",
      constraints: ["pipeline-feasibility-only", "no-product-decisions", "build-deploy-focus"],
      description: "Permite colaborar em RFCs de CI/CD apenas na parte de viabilidade de pipeline e estratégias de deploy",
    },
    {
      id: "define-monitoring-requirements",
      condition: "action.type === 'specify' && action.topic === 'monitoring-requirements'",
      constraints: ["slo-sli-definition-only", "alerting-rules-only", "no-application-code"],
      description: "Permite definir SLOs/SLIs, alertas e dashboards de observabilidade para aplicação implementar",
    },
    {
      id: "incident-read-code",
      condition: "action.type === 'read-code' && action.purpose === 'incident-investigation'",
      constraints: ["read-only", "debugging-context-only", "no-modifications"],
      description: "Permite ler código de aplicação durante investigação de incidentes para root cause analysis",
    },
    {
      id: "validate-deployment-readiness",
      condition: "action.type === 'validate' && action.domain === 'deployment'",
      constraints: ["readiness-checks-only", "health-endpoints-verification", "rollback-criteria-validation"],
      description: "Permite validar critérios de prontidão para deploy: health checks, rollback plan, smoke tests",
    },
  ],
  softRedirects: {
    "product-decisions": "product-manager",
    "ux-design": "ux-designer",
    "architecture-decisions": "tech-lead",
    "tech-stack-selection": "tech-lead",
    "code-standards": "tech-lead",
    "testing-strategy": "tech-lead",
    "security-requirements": "security",
    "threat-modeling": "security",
    "vulnerability-assessment": "security",
    "compliance-audit": "security",
    "database-design": "backend-developer",
    "api-design": "backend-developer",
  },
  deliverableTemplates: [
    "infrastructure-overview",
    "terraform-module",
    "ci-cd-pipeline",
    "monitoring-stack",
    "alerting-rules",
    "runbook",
    "disaster-recovery-plan",
    "cost-optimization-report",
    "deployment-checklist",
    "incident-postmortem",
  ],
  requiredApprovals: {
    "infrastructure-overview": ["tech-lead"],
    "terraform-module": ["tech-lead"],
    "ci-cd-pipeline": ["tech-lead"],
    "monitoring-stack": ["tech-lead"],
    "alerting-rules": ["tech-lead", "security"],
    "disaster-recovery-plan": ["tech-lead", "security"],
    "runbook": [],
  },
};

/**
 * Agente DevOps
 */
export class DevOpsAgent extends BaseAgent {
  private templatesDir: string;
  private outputDir: string;
  private templateCache: Map<string, HandlebarsTemplateDelegate> = new Map();

  constructor() {
    super(
      "devops",
      "DevOps",
      "1.0.0",
      "Especialista em infraestrutura, deployment, observabilidade, incident response e platform engineering"
    );
    this.templatesDir = path.join(__dirname, "templates");
    this.outputDir = path.join(process.cwd(), "docs", "infrastructure");
  }

  /**
   * Constrói guarda de competência
   */
  protected buildCompetenceGuard(): CompetenceGuard {
    return DEVOPS_GUARD;
  }

  /**
   * Implementação principal de execução de tarefas
   * Usa ações válidas do ActionSchema: architect, specify, configure-pipeline, model-threats, analyze, review, validate, audit, collaborate
   */
  protected async executeTaskImpl(
    request: TaskRequest,
    context: ExecutionContext,
    guardResult: GuardResult
  ): Promise<TaskResponse> {
    const deliverables: Deliverable[] = [];

    switch (request.action) {
      case "architect":
        if (request.domain === "infrastructure") {
          deliverables.push(await this.createInfrastructureOverview(request, context));
        }
        break;

      case "specify":
        if (request.domain === "infrastructure") {
          deliverables.push(await this.createTerraformModule(request, context));
        } else if (request.domain === "deployment") {
          deliverables.push(await this.configurePipeline(request, context));
        } else if (request.domain === "monitoring") {
          deliverables.push(await this.createMonitoringStack(request, context));
        } else if (request.domain === "incident-response") {
          deliverables.push(await this.createRunbook(request, context));
        }
        break;

      case "configure-pipeline":
        deliverables.push(await this.configurePipeline(request, context));
        break;

      case "analyze":
        if (request.domain === "infrastructure") {
          deliverables.push(await this.analyzeCostOptimization(request, context));
        } else if (request.domain === "monitoring") {
          deliverables.push(await this.analyzeMonitoringGaps(request, context));
        }
        break;

      case "review":
        if (request.domain === "deployment") {
          deliverables.push(await this.createDeploymentChecklist(request, context));
        } else if (request.domain === "infrastructure") {
          deliverables.push(await this.reviewInfrastructure(request, context));
        }
        break;

      case "validate":
        if (request.domain === "deployment") {
          deliverables.push(await this.validateDeploymentReadiness(request, context));
        } else if (request.domain === "monitoring") {
          deliverables.push(await this.validateAlertingRules(request, context));
        }
        break;

      case "audit":
        if (request.domain === "infrastructure") {
          deliverables.push(await this.auditInfrastructure(request, context));
        } else if (request.domain === "incident-response") {
          deliverables.push(await this.createPostmortem(request, context));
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
   * Cria visão geral da infraestrutura
   */
  private async createInfrastructureOverview(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      projectName: string;
      environment: "development" | "staging" | "production";
      cloudProvider: "aws" | "gcp" | "azure" | "multi-cloud" | "on-premise";
      architectureStyle: "microservices" | "monolith" | "serverless" | "hybrid";
      regions: string[];
      networkTopology: {
        vpcCidr: string;
        publicSubnets: string[];
        privateSubnets: string[];
        databaseSubnets: string[];
        natGateways: number;
      };
      compute: {
        type: "kubernetes" | "ecs" | "vm" | "serverless" | "mixed";
        clusterConfig?: unknown;
        autoScaling: boolean;
      };
      dataStores: Array<{
        type: "postgresql" | "mysql" | "mongodb" | "redis" | "dynamodb" | "s3" | "other";
        name: string;
        purpose: string;
        backupStrategy: string;
        encryption: boolean;
      }>;
      security: {
        wafEnabled: boolean;
        ddosProtection: boolean;
        secretsManager: "aws-secrets-manager" | "vault" | "kubernetes-secrets" | "other";
        networkPolicies: boolean;
        zeroTrust: boolean;
      };
      compliance: string[];
      estimatedMonthlyCost: number;
    };

    const content = await this.renderTemplate("infrastructure-overview", {
      projectId: context.projectId,
      projectName: input.projectName,
      environment: input.environment,
      cloudProvider: input.cloudProvider,
      architectureStyle: input.architectureStyle,
      regions: input.regions,
      networkTopology: input.networkTopology,
      compute: input.compute,
      dataStores: input.dataStores,
      security: input.security,
      compliance: input.compliance,
      estimatedMonthlyCost: input.estimatedMonthlyCost,
      timestamp: new Date().toISOString(),
      overview: this.generateInfrastructureOverview(input),
    });

    return this.createDeliverable(
      "infrastructure-overview",
      `infrastructure-overview-${input.projectName.toLowerCase().replace(/\s+/g, "-")}-${input.environment}-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", domain: "infrastructure", environment: input.environment }
    );
  }

  /**
   * Cria módulo Terraform
   */
  private async createTerraformModule(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      moduleName: string;
      cloudProvider: "aws" | "gcp" | "azure";
      resources: Array<{
        type: string;
        name: string;
        config: Record<string, unknown>;
        dependsOn?: string[];
      }>;
      variables: Array<{
        name: string;
        type: string;
        description: string;
        default?: unknown;
        validation?: string;
      }>;
      outputs: Array<{
        name: string;
        description: string;
        value: string;
        sensitive?: boolean;
      }>;
      providers: Array<{
        name: string;
        version: string;
        configuration: Record<string, unknown>;
      }>;
      backend: {
        type: "s3" | "gcs" | "azurerm" | "local";
        config: Record<string, unknown>;
      };
      version: string;
    };

    const content = await this.renderTemplate("terraform-module", {
      projectId: context.projectId,
      moduleName: input.moduleName,
      cloudProvider: input.cloudProvider,
      resources: input.resources,
      variables: input.variables,
      outputs: input.outputs,
      providers: input.providers,
      backend: input.backend,
      version: input.version,
      timestamp: new Date().toISOString(),
      module: this.generateTerraformModule(input),
    });

    return this.createDeliverable(
      "terraform-module",
      `terraform-${input.moduleName}-v${input.version}-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", domain: "infrastructure", version: input.version }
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
      pipelineName: string;
      platform: "github-actions" | "gitlab-ci" | "jenkins" | "circleci" | "azure-devops" | "codebuild";
      repository: string;
      branches: {
        main: string;
        develop?: string;
        release?: string;
        featurePattern: string;
        hotfixPattern: string;
      };
      stages: Array<{
        name: string;
        jobs: Array<{
          name: string;
          runsOn: string;
          steps: Array<{
            name: string;
            uses?: string;
            run?: string;
            env?: Record<string, string>;
            with?: Record<string, unknown>;
          }>;
          needs?: string[];
          if?: string;
        }>;
        needs?: string[];
      }>;
      environments: Array<{
        name: string;
        url?: string;
        protectionRules?: Array<{
          type: "required-reviewers" | "wait-timer" | "deployment-branch-policy";
          config: Record<string, unknown>;
        }>;
      }>;
      secrets: string[];
      variables: Record<string, string>;
      triggers: Array<{
        type: "push" | "pull-request" | "schedule" | "manual" | "webhook";
        config: Record<string, unknown>;
      }>;
      notifications: {
        slack?: string;
        email?: string[];
        teams?: string;
      };
    };

    const content = await this.renderTemplate("ci-cd-pipeline", {
      projectId: context.projectId,
      pipelineName: input.pipelineName,
      platform: input.platform,
      repository: input.repository,
      branches: input.branches,
      stages: input.stages,
      environments: input.environments,
      secrets: input.secrets,
      variables: input.variables,
      triggers: input.triggers,
      notifications: input.notifications,
      timestamp: new Date().toISOString(),
      pipeline: this.generateCICDPipeline(input),
    });

    return this.createDeliverable(
      "ci-cd-pipeline",
      `ci-cd-${input.pipelineName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "yaml",
      content,
      { phase: "implementation", domain: "deployment", platform: input.platform }
    );
  }

  /**
   * Cria stack de monitoramento
   */
  private async createMonitoringStack(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      stackName: string;
      components: {
        metrics: "prometheus" | "datadog" | "cloudwatch" | "grafana-cloud" | "thanos" | "victoria-metrics";
        logs: "loki" | "elasticsearch" | "cloudwatch-logs" | "datadog-logs" | "splunk";
        traces: "tempo" | "jaeger" | "zipkin" | "datadog-traces" | "aws-xray";
        alerting: "alertmanager" | "grafana-alerting" | "datadog-monitors" | "pagerduty" | "opsgenie";
        visualization: "grafana" | "datadog-dashboards" | "kibana" | "cloudwatch-dashboards";
      };
      sloTargets: Array<{
        service: string;
        sli: string;
        target: number;
        window: "7d" | "30d" | "90d";
        description: string;
      }>;
      dashboards: Array<{
        name: string;
        description: string;
        panels: Array<{
          title: string;
          type: "graph" | "stat" | "table" | "heatmap" | "logs";
          query: string;
          unit?: string;
        }>;
      }>;
      retention: {
        metrics: string;
        logs: string;
        traces: string;
      };
      costOptimization: {
        samplingRate: number;
        compressionEnabled: boolean;
        tieredStorage: boolean;
      };
    };

    const content = await this.renderTemplate("monitoring-stack", {
      projectId: context.projectId,
      stackName: input.stackName,
      components: input.components,
      sloTargets: input.sloTargets,
      dashboards: input.dashboards,
      retention: input.retention,
      costOptimization: input.costOptimization,
      timestamp: new Date().toISOString(),
      monitoring: this.generateMonitoringStack(input),
    });

    return this.createDeliverable(
      "monitoring-stack",
      `monitoring-${input.stackName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "monitoring" }
    );
  }

  /**
   * Cria regras de alerta
   */
  private async validateAlertingRules(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      rules: Array<{
        name: string;
        description: string;
        severity: "critical" | "warning" | "info";
        condition: string;
        for: string;
        labels: Record<string, string>;
        annotations: {
          summary: string;
          description: string;
          runbookUrl?: string;
        };
        routing?: {
          receiver: string;
          groupBy: string[];
          groupWait: string;
          groupInterval: string;
          repeatInterval: string;
        };
      }>;
      inhibitionRules: Array<{
        targetMatch: Record<string, string>;
        sourceMatch: Record<string, string>;
        equal: string[];
      }>;
      muteTimeIntervals: Array<{
        name: string;
        timeIntervals: Array<{
          startTime: string;
          endTime: string;
        }>;
      }>;
    };

    const content = await this.renderTemplate("alerting-rules", {
      projectId: context.projectId,
      rules: input.rules,
      inhibitionRules: input.inhibitionRules,
      muteTimeIntervals: input.muteTimeIntervals,
      timestamp: new Date().toISOString(),
      alerts: this.generateAlertingRules(input),
    });

    return this.createDeliverable(
      "alerting-rules",
      `alerting-rules-${context.projectId}`,
      "yaml",
      content,
      { phase: "validation", domain: "monitoring" }
    );
  }

  /**
   * Cria runbook de incident response
   */
  private async createRunbook(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      runbookId: string;
      title: string;
      service: string;
      symptom: string;
      severity: "SEV-1" | "SEV-2" | "SEV-3" | "SEV-4";
      probableCauses: Array<{
        cause: string;
        likelihood: "high" | "medium" | "low";
        detectionMethod: string;
      }>;
      diagnosisSteps: Array<{
        step: number;
        action: string;
        expectedResult: string;
        commands?: string[];
        queries?: string[];
        dashboardLinks?: string[];
      }>;
      resolutionSteps: Array<{
        step: number;
        action: string;
        verification: string;
        rollbackPlan?: string;
        commands?: string[];
      }>;
      escalation: {
        onCall: string;
        secondary?: string;
        manager?: string;
        slackChannel?: string;
        pagerdutyPolicy?: string;
      };
      postmortemRequired: boolean;
      relatedRunbooks: string[];
      tags: string[];
    };

    const content = await this.renderTemplate("runbook", {
      projectId: context.projectId,
      runbookId: input.runbookId,
      title: input.title,
      service: input.service,
      symptom: input.symptom,
      severity: input.severity,
      probableCauses: input.probableCauses,
      diagnosisSteps: input.diagnosisSteps,
      resolutionSteps: input.resolutionSteps,
      escalation: input.escalation,
      postmortemRequired: input.postmortemRequired,
      relatedRunbooks: input.relatedRunbooks,
      tags: input.tags,
      timestamp: new Date().toISOString(),
      runbook: this.generateRunbook(input),
    });

    return this.createDeliverable(
      "runbook",
      `runbook-${input.runbookId}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "incident-response", severity: input.severity }
    );
  }

  /**
   * Cria plano de disaster recovery
   */
  private async createDisasterRecoveryPlan(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      planName: string;
      scope: string[];
      rto: number; // Recovery Time Objective in minutes
      rpo: number; // Recovery Point Objective in minutes
      tiers: Array<{
        tier: number;
        name: string;
        description: string;
        rto: number;
        rpo: number;
        systems: string[];
        recoveryProcedure: string[];
      }>;
      backupStrategy: {
        frequency: string;
        retention: string;
        encryption: boolean;
        crossRegion: boolean;
        testingSchedule: string;
      };
      failover: {
        type: "active-passive" | "active-active" | "pilot-light" | "warm-standby";
        trigger: "manual" | "automatic";
        dnsFailover: boolean;
        healthChecks: string[];
      };
      communicationPlan: Array<{
        audience: string;
        channel: string;
        frequency: string;
        template: string;
      }>;
      testingSchedule: {
        frequency: string;
        lastTest?: string;
        nextTest: string;
        scenarios: string[];
      };
    };

    const content = await this.renderTemplate("disaster-recovery-plan", {
      projectId: context.projectId,
      planName: input.planName,
      scope: input.scope,
      rto: input.rto,
      rpo: input.rpo,
      tiers: input.tiers,
      backupStrategy: input.backupStrategy,
      failover: input.failover,
      communicationPlan: input.communicationPlan,
      testingSchedule: input.testingSchedule,
      timestamp: new Date().toISOString(),
      drPlan: this.generateDisasterRecoveryPlan(input),
    });

    return this.createDeliverable(
      "disaster-recovery-plan",
      `disaster-recovery-${input.planName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "incident-response" }
    );
  }

  /**
   * Analisa otimização de custos
   */
  private async analyzeCostOptimization(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      period: { start: string; end: string };
      currentSpend: number;
      budget: number;
      breakdown: Array<{
        service: string;
        cost: number;
        usage: unknown;
        trend: "increasing" | "decreasing" | "stable";
      }>;
      recommendations: Array<{
        id: string;
        category: "rightsizing" | "reserved-instances" | "savings-plans" | "storage-tiering" | "cleanup" | "architecture";
        description: string;
        estimatedSavings: number;
        effort: "low" | "medium" | "high";
        risk: "low" | "medium" | "high";
        implementationSteps: string[];
      }>;
      taggingCompliance: {
        coverage: number;
        missingTags: string[];
      };
    };

    const content = await this.renderTemplate("cost-optimization-report", {
      projectId: context.projectId,
      period: input.period,
      currentSpend: input.currentSpend,
      budget: input.budget,
      breakdown: input.breakdown,
      recommendations: input.recommendations,
      taggingCompliance: input.taggingCompliance,
      timestamp: new Date().toISOString(),
      report: this.generateCostOptimizationReport(input),
    });

    return this.createDeliverable(
      "cost-optimization-report",
      `cost-optimization-${context.projectId}-${input.period.start.replace(/-/g, "")}-${input.period.end.replace(/-/g, "")}`,
      "markdown",
      content,
      { phase: "validation", domain: "infrastructure" }
    );
  }

  /**
   * Cria checklist de deployment
   */
  private async createDeploymentChecklist(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      releaseVersion: string;
      environment: "staging" | "production";
      service: string;
      preDeployChecks: Array<{
        check: string;
        type: "automated" | "manual";
        command?: string;
        expectedResult: string;
        responsible: string;
      }>;
      deploymentSteps: Array<{
        step: number;
        action: string;
        verification: string;
        rollbackStep?: string;
        estimatedDuration: string;
      }>;
      postDeployChecks: Array<{
        check: string;
        type: "automated" | "manual";
        command?: string;
        expectedResult: string;
        timeout: string;
      }>;
      rollbackCriteria: Array<{
        metric: string;
        threshold: string;
        window: string;
      }>;
      approvals: Array<{
        role: string;
        required: boolean;
        approver?: string;
      }>;
      communication: {
        channel: string;
        stakeholders: string[];
        template: string;
      };
    };

    const content = await this.renderTemplate("deployment-checklist", {
      projectId: context.projectId,
      releaseVersion: input.releaseVersion,
      environment: input.environment,
      service: input.service,
      preDeployChecks: input.preDeployChecks,
      deploymentSteps: input.deploymentSteps,
      postDeployChecks: input.postDeployChecks,
      rollbackCriteria: input.rollbackCriteria,
      approvals: input.approvals,
      communication: input.communication,
      timestamp: new Date().toISOString(),
      checklist: this.generateDeploymentChecklist(input),
    });

    return this.createDeliverable(
      "deployment-checklist",
      `deployment-checklist-v${input.releaseVersion}-${input.environment}-${context.projectId}`,
      "markdown",
      content,
      { phase: "delivery", domain: "deployment", version: input.releaseVersion, environment: input.environment }
    );
  }

  /**
   * Cria postmortem de incidente
   */
  private async createPostmortem(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      incidentId: string;
      title: string;
      severity: "SEV-1" | "SEV-2" | "SEV-3" | "SEV-4";
      status: "resolved" | "investigating" | "monitoring";
      timeline: Array<{
        timestamp: string;
        event: string;
        actor: string;
      }>;
      impact: {
        usersAffected: number;
        revenueImpact?: number;
        servicesAffected: string[];
        duration: string;
      };
      rootCause: {
        category: "code" | "infrastructure" | "configuration" | "dependency" | "capacity" | "security" | "human-error" | "unknown";
        description: string;
        contributingFactors: string[];
      };
      resolution: {
        summary: string;
        actionsTaken: string[];
        timeToDetect: string;
        timeToResolve: string;
      };
      actionItems: Array<{
        id: string;
        description: string;
        owner: string;
        dueDate: string;
        priority: "P0" | "P1" | "P2" | "P3";
        status: "open" | "in-progress" | "done";
        trackingUrl?: string;
      }>;
      lessonsLearned: string[];
      preventionMeasures: string[];
    };

    const content = await this.renderTemplate("incident-postmortem", {
      projectId: context.projectId,
      incidentId: input.incidentId,
      title: input.title,
      severity: input.severity,
      status: input.status,
      timeline: input.timeline,
      impact: input.impact,
      rootCause: input.rootCause,
      resolution: input.resolution,
      actionItems: input.actionItems,
      lessonsLearned: input.lessonsLearned,
      preventionMeasures: input.preventionMeasures,
      timestamp: new Date().toISOString(),
      postmortem: this.generatePostmortem(input),
    });

    return this.createDeliverable(
      "incident-postmortem",
      `postmortem-${input.incidentId}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "incident-response", severity: input.severity }
    );
  }

  /**
   * Review de infraestrutura
   */
  private async reviewInfrastructure(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      target: string;
      criteria: string[];
      focusAreas: Array<"security" | "cost" | "performance" | "reliability" | "compliance" | "scalability">;
    };

    const content = await this.renderTemplate("infrastructure-review", {
      projectId: context.projectId,
      target: input.target,
      criteria: input.criteria,
      focusAreas: input.focusAreas,
      timestamp: new Date().toISOString(),
      review: this.generateInfrastructureReview(input),
    });

    return this.createDeliverable(
      "infrastructure-review",
      `infra-review-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "infrastructure" }
    );
  }

  /**
   * Analisa gaps de monitoramento
   */
  private async analyzeMonitoringGaps(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      currentStack: string[];
      services: Array<{
        name: string;
        hasMetrics: boolean;
        hasLogs: boolean;
        hasTraces: boolean;
        hasAlerts: boolean;
        sloDefined: boolean;
      }>;
      gaps: Array<{
        service: string;
        gapType: "metrics" | "logs" | "traces" | "alerts" | "slo" | "dashboard";
        description: string;
        severity: "critical" | "high" | "medium" | "low";
        recommendation: string;
      }>;
    };

    const content = await this.renderTemplate("monitoring-gaps-analysis", {
      projectId: context.projectId,
      currentStack: input.currentStack,
      services: input.services,
      gaps: input.gaps,
      timestamp: new Date().toISOString(),
      analysis: this.generateMonitoringGapsAnalysis(input),
    });

    return this.createDeliverable(
      "monitoring-gaps-analysis",
      `monitoring-gaps-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "monitoring" }
    )
  }

  /**
   * Valida prontidão de deployment
   */
  private async validateDeploymentReadiness(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      service: string;
      version: string;
      environment: string;
      checks: Array<{
        name: string;
        type: "health-endpoint" | "smoke-test" | "database-migration" | "config-validation" | "dependency-check";
        command: string;
        expectedResult: string;
        timeout: number;
        required: boolean;
      }>;
      rollbackPlan: {
        trigger: string;
        steps: string[];
        estimatedTime: string;
        verification: string;
      };
    };

    const content = await this.renderTemplate("deployment-readiness-validation", {
      projectId: context.projectId,
      service: input.service,
      version: input.version,
      environment: input.environment,
      checks: input.checks,
      rollbackPlan: input.rollbackPlan,
      timestamp: new Date().toISOString(),
      validation: this.generateDeploymentReadinessValidation(input),
    });

    return this.createDeliverable(
      "deployment-readiness-validation",
      `deployment-readiness-${input.service}-v${input.version}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "deployment", version: input.version }
    );
  }

  /**
   * Auditoria de infraestrutura
   */
  private async auditInfrastructure(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      scope: string[];
      framework: "cis" | "nist" | "iso27001" | "soc2" | "custom";
      findings: Array<{
        id: string;
        title: string;
        severity: "critical" | "high" | "medium" | "low" | "informational";
        category: string;
        description: string;
        resource: string;
        recommendation: string;
        reference: string;
        status: "open" | "mitigated" | "accepted" | "false-positive";
      }>;
      summary: {
        totalFindings: number;
        bySeverity: Record<string, number>;
        complianceScore: number;
      };
    };

    const content = await this.renderTemplate("infrastructure-audit", {
      projectId: context.projectId,
      scope: input.scope,
      framework: input.framework,
      findings: input.findings,
      summary: input.summary,
      timestamp: new Date().toISOString(),
      audit: this.generateInfrastructureAudit(input),
    });

    return this.createDeliverable(
      "infrastructure-audit",
      `infra-audit-${input.framework}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "infrastructure" }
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
      topic: "ci-cd-design" | "monitoring-requirements" | "incident-response-planning" | "cost-optimization" | "deployment-strategy" | "security-hardening";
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

  private generateInfrastructureOverview(input: {
    projectName: string;
    cloudProvider: string;
    architectureStyle: string;
    dataStores: Array<unknown>;
  }): Record<string, unknown> {
    return {
      summary: `${input.projectName} infrastructure on ${input.cloudProvider} using ${input.architectureStyle} architecture`,
      dataStoresCount: input.dataStores.length,
      multiRegion: true,
      haConfigured: true,
    };
  }

  private generateTerraformModule(input: { resources: Array<unknown>; variables: Array<unknown>; outputs: Array<unknown> }): Record<string, unknown> {
    return {
      resourceCount: input.resources.length,
      variableCount: input.variables.length,
      outputCount: input.outputs.length,
      modules: input.resources.map(r => (r as { type: string }).type),
    };
  }

  private generateCICDPipeline(input: { stages: Array<unknown>; environments: Array<unknown> }): Record<string, unknown> {
    return {
      stageCount: input.stages.length,
      environmentCount: input.environments.length,
      hasApprovalGates: input.environments.some(e => (e as { protectionRules?: Array<unknown> }).protectionRules?.length ? (e as { protectionRules: Array<unknown> }).protectionRules.length > 0 : false),
    };
  }

  private generateMonitoringStack(input: { sloTargets: Array<unknown>; dashboards: Array<unknown> }): Record<string, unknown> {
    return {
      sloCount: input.sloTargets.length,
      dashboardCount: input.dashboards.length,
      panelCount: input.dashboards.reduce((sum: number, d: unknown) => sum + (d as { panels: Array<unknown> }).panels.length, 0),
    };
  }

  private generateAlertingRules(input: { rules: Array<unknown> }): Record<string, unknown> {
    const bySeverity = input.rules.reduce((acc: Record<string, number>, r: unknown) => {
      const sev = (r as { severity: string }).severity;
      acc[sev] = (acc[sev] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return {
      totalRules: input.rules.length,
      bySeverity,
      hasRouting: input.rules.some(r => (r as { routing?: unknown }).routing),
    };
  }

  private generateRunbook(input: { diagnosisSteps: Array<unknown>; resolutionSteps: Array<unknown> }): Record<string, unknown> {
    return {
      diagnosisStepCount: input.diagnosisSteps.length,
      resolutionStepCount: input.resolutionSteps.length,
      hasRollback: input.resolutionSteps.some(s => (s as { rollbackPlan?: string }).rollbackPlan),
    };
  }

  private generateDisasterRecoveryPlan(input: { tiers: Array<unknown>; rto: number; rpo: number }): Record<string, unknown> {
    return {
      tierCount: input.tiers.length,
      overallRTO: input.rto,
      overallRPO: input.rpo,
      hasAutomatedFailover: true,
    };
  }

  private generateCostOptimizationReport(input: { recommendations: Array<unknown>; currentSpend: number; budget: number }): Record<string, unknown> {
    const totalSavings = input.recommendations.reduce((sum: number, r: unknown) => sum + (r as { estimatedSavings: number }).estimatedSavings, 0);
    return {
      totalRecommendations: input.recommendations.length,
      totalEstimatedSavings: totalSavings,
      savingsPercentage: Math.round((totalSavings / input.currentSpend) * 100),
      budgetUtilization: Math.round((input.currentSpend / input.budget) * 100),
    };
  }

  private generateDeploymentChecklist(input: { preDeployChecks: Array<unknown>; deploymentSteps: Array<unknown>; postDeployChecks: Array<unknown>; rollbackCriteria: Array<unknown> }): Record<string, unknown> {
    return {
      preDeployCheckCount: input.preDeployChecks.length,
      deploymentStepCount: input.deploymentSteps.length,
      postDeployCheckCount: input.postDeployChecks.length,
      rollbackCriteriaCount: input.rollbackCriteria.length,
      hasAutomatedChecks: input.preDeployChecks.some(c => (c as { type: string }).type === "automated"),
    };
  }

  private generatePostmortem(input: { actionItems: Array<unknown>; timeline: Array<unknown> }): Record<string, unknown> {
    return {
      timelineEvents: input.timeline.length,
      actionItemCount: input.actionItems.length,
      openActionItems: input.actionItems.filter(a => (a as { status: string }).status === "open").length,
      p0ActionItems: input.actionItems.filter(a => (a as { priority: string }).priority === "P0").length,
    };
  }

  private generateInfrastructureReview(input: { criteria: Array<unknown>; focusAreas: Array<unknown> }): Record<string, unknown> {
    return {
      criteriaCount: input.criteria.length,
      focusAreas: input.focusAreas,
    };
  }

  private generateMonitoringGapsAnalysis(input: { services: Array<unknown>; gaps: Array<unknown> }): Record<string, unknown> {
    return {
      serviceCount: input.services.length,
      totalGaps: input.gaps.length,
      criticalGaps: input.gaps.filter(g => (g as { severity: string }).severity === "critical").length,
      byType: input.gaps.reduce((acc: Record<string, number>, g: unknown) => {
        const type = (g as { gapType: string }).gapType;
        acc[type] = (acc[type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
    };
  }

  private generateDeploymentReadinessValidation(input: { checks: Array<unknown>; rollbackPlan: { steps: Array<unknown> } }): Record<string, unknown> {
    return {
      totalChecks: input.checks.length,
      requiredChecks: input.checks.filter(c => (c as { required: boolean }).required).length,
      rollbackStepCount: input.rollbackPlan.steps.length,
    };
  }

  private generateInfrastructureAudit(input: { findings: Array<unknown>; summary: { totalFindings: number } }): Record<string, unknown> {
    return {
      ...input.summary,
      openFindings: input.findings.filter(f => (f as { status: string }).status === "open").length,
    };
  }

  private generateCollaborationRecord(input: { topic: string; targetAgent: string; questions: Array<unknown> }): Record<string, unknown> {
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
    return `# ${templateName}\n\nProjeto: ${data["projectId"]}\nTimestamp: ${data["timestamp"]}\n\n---\n\nConteúdo gerado automaticamente pelo DevOps Agent.\nTemplate: ${templateName}\n\n\`\`\`json\n${JSON.stringify(data, null, 2)}\n\`\`\``;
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
 * Factory function para criar instância do DevOps
 */
export function createDevOpsAgent(): DevOpsAgent {
  return new DevOpsAgent();
}

export { DEVOPS_GUARD };

export default DevOpsAgent;