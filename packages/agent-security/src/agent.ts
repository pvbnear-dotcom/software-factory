/**
 * Agente Security - Especialista em segurança de aplicações, modelagem de ameaças,
 * avaliação de vulnerabilidades, compliance e hardening de infraestrutura
 * Implementa competências de threat-modeling, vulnerability-assessment, compliance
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
 * Configuração da guarda de competência do Security
 */
const SECURITY_GUARD: CompetenceGuard = {
  agentId: "security",
  allowedDomains: ["threat-modeling", "vulnerability-assessment", "compliance"],
  forbiddenActions: [
    "write-code",
    "implement-api",
    "implement-ui",
    "implement-business-logic",
    "configure-infrastructure",
    "manage-infrastructure",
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
    "prioritize-backlog",
    "manage-stakeholders",
    "define-kpis",
    "plan-roadmap",
    "write-adr",
    "define-coding-standards",
    "define-stack",
    "define-testing-strategy",
    "configure-pipeline",
    "write-tests",
  ],
  contextualPermissions: [
    {
      id: "audit-security-code",
      condition: "action.type === 'read-code' && action.purpose === 'security-audit'",
      constraints: ["read-only", "security-review-only", "no-modifications", "report-findings-only"],
      description: "Permite ler código de aplicação apenas para auditoria de segurança (revisão de controles, SAST manual, detecção de vulnerabilidades)",
    },
    {
      id: "validate-compliance-requirements",
      condition: "action.type === 'validate' && action.domain === 'compliance'",
      constraints: ["compliance-mapping-only", "no-implementation-details", "functional-security-only"],
      description: "Permite validar e mapear requisitos de compliance (LGPD, GDPR, ISO 27001, SOC2, PCI-DSS)",
    },
    {
      id: "collaborate-threat-modeling-rfc",
      condition: "action.type === 'review-rfc' && action.topic === 'threat-modeling'",
      constraints: ["threat-modeling-only", "no-architectural-decisions", "review-only"],
      description: "Permite colaborar em RFCs de modelagem de ameaças, revisando ameaças e controles propostos",
    },
    {
      id: "review-security-scan",
      condition: "action.type === 'security-scan' && action.domain === 'vulnerability-assessment'",
      constraints: ["scan-results-only", "remediation-guidance-only", "no-code-changes"],
      description: "Permite revisar resultados de scans de segurança (SAST, DAST, SCA, container) e orientar remediação",
    },
  ],
  softRedirects: {
    "architecture-decisions": "tech-lead",
    "tech-stack-selection": "tech-lead",
    "code-standards": "tech-lead",
    "testing-strategy": "tech-lead",
    "ci-cd-configuration": "devops",
    "deployment-strategy": "devops",
    "infrastructure-provisioning": "devops",
    "product-decisions": "product-manager",
    "backlog-prioritization": "product-manager",
    "ux-design": "ux-designer",
    "user-research": "ux-designer",
    "test-planning": "qa",
    "test-automation": "qa",
    "quality-gates": "qa",
    "backend-implementation": "backend-developer",
    "frontend-implementation": "frontend-developer",
  },
  deliverableTemplates: [
    "threat-model",
    "vulnerability-assessment-report",
    "security-audit-report",
    "compliance-report",
    "security-hardening-checklist",
    "security-test-plan",
    "secrets-management-plan",
    "penetration-test-plan",
  ],
  requiredApprovals: {
    "threat-model": ["tech-lead"],
    "vulnerability-assessment-report": ["tech-lead", "devops"],
    "compliance-report": ["product-manager", "tech-lead"],
    "security-hardening-checklist": ["devops"],
    "security-test-plan": ["qa", "tech-lead"],
    "penetration-test-plan": ["tech-lead"],
  },
};

/**
 * Agente Security
 */
export class SecurityAgent extends BaseAgent {
  private templatesDir: string;
  private outputDir: string;
  private templateCache: Map<string, HandlebarsTemplateDelegate> = new Map();

  constructor() {
    super(
      "security",
      "Security",
      "1.0.0",
      "Especialista em segurança de aplicações, modelagem de ameaças, avaliação de vulnerabilidades, compliance e hardening de infraestrutura"
    );
    this.templatesDir = path.join(__dirname, "templates");
    this.outputDir = path.join(process.cwd(), "docs", "security");
  }

  /**
   * Constrói guarda de competência
   */
  protected buildCompetenceGuard(): CompetenceGuard {
    return SECURITY_GUARD;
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
        if (request.domain === "threat-modeling") {
          deliverables.push(await this.createThreatModel(request, context));
        }
        break;

      case "analyze":
        if (request.domain === "vulnerability-assessment") {
          deliverables.push(await this.createVulnerabilityAssessment(request, context));
        } else if (request.domain === "compliance") {
          deliverables.push(await this.createComplianceReport(request, context));
        }
        break;

      case "validate":
        if (request.domain === "compliance") {
          deliverables.push(await this.createComplianceReport(request, context));
        }
        break;

      case "specify":
        if (request.domain === "vulnerability-assessment") {
          deliverables.push(await this.createSecurityTestPlan(request, context));
        } else if (request.domain === "compliance") {
          deliverables.push(await this.createSecretsManagementPlan(request, context));
        }
        break;

      case "audit":
        deliverables.push(await this.createSecurityAudit(request, context));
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
   * Cria modelo de ameaças (Threat Model) - STRIDE / PASTA
   */
  private async createThreatModel(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      modelName: string;
      systemOverview: {
        name: string;
        description: string;
        architecture: "monolith" | "microservices" | "serverless" | "layered" | "event-driven";
        components: Array<{
          name: string;
          type: "api" | "web-app" | "database" | "cache" | "message-queue" | "external-service" | "file-storage";
          trustBoundary: boolean;
          dataClassification: "public" | "internal" | "confidential" | "restricted";
        }>;
        dataFlows: Array<{
          id: string;
          source: string;
          destination: string;
          protocol: string;
          data: string[];
          authentication: string;
          encryption: "none" | "tls" | "mTLS" | "application-level";
        }>;
      };
      methodology: "stride" | "pasta" | "attack-tree" | "hybrid";
      assets: Array<{
        id: string;
        name: string;
        type: "data" | "service" | "infrastructure" | "identity";
        value: "low" | "medium" | "high" | "critical";
      }>;
      threatActors: Array<{
        id: string;
        name: string;
        motivation: string;
        capability: "low" | "medium" | "high";
        accessLevel: "external" | "authenticated" | "privileged" | "insider";
      }>;
      mitigations: Array<{
        threatId: string;
        control: string;
        type: "preventive" | "detective" | "corrective";
        status: "proposed" | "implemented" | "verified";
        owner: string;
      }>;
      standards: Array<"owasp-top10" | "owasp-asvs" | "sans-top25" | "nist" | "iso27001" | "nist-800-53">;
    };

    const content = await this.renderTemplate("threat-model", {
      projectId: context.projectId,
      modelName: input.modelName,
      systemOverview: input.systemOverview,
      methodology: input.methodology,
      assets: input.assets,
      threatActors: input.threatActors,
      mitigations: input.mitigations,
      standards: input.standards,
      timestamp: new Date().toISOString(),
      model: this.generateThreatModel(input),
    });

    return this.createDeliverable(
      "threat-model",
      `threat-model-${input.modelName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", domain: "threat-modeling" }
    );
  }

  /**
   * Cria relatório de avaliação de vulnerabilidades (SAST, DAST, SCA, container)
   */
  private async createVulnerabilityAssessment(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      assessmentName: string;
      scope: Array<"sast" | "dast" | "sca" | "container" | "secrets" | "api" | "infrastructure">;
      tools: {
        sast: string[];
        dast: string[];
        sca: string[];
        container: string[];
        secrets: string[];
      };
      standards: Array<"owasp-top10" | "owasp-asvs" | "sans-top25" | "cis" | "nist" | "iso27001" | "pci-dss">;
      findings: Array<{
        id: string;
        title: string;
        severity: "critical" | "high" | "medium" | "low" | "info";
        cvssScore: number;
        type: "sast" | "dast" | "sca" | "container" | "secrets" | "misconfiguration" | "logic";
        location: string;
        description: string;
        remediation: string;
        references: string[];
        falsePositive: boolean;
      }>;
      summary: {
        totalFindings: number;
        bySeverity: Record<string, number>;
        byType: Record<string, number>;
        criticalFindings: number;
        highFindings: number;
      };
      riskAcceptance: Array<{
        findingId: string;
        reason: string;
        approvedBy: string;
        expiry: string;
      }>;
    };

    const content = await this.renderTemplate("vulnerability-assessment-report", {
      projectId: context.projectId,
      assessmentName: input.assessmentName,
      scope: input.scope,
      tools: input.tools,
      standards: input.standards,
      findings: input.findings,
      summary: input.summary,
      riskAcceptance: input.riskAcceptance,
      timestamp: new Date().toISOString(),
      assessment: this.generateVulnerabilityAssessment(input),
    });

    return this.createDeliverable(
      "vulnerability-assessment-report",
      `vulnerability-assessment-${input.assessmentName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "vulnerability-assessment" }
    );
  }

  /**
   * Cria relatório de compliance (LGPD, GDPR, ISO 27001, SOC2, PCI-DSS)
   */
  private async createComplianceReport(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      reportName: string;
      frameworks: Array<"lgpd" | "gdpr" | "iso27001" | "soc2" | "pci-dss" | "hipaa" | "nist-csf">;
      scope: {
        systems: string[];
        dataTypes: Array<"personal" | "sensitive" | "health" | "payment" | "authentication">;
        jurisdictions: string[];
      };
      controls: Array<{
        framework: string;
        controlId: string;
        controlName: string;
        description: string;
        status: "implemented" | "partial" | "not-implemented" | "not-applicable";
        evidence: string[];
        gap: string;
        remediation: string;
        owner: string;
        targetDate: string;
      }>;
      gapAnalysis: {
        totalControls: number;
        implemented: number;
        partial: number;
        notImplemented: number;
        compliancePercentage: number;
      };
      recommendations: Array<{
        area: string;
        action: string;
        priority: "critical" | "high" | "medium" | "low";
        effort: "low" | "medium" | "high";
      }>;
    };

    const content = await this.renderTemplate("compliance-report", {
      projectId: context.projectId,
      reportName: input.reportName,
      frameworks: input.frameworks,
      scope: input.scope,
      controls: input.controls,
      gapAnalysis: input.gapAnalysis,
      recommendations: input.recommendations,
      timestamp: new Date().toISOString(),
      report: this.generateComplianceReport(input),
    });

    return this.createDeliverable(
      "compliance-report",
      `compliance-report-${input.reportName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "compliance" }
    );
  }

  /**
   * Cria relatório de auditoria de segurança
   */
  private async createSecurityAudit(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      auditName: string;
      scope: string[];
      auditor: string;
      auditType: "code-review" | "architecture-review" | "configuration-review" | "penetration-test" | "configuration-baseline";
      findings: Array<{
        id: string;
        file?: string;
        line?: number;
        severity: "critical" | "high" | "medium" | "low" | "info";
        category: "authentication" | "authorization" | "data-protection" | "input-validation" | "cryptography" | "session-management" | "logging" | "error-handling" | "configuration" | "dependency";
        description: string;
        recommendation: string;
        reference: string;
      }>;
      metrics: {
        totalFilesAudited: number;
        totalFindings: number;
        bySeverity: Record<string, number>;
        byCategory: Record<string, number>;
      };
    };

    const content = await this.renderTemplate("security-audit-report", {
      projectId: context.projectId,
      auditName: input.auditName,
      scope: input.scope,
      auditor: input.auditor,
      auditType: input.auditType,
      findings: input.findings,
      metrics: input.metrics,
      timestamp: new Date().toISOString(),
      audit: this.generateSecurityAudit(input),
    });

    return this.createDeliverable(
      "security-audit-report",
      `security-audit-${input.auditName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "compliance" }
    );
  }

  /**
   * Cria checklist de hardening de segurança
   */
  private async createSecurityHardeningChecklist(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      checklistName: string;
      target: "application" | "container" | "kubernetes" | "cloud" | "network" | "database";
      items: Array<{
        id: string;
        category: string;
        title: string;
        description: string;
        rationale: string;
        implemented: boolean;
        evidence: string[];
        automated: boolean;
      }>;
      benchmarks: Array<"cis" | "nist" | "nist-800-53" | "iso27001" | "owasp-asvs">;
      verification: {
        method: "manual" | "automated" | "hybrid";
        tooling: string[];
        frequency: "continuous" | "weekly" | "monthly" | "quarterly";
      };
    };

    const content = await this.renderTemplate("security-hardening-checklist", {
      projectId: context.projectId,
      checklistName: input.checklistName,
      target: input.target,
      items: input.items,
      benchmarks: input.benchmarks,
      verification: input.verification,
      timestamp: new Date().toISOString(),
      checklist: this.generateHardeningChecklist(input),
    });

    return this.createDeliverable(
      "security-hardening-checklist",
      `security-hardening-${input.checklistName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "compliance" }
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
        critical: number;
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
      { phase: "validation", domain: "vulnerability-assessment" }
    );
  }

  /**
   * Cria plano de gerenciamento de segredos (secrets management)
   */
  private async createSecretsManagementPlan(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      planName: string;
      scope: Array<"application" | "ci-cd" | "infrastructure" | "database" | "third-party">;
      secretStore: "aws-secrets-manager" | "azure-key-vault" | "gcp-secret-manager" | "hashicorp-vault" | "kubernetes-secrets" | "gitlab-ci-variables" | "github-secrets";
      rotationPolicy: {
        enabled: boolean;
        frequency: "30-days" | "60-days" | "90-days" | "180-days" | "on-demand";
        automated: boolean;
      };
      accessControl: {
        leastPrivilege: boolean;
        mfaRequired: boolean;
        breakGlass: boolean;
        auditLogging: boolean;
      };
      encryption: {
        atRest: string;
        inTransit: string;
        keyManagement: string;
      };
      lifecycle: {
        creation: string;
        distribution: string;
        rotation: string;
        revocation: string;
        destruction: string;
      };
    };

    const content = await this.renderTemplate("secrets-management-plan", {
      projectId: context.projectId,
      planName: input.planName,
      scope: input.scope,
      secretStore: input.secretStore,
      rotationPolicy: input.rotationPolicy,
      accessControl: input.accessControl,
      encryption: input.encryption,
      lifecycle: input.lifecycle,
      timestamp: new Date().toISOString(),
      plan: this.generateSecretsManagementPlan(input),
    });

    return this.createDeliverable(
      "secrets-management-plan",
      `secrets-management-${input.planName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "compliance" }
    );
  }

  /**
   * Cria plano de teste de penetração
   */
  private async createPenetrationTestPlan(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      planName: string;
      scope: string[];
      rulesOfEngagement: {
        testingWindows: string[];
        excludedSystems: string[];
        safeToTest: boolean;
        destructiveTesting: boolean;
        socialEngineering: boolean;
      };
      phases: Array<{
        name: string;
        description: string;
        techniques: string[];
        deliverables: string[];
      }>;
      standards: Array<"owasp-top10" | "owasp-asvs" | "nist" | "ptes" | "ossf">;
      reporting: {
        executiveSummary: boolean;
        technicalFindings: boolean;
        remediationGuidance: boolean;
        retesting: boolean;
      };
    };

    const content = await this.renderTemplate("penetration-test-plan", {
      projectId: context.projectId,
      planName: input.planName,
      scope: input.scope,
      rulesOfEngagement: input.rulesOfEngagement,
      phases: input.phases,
      standards: input.standards,
      reporting: input.reporting,
      timestamp: new Date().toISOString(),
      plan: this.generatePenetrationTestPlan(input),
    });

    return this.createDeliverable(
      "penetration-test-plan",
      `penetration-test-plan-${input.planName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "vulnerability-assessment" }
    );
  }

  // ========== Colaboração ==========

  /**
   * Colaboração cross-funcional
   */
  private async collaborate(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      topic: "threat-modeling" | "vulnerability-assessment" | "compliance" | "security-hardening" | "secrets-management" | "incident-response";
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

  private generateThreatModel(input: {
    modelName: string;
    methodology: string;
    assets: Array<{ value: string }>;
    threatActors: Array<{ capability: string }>;
    mitigations: Array<{ status: string }>;
  }): Record<string, unknown> {
    return {
      modelName: input.modelName,
      methodology: input.methodology,
      assetCount: input.assets.length,
      threatActorCount: input.threatActors.length,
      mitigationCount: input.mitigations.length,
      implementedMitigations: input.mitigations.filter((m) => m.status === "implemented").length,
    };
  }

  private generateVulnerabilityAssessment(input: {
    assessmentName: string;
    scope: string[];
    findings: Array<{ severity: string; falsePositive: boolean }>;
    summary: { totalFindings: number; criticalFindings: number; highFindings: number };
  }): Record<string, unknown> {
    const realFindings = input.findings.filter((f) => !f.falsePositive);
    return {
      assessmentName: input.assessmentName,
      scopeCount: input.scope.length,
      totalFindings: input.summary.totalFindings,
      realFindings: realFindings.length,
      criticalFindings: input.summary.criticalFindings,
      highFindings: input.summary.highFindings,
      riskLevel: input.summary.criticalFindings > 0 ? "critical" : input.summary.highFindings > 0 ? "high" : "medium",
    };
  }

  private generateComplianceReport(input: {
    reportName: string;
    frameworks: string[];
    gapAnalysis: { compliancePercentage: number; totalControls: number };
  }): Record<string, unknown> {
    return {
      reportName: input.reportName,
      frameworks: input.frameworks,
      compliancePercentage: input.gapAnalysis.compliancePercentage,
      totalControls: input.gapAnalysis.totalControls,
      status: input.gapAnalysis.compliancePercentage >= 90 ? "compliant" : "partial",
    };
  }

  private generateSecurityAudit(input: {
    auditName: string;
    auditType: string;
    findings: Array<{ severity: string }>;
    metrics: { totalFindings: number };
  }): Record<string, unknown> {
    const critical = input.findings.filter((f) => f.severity === "critical").length;
    const high = input.findings.filter((f) => f.severity === "high").length;
    return {
      auditName: input.auditName,
      auditType: input.auditType,
      totalFindings: input.metrics.totalFindings,
      criticalFindings: critical,
      highFindings: high,
      overallRisk: critical > 0 ? "critical" : high > 0 ? "high" : "acceptable",
    };
  }

  private generateHardeningChecklist(input: {
    checklistName: string;
    target: string;
    items: Array<{ implemented: boolean }>;
    benchmarks: string[];
  }): Record<string, unknown> {
    const implemented = input.items.filter((i) => i.implemented).length;
    return {
      checklistName: input.checklistName,
      target: input.target,
      totalItems: input.items.length,
      implementedItems: implemented,
      completionPercentage: Math.round((implemented / input.items.length) * 100) || 0,
      benchmarks: input.benchmarks,
    };
  }

  private generateSecurityTestPlan(input: {
    planName: string;
    scope: string[];
    standards: string[];
    thresholds: { critical: number; high: number; medium: number; low: number };
  }): Record<string, unknown> {
    return {
      planName: input.planName,
      scopeCount: input.scope.length,
      standardCount: input.standards.length,
      thresholds: input.thresholds,
      blockingThresholds: ["critical", "high"],
    };
  }

  private generateSecretsManagementPlan(input: {
    planName: string;
    scope: string[];
    secretStore: string;
    rotationPolicy: { enabled: boolean; automated: boolean };
  }): Record<string, unknown> {
    return {
      planName: input.planName,
      scopeCount: input.scope.length,
      secretStore: input.secretStore,
      rotationEnabled: input.rotationPolicy.enabled,
      rotationAutomated: input.rotationPolicy.automated,
    };
  }

  private generatePenetrationTestPlan(input: {
    planName: string;
    scope: string[];
    phases: Array<{ name: string }>;
    standards: string[];
  }): Record<string, unknown> {
    return {
      planName: input.planName,
      scopeCount: input.scope.length,
      phaseCount: input.phases.length,
      standards: input.standards,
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

Conteúdo gerado automaticamente pelo Security Agent.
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
 * Factory function para criar instância do Security Agent
 */
export function createSecurityAgent(): SecurityAgent {
  return new SecurityAgent();
}

export { SECURITY_GUARD };

export default SecurityAgent;
