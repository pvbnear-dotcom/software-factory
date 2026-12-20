/**
 * Competence Tests for Security Agent
 * Validates HARD blocks, SOFT redirects, and CONTEXTUAL permissions
 */

import { describe, it, expect, beforeAll } from "vitest";
import { validateCompetence, competenceValidator } from "@software-factory/agents-core";
import { SecurityAgent } from "../src/agent";

// Initialize agent and register competence guard
const securityAgent = new SecurityAgent();
await securityAgent.initialize({
  agentId: "security",
  projectId: "test-project",
  workingDirectory: process.cwd(),
  allowedDomains: ["threat-modeling", "vulnerability-assessment", "compliance"],
  forbiddenActions: [],
  modelConfig: { provider: "anthropic", model: "test", temperature: 0.1, maxTokens: 1000, systemPrompt: "Test prompt" },
});

const securityGuard = competenceValidator.getGuard("security");

describe("Security Agent - Competence Guard", () => {
  const mockContext = {
    projectId: "test-project",
    phase: "architecture" as const,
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
    ];

    it.each(forbiddenActions)("should BLOCK %s (HARD block)", async (action) => {
      const testAction = {
        id: "test-action-id",
        agentId: "security" as const,
        domain: "threat-modeling" as any,
        type: action as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("security", testAction, mockContext);

      expect(result.allowed).toBe(false);
      expect(result.level).toBe("HARD");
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
      "system-architecture",
      "tech-stack-selection",
      "code-standards",
      "adr",
      "performance-engineering",
      "security-engineering",
      "testing-strategy",
      "ci-cd",
      "technical-debt",
      "test-planning",
      "test-automation",
      "quality-gates",
      "backend-development",
      "frontend-development",
      "api-development",
      "database-design",
      "infrastructure",
      "deployment",
      "monitoring",
      "incident-response",
    ];

    it.each(disallowedDomains)("should BLOCK actions in domain %s (HARD block)", async (domain) => {
      const testAction = {
        id: "test-action-id",
        agentId: "security" as const,
        domain: domain as any,
        type: "analyze" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("security", testAction, mockContext);

      expect(result.allowed).toBe(false);
      expect(result.level).toBe("HARD");
    });
  });

  describe("ALLOWED - Allowed Domains", () => {
    const allowedDomains = ["threat-modeling", "vulnerability-assessment", "compliance"];

    it.each(allowedDomains)("should ALLOW analyze in domain %s", async (domain) => {
      const testAction = {
        id: "test-action-id",
        agentId: "security" as const,
        domain: domain as any,
        type: "analyze" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("security", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("NORMAL");
    });
  });

  describe("ALLOWED - Allowed Actions in Allowed Domains", () => {
    const allowedActions = [
      { domain: "threat-modeling", action: "architect", level: "NORMAL" },
      { domain: "vulnerability-assessment", action: "analyze", level: "NORMAL" },
      { domain: "vulnerability-assessment", action: "specify", level: "NORMAL" },
      { domain: "compliance", action: "analyze", level: "NORMAL" },
      { domain: "compliance", action: "validate", level: "CONTEXTUAL" }, // validate-compliance-requirements
      { domain: "compliance", action: "specify", level: "NORMAL" },
      { domain: "threat-modeling", action: "audit", level: "NORMAL" },
    ];

    it.each(allowedActions)("should ALLOW $action in $domain (level: $level)", async ({ domain, action, level }) => {
      const testAction = {
        id: "test-action-id",
        agentId: "security" as const,
        domain: domain as any,
        type: action as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("security", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe(level);
    });
  });

  describe("SOFT Redirects", () => {
    const softRedirects = [
      { trigger: "architecture-decisions", target: "tech-lead" },
      { trigger: "tech-stack-selection", target: "tech-lead" },
      { trigger: "code-standards", target: "tech-lead" },
      { trigger: "testing-strategy", target: "tech-lead" },
      { trigger: "ci-cd-configuration", target: "devops" },
      { trigger: "deployment-strategy", target: "devops" },
      { trigger: "infrastructure-provisioning", target: "devops" },
      { trigger: "product-decisions", target: "product-manager" },
      { trigger: "backlog-prioritization", target: "product-manager" },
      { trigger: "ux-design", target: "ux-designer" },
      { trigger: "user-research", target: "ux-designer" },
      { trigger: "test-planning", target: "qa" },
      { trigger: "test-automation", target: "qa" },
      { trigger: "quality-gates", target: "qa" },
      { trigger: "backend-implementation", target: "backend-developer" },
      { trigger: "frontend-implementation", target: "frontend-developer" },
    ];

    it.each(softRedirects)("should have SOFT redirect for $trigger -> $target", ({ trigger, target }) => {
      const redirectKey = trigger;
      const [domain, type] = trigger.split("-") as [string, string];
      const redirectTarget =
        securityGuard?.softRedirects[`${domain}:${type}`] ||
        securityGuard?.softRedirects[type] ||
        securityGuard?.softRedirects[redirectKey];
      expect(redirectTarget).toBe(target);
    });
  });

  describe("CONTEXTUAL Permissions", () => {
    it("should ALLOW read-code for security-audit purpose", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "security" as const,
        domain: "threat-modeling" as any,
        type: "read-code" as any,
        input: {},
        purpose: "security-audit",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("security", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("read-only");
      expect(result.constraints).toContain("security-review-only");
      expect(result.constraints).toContain("no-modifications");
      expect(result.constraints).toContain("report-findings-only");
    });

    it("should ALLOW validate for compliance domain (contextual permission)", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "security" as const,
        domain: "compliance" as any,
        type: "validate" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("security", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("compliance-mapping-only");
      expect(result.constraints).toContain("no-implementation-details");
      expect(result.constraints).toContain("functional-security-only");
    });

    it("should ALLOW review-rfc for threat-modeling topic", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "security" as const,
        domain: "threat-modeling" as any,
        type: "review-rfc" as any,
        input: {},
        topic: "threat-modeling",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("security", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("threat-modeling-only");
      expect(result.constraints).toContain("no-architectural-decisions");
      expect(result.constraints).toContain("review-only");
    });

    it("should ALLOW security-scan for vulnerability-assessment domain", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "security" as const,
        domain: "vulnerability-assessment" as any,
        type: "security-scan" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("security", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("scan-results-only");
      expect(result.constraints).toContain("remediation-guidance-only");
      expect(result.constraints).toContain("no-code-changes");
    });
  });

  describe("Deliverable Templates", () => {
    const expectedTemplates = [
      "threat-model",
      "vulnerability-assessment-report",
      "security-audit-report",
      "compliance-report",
      "security-hardening-checklist",
      "security-test-plan",
      "secrets-management-plan",
      "penetration-test-plan",
    ];

    it.each(expectedTemplates)("should have template: %s", (template) => {
      expect(securityGuard?.deliverableTemplates).toContain(template);
    });
  });

  describe("Required Approvals", () => {
    it("should require tech-lead approval for threat-model", () => {
      expect(securityGuard?.requiredApprovals["threat-model"]).toContain("tech-lead");
    });

    it("should require tech-lead and devops approval for vulnerability-assessment-report", () => {
      expect(securityGuard?.requiredApprovals["vulnerability-assessment-report"]).toContain("tech-lead");
      expect(securityGuard?.requiredApprovals["vulnerability-assessment-report"]).toContain("devops");
    });

    it("should require product-manager and tech-lead approval for compliance-report", () => {
      expect(securityGuard?.requiredApprovals["compliance-report"]).toContain("product-manager");
      expect(securityGuard?.requiredApprovals["compliance-report"]).toContain("tech-lead");
    });

    it("should require devops approval for security-hardening-checklist", () => {
      expect(securityGuard?.requiredApprovals["security-hardening-checklist"]).toContain("devops");
    });

    it("should require qa and tech-lead approval for security-test-plan", () => {
      expect(securityGuard?.requiredApprovals["security-test-plan"]).toContain("qa");
      expect(securityGuard?.requiredApprovals["security-test-plan"]).toContain("tech-lead");
    });

    it("should require tech-lead approval for penetration-test-plan", () => {
      expect(securityGuard?.requiredApprovals["penetration-test-plan"]).toContain("tech-lead");
    });
  });

  describe("Agent Configuration", () => {
    it("should have correct agentId", () => {
      expect(securityGuard?.agentId).toBe("security");
    });

    it("should have correct allowed domains", () => {
      expect(securityGuard?.allowedDomains).toEqual([
        "threat-modeling",
        "vulnerability-assessment",
        "compliance",
      ]);
    });

    it("should have forbidden actions configured", () => {
      expect((securityGuard?.forbiddenActions.length ?? 0)).toBeGreaterThan(0);
    });

    it("should have contextual permissions configured", () => {
      expect(securityGuard?.contextualPermissions.length).toBe(4);
    });

    it("should have soft redirects configured", () => {
      expect(Object.keys(securityGuard?.softRedirects ?? {}).length).toBeGreaterThan(0);
    });
  });
});

describe("Security Agent - Integration", () => {
  let agent: SecurityAgent;

  beforeAll(async () => {
    agent = new SecurityAgent();
    await agent.initialize({
      agentId: "security",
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
    const modelConfig = agent.getModelConfig();
    expect(modelConfig).not.toBeNull();
    expect(modelConfig?.provider).toBe("anthropic");
  });

  it("should health check correctly", async () => {
    const health = await agent.healthCheck();
    expect(health.checks.competenceGuard).toBe(true);
    expect(["healthy", "degraded"]).toContain(health.status);
  });
});

describe("Security Agent - Deliverable Templates Exist", () => {
  const fs = require("fs");
  const path = require("path");

  const templatesDir = path.join(__dirname, "..", "src", "templates");
  const requiredTemplates = [
    "threat-model.md",
    "vulnerability-assessment-report.md",
    "security-audit-report.md",
    "compliance-report.md",
    "security-hardening-checklist.md",
    "security-test-plan.md",
    "secrets-management-plan.md",
    "penetration-test-plan.md",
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

  it("todos templates devem ter heading nível 1", () => {
    for (const template of requiredTemplates) {
      const content = fs.readFileSync(path.join(templatesDir, template), "utf-8");
      expect(content.startsWith("# ")).toBe(true);
    }
  });
});
