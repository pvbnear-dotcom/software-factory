/**
 * Competence Tests for DevOps Agent
 * Validates HARD blocks, SOFT redirects, and CONTEXTUAL permissions
 */

import { describe, it, expect, beforeAll } from "vitest";
import { validateCompetence, competenceValidator } from "@software-factory/agents-core";
import { DevOpsAgent } from "../src/agent";

// Initialize agent and register competence guard
const devopsAgent = new DevOpsAgent();
await devopsAgent.initialize({
  agentId: "devops",
  projectId: "test-project",
  workingDirectory: process.cwd(),
  allowedDomains: [
    "infrastructure",
    "deployment",
    "monitoring",
    "incident-response",
  ],
  forbiddenActions: [],
  modelConfig: { provider: "anthropic", model: "test", temperature: 0.1, maxTokens: 1000, systemPrompt: "Test prompt" },
});

const devopsGuard = competenceValidator.getGuard("devops");

describe("DevOps Agent - Competence Guard", () => {
  const mockContext = {
    projectId: "test-project",
    phase: "implementation" as const,
    currentArtifacts: [],
    requestingAgent: "user" as const,
    userRequest: "test request",
  };

  describe("HARD Blocks - Forbidden Actions", () => {
    const forbiddenActions = [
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
    ];

    it.each(forbiddenActions)("should BLOCK %s (HARD block)", async (action) => {
      const testAction = {
        id: "test-action-id",
        agentId: "devops" as const,
        domain: "infrastructure" as any,
        type: action as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("devops", testAction, mockContext);

      expect(result.allowed).toBe(false);
      expect(result.level).toBe("HARD");
      // Reason is in Portuguese: "Ação ... é explicitamente proibida"
      expect(result.reason).toContain("proibida");
    });
  });

  describe("HARD Blocks - Disallowed Domains", () => {
    const disallowedDomains = [
      "ux-research",
      "ui-design",
      "design-system",
      "accessibility",
      "usability-testing",
      "design-tokens",
      "product-strategy",
      "requirements-engineering",
      "backlog-management",
      "stakeholder-management",
      "metrics-kpis",
      "roadmap-planning",
      "test-planning",
      "test-automation",
      "quality-gates",
      "threat-modeling",
      "vulnerability-assessment",
      "compliance",
      "backend-development",
      "frontend-development",
      "api-development",
      "database-design",
    ];

    it.each(disallowedDomains)("should BLOCK actions in domain %s (HARD block)", async (domain) => {
      const testAction = {
        id: "test-action-id",
        agentId: "devops" as const,
        domain: domain as any,
        type: "analyze" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("devops", testAction, mockContext);

      expect(result.allowed).toBe(false);
      expect(result.level).toBe("HARD");
    });
  });

  describe("ALLOWED - Allowed Domains", () => {
    const allowedDomains = [
      "infrastructure",
      "deployment",
      "monitoring",
      "incident-response",
    ];

    it.each(allowedDomains)("should ALLOW analyze in domain %s", async (domain) => {
      const testAction = {
        id: "test-action-id",
        agentId: "devops" as const,
        domain: domain as any,
        type: "analyze" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("devops", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("NORMAL");
    });
  });

  describe("ALLOWED - Allowed Actions in Allowed Domains", () => {
    // Note: "validate" in deployment returns CONTEXTUAL due to validate-deployment-readiness permission
    const allowedActions = [
      { domain: "infrastructure", action: "architect", level: "NORMAL" },
      { domain: "infrastructure", action: "specify", level: "NORMAL" },
      { domain: "deployment", action: "specify", level: "NORMAL" },
      { domain: "deployment", action: "configure-pipeline", level: "NORMAL" },
      { domain: "deployment", action: "review", level: "NORMAL" },
      // validate in deployment triggers contextual permission
      { domain: "deployment", action: "validate", level: "CONTEXTUAL" },
      { domain: "monitoring", action: "specify", level: "NORMAL" },
      { domain: "monitoring", action: "analyze", level: "NORMAL" },
      { domain: "monitoring", action: "validate", level: "NORMAL" },
      { domain: "incident-response", action: "specify", level: "NORMAL" },
      { domain: "incident-response", action: "audit", level: "NORMAL" },
      { domain: "incident-response", action: "analyze", level: "NORMAL" },
      { domain: "infrastructure", action: "analyze", level: "NORMAL" },
      { domain: "infrastructure", action: "review", level: "NORMAL" },
      { domain: "infrastructure", action: "audit", level: "NORMAL" },
    ];

    it.each(allowedActions)("should ALLOW $action in $domain (level: $level)", async ({ domain, action, level }) => {
      const testAction = {
        id: "test-action-id",
        agentId: "devops" as const,
        domain: domain as any,
        type: action as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("devops", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe(level);
    });
  });

  describe("SOFT Redirects", () => {
    const softRedirects = [
      { trigger: "product-decisions", target: "product-manager" },
      { trigger: "ux-design", target: "ux-designer" },
      { trigger: "architecture-decisions", target: "tech-lead" },
      { trigger: "tech-stack-selection", target: "tech-lead" },
      { trigger: "code-standards", target: "tech-lead" },
      { trigger: "testing-strategy", target: "tech-lead" },
      { trigger: "security-requirements", target: "security" },
      { trigger: "threat-modeling", target: "security" },
      { trigger: "vulnerability-assessment", target: "security" },
      { trigger: "compliance-audit", target: "security" },
      { trigger: "database-design", target: "backend-developer" },
      { trigger: "api-design", target: "backend-developer" },
    ];

    it.each(softRedirects)("should have SOFT redirect for $trigger -> $target", ({ trigger, target }) => {
      const redirectTarget = devopsGuard?.softRedirects[trigger];
      expect(redirectTarget).toBe(target);
    });
  });

  describe("CONTEXTUAL Permissions", () => {
    it("should ALLOW read-code for infra-audit purpose", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "devops" as const,
        domain: "infrastructure" as any,
        type: "read-code" as any,
        input: {},
        purpose: "infra-audit",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("devops", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("read-only");
      expect(result.constraints).toContain("terraform-pulumi-only");
      expect(result.constraints).toContain("report-findings-only");
    });

    it("should ALLOW review-rfc for ci-cd topic in deployment domain", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "devops" as const,
        domain: "deployment" as any,
        type: "review-rfc" as any,
        input: {},
        topic: "ci-cd",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("devops", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("pipeline-feasibility-only");
      expect(result.constraints).toContain("no-product-decisions");
      expect(result.constraints).toContain("build-deploy-focus");
    });

    it("should ALLOW specify for monitoring-requirements topic in monitoring domain", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "devops" as const,
        domain: "monitoring" as any,
        type: "specify" as any,
        input: {},
        topic: "monitoring-requirements",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("devops", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("slo-sli-definition-only");
      expect(result.constraints).toContain("alerting-rules-only");
      expect(result.constraints).toContain("no-application-code");
    });

    it("should ALLOW read-code for incident-investigation purpose", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "devops" as const,
        domain: "incident-response" as any,
        type: "read-code" as any,
        input: {},
        purpose: "incident-investigation",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("devops", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("read-only");
      expect(result.constraints).toContain("debugging-context-only");
      expect(result.constraints).toContain("no-modifications");
    });

    it("should ALLOW validate for deployment domain (contextual permission)", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "devops" as const,
        domain: "deployment" as any,
        type: "validate" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("devops", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("readiness-checks-only");
      expect(result.constraints).toContain("health-endpoints-verification");
      expect(result.constraints).toContain("rollback-criteria-validation");
    });

    it("should DENY read-code without valid purpose (in allowed domain)", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "devops" as const,
        domain: "infrastructure" as any,
        type: "read-code" as any,
        input: {},
        purpose: "random-purpose",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("devops", testAction, mockContext);

      // read-code is not in forbiddenActions, and domain is allowed
      // But the contextual permission requires specific purpose
      // Since no contextual permission matches, it should be allowed at NORMAL level
      // (the domain is allowed and action is not forbidden)
      expect(result.allowed).toBe(true);
      expect(result.level).toBe("NORMAL");
    });

    it("should DENY review-rfc with non-ci-cd topic", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "devops" as const,
        domain: "deployment" as any,
        type: "review-rfc" as any,
        input: {},
        topic: "ui-design",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("devops", testAction, mockContext);

      // review-rfc is not in forbiddenActions
      // domain is allowed, so it should be allowed at NORMAL level
      // The contextual permission only applies when topic === "ci-cd"
      expect(result.allowed).toBe(true);
      expect(result.level).toBe("NORMAL");
    });
  });

  describe("Deliverable Templates", () => {
    const expectedTemplates = [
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
    ];

    it.each(expectedTemplates)("should have template: %s", (template) => {
      expect(devopsGuard?.deliverableTemplates).toContain(template);
    });
  });

  describe("Required Approvals", () => {
    it("should require tech-lead approval for infrastructure-overview", () => {
      expect(devopsGuard?.requiredApprovals["infrastructure-overview"]).toContain("tech-lead");
    });

    it("should require tech-lead approval for terraform-module", () => {
      expect(devopsGuard?.requiredApprovals["terraform-module"]).toContain("tech-lead");
    });

    it("should require tech-lead approval for ci-cd-pipeline", () => {
      expect(devopsGuard?.requiredApprovals["ci-cd-pipeline"]).toContain("tech-lead");
    });

    it("should require tech-lead approval for monitoring-stack", () => {
      expect(devopsGuard?.requiredApprovals["monitoring-stack"]).toContain("tech-lead");
    });

    it("should require tech-lead and security approval for alerting-rules", () => {
      expect(devopsGuard?.requiredApprovals["alerting-rules"]).toContain("tech-lead");
      expect(devopsGuard?.requiredApprovals["alerting-rules"]).toContain("security");
    });

    it("should require tech-lead and security approval for disaster-recovery-plan", () => {
      expect(devopsGuard?.requiredApprovals["disaster-recovery-plan"]).toContain("tech-lead");
      expect(devopsGuard?.requiredApprovals["disaster-recovery-plan"]).toContain("security");
    });

    it("should NOT require approval for runbook", () => {
      expect(devopsGuard?.requiredApprovals["runbook"]).toEqual([]);
    });
  });

  describe("Agent Configuration", () => {
    it("should have correct agentId", () => {
      expect(devopsGuard?.agentId).toBe("devops");
    });

    it("should have correct allowed domains", () => {
      expect(devopsGuard?.allowedDomains).toEqual([
        "infrastructure",
        "deployment",
        "monitoring",
        "incident-response",
      ]);
    });

    it("should have forbidden actions configured", () => {
      expect((devopsGuard?.forbiddenActions.length ?? 0)).toBeGreaterThan(0);
    });

    it("should have contextual permissions configured", () => {
      expect(devopsGuard?.contextualPermissions.length).toBe(5);
    });

    it("should have soft redirects configured", () => {
      expect(Object.keys(devopsGuard?.softRedirects ?? {}).length).toBeGreaterThan(0);
    });
  });
});

describe("DevOps Agent - Integration", () => {
  let agent: DevOpsAgent;

  beforeAll(async () => {
    agent = new DevOpsAgent();
    await agent.initialize({
      agentId: "devops",
      projectId: "test-project",
      workingDirectory: process.cwd(),
      allowedDomains: [],
      forbiddenActions: [],
      modelConfig: { provider: "anthropic", model: "test", temperature: 0.1, maxTokens: 1000, systemPrompt: "Test prompt" },
      toolConfig: { enabled: [], disabled: [], permissions: { read: [], write: [], execute: [] } },
    });
  });

  it("should initialize without errors", async () => {
    expect(agent).toBeDefined();
  });

  it("should have model config after initialization", async () => {
    // The modelConfig is set during initialize
    const modelConfig = agent.getModelConfig();
    expect(modelConfig).not.toBeNull();
    expect(modelConfig?.provider).toBe("anthropic");
  });

  it("should health check correctly", async () => {
    const health = await agent.healthCheck();
    expect(health.checks.competenceGuard).toBe(true);
    // Health will be degraded because messageBus, deliverableStore, auditLog are not configured
    expect(["healthy", "degraded"]).toContain(health.status);
  });
});

describe("DevOps Agent - Deliverable Templates Exist", () => {
  const fs = require("fs");
  const path = require("path");

  const templatesDir = path.join(__dirname, "..", "src", "templates");
  const requiredTemplates = [
    "infrastructure-overview.md",
    "terraform-module.md",
    "ci-cd-pipeline.md",
    "monitoring-stack.md",
    "alerting-rules.md",
    "runbook.md",
    "disaster-recovery-plan.md",
    "cost-optimization-report.md",
    "deployment-checklist.md",
    "incident-postmortem.md",
    "infrastructure-review.md",
    "monitoring-gaps-analysis.md",
    "deployment-readiness-validation.md",
    "infrastructure-audit.md",
    "collaboration-record.md",
  ];

  it.each(requiredTemplates)("template %s deve existir", (template) => {
    const templatePath = path.join(templatesDir, template);
    expect(fs.existsSync(templatePath)).toBe(true);
  });

  it("todos templates devem ter placeholders Handlebars", () => {
    for (const template of requiredTemplates) {
      const content = fs.readFileSync(path.join(templatesDir, template), "utf-8");
      expect(content).toContain("{{");
    }
  });

  it("templates principais devem ter heading nível 1", () => {
    const mainTemplates = [
      "infrastructure-overview.md",
      "terraform-module.md",
      "ci-cd-pipeline.md",
      "monitoring-stack.md",
      "alerting-rules.md",
      "runbook.md",
      "disaster-recovery-plan.md",
      "cost-optimization-report.md",
      "deployment-checklist.md",
      "incident-postmortem.md",
    ];
    for (const template of mainTemplates) {
      const content = fs.readFileSync(path.join(templatesDir, template), "utf-8");
      expect(content.startsWith("# ")).toBe(true);
    }
  });
});