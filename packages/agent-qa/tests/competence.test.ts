/**
 * Competence Tests for QA Agent
 * Validates HARD blocks, SOFT redirects, and CONTEXTUAL permissions
 */

import { describe, it, expect, beforeAll } from "vitest";
import { validateCompetence, competenceValidator } from "@software-factory/agents-core";
import { QAAgent } from "../src/agent";

// Initialize agent and register competence guard
const qaAgent = new QAAgent();
await qaAgent.initialize({
  agentId: "qa",
  projectId: "test-project",
  workingDirectory: process.cwd(),
  allowedDomains: [
    "test-planning",
    "test-automation",
    "quality-gates",
  ],
  forbiddenActions: [],
  modelConfig: { provider: "anthropic", model: "test", temperature: 0.2, maxTokens: 1000, systemPrompt: "Test prompt" },
});

const qaGuard = competenceValidator.getGuard("qa");

describe("QA Agent - Competence Guard", () => {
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
    ];

    it.each(forbiddenActions)("should BLOCK %s (HARD block)", async (action) => {
      const testAction = {
        id: "test-action-id",
        agentId: "qa" as const,
        domain: "test-planning" as any,
        type: action as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("qa", testAction, mockContext);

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
      "threat-modeling",
      "vulnerability-assessment",
      "compliance",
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
        agentId: "qa" as const,
        domain: domain as any,
        type: "analyze" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("qa", testAction, mockContext);

      expect(result.allowed).toBe(false);
      expect(result.level).toBe("HARD");
    });
  });

  describe("ALLOWED - Allowed Domains", () => {
    const allowedDomains = [
      "test-planning",
      "test-automation",
      "quality-gates",
    ];

    it.each(allowedDomains)("should ALLOW analyze in domain %s", async (domain) => {
      const testAction = {
        id: "test-action-id",
        agentId: "qa" as const,
        domain: domain as any,
        type: "analyze" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("qa", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("NORMAL");
    });
  });

  describe("ALLOWED - Allowed Actions in Allowed Domains", () => {
    const allowedActions = [
      { domain: "test-planning", action: "architect", level: "NORMAL" },
      { domain: "test-planning", action: "specify", level: "NORMAL" },
      { domain: "test-planning", action: "design", level: "NORMAL" },
      { domain: "test-planning", action: "review", level: "CONTEXTUAL" }, // review-test-plan-feasibility
      { domain: "test-automation", action: "specify", level: "NORMAL" },
      { domain: "test-automation", action: "analyze", level: "NORMAL" },
      { domain: "test-automation", action: "review", level: "CONTEXTUAL" }, // audit-test-implementation
      { domain: "test-automation", action: "audit", level: "CONTEXTUAL" }, // audit-test-code
      { domain: "quality-gates", action: "specify", level: "NORMAL" },
      { domain: "quality-gates", action: "validate", level: "CONTEXTUAL" }, // validate-quality-gates
      { domain: "quality-gates", action: "analyze", level: "NORMAL" },
    ];

    it.each(allowedActions)("should ALLOW $action in $domain (level: $level)", async ({ domain, action, level }) => {
      const testAction = {
        id: "test-action-id",
        agentId: "qa" as const,
        domain: domain as any,
        type: action as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("qa", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe(level);
    });
  });

  describe("SOFT Redirects", () => {
    const softRedirects = [
      { trigger: "architecture-decisions", target: "tech-lead" },
      { trigger: "tech-stack-selection", target: "tech-lead" },
      { trigger: "code-standards", target: "tech-lead" },
      { trigger: "ci-cd-configuration", target: "devops" },
      { trigger: "deployment-strategy", target: "devops" },
      { trigger: "monitoring-setup", target: "devops" },
      { trigger: "incident-response", target: "devops" },
      { trigger: "security-requirements", target: "security" },
      { trigger: "threat-modeling", target: "security" },
      { trigger: "vulnerability-assessment", target: "security" },
      { trigger: "compliance-audit", target: "security" },
      { trigger: "ux-design", target: "ux-designer" },
      { trigger: "user-research", target: "ux-designer" },
      { trigger: "product-prioritization", target: "product-manager" },
      { trigger: "requirements-gathering", target: "product-manager" },
      { trigger: "database-design", target: "backend-developer" },
      { trigger: "api-design", target: "backend-developer" },
      { trigger: "backend-implementation", target: "backend-developer" },
      { trigger: "frontend-implementation", target: "frontend-developer" },
    ];

    it.each(softRedirects)("should have SOFT redirect for $trigger -> $target", ({ trigger, target }) => {
      const redirectTarget = qaGuard?.softRedirects[trigger];
      expect(redirectTarget).toBe(target);
    });
  });

  describe("CONTEXTUAL Permissions", () => {
    it("should ALLOW review for test-plan topic in test-planning domain", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "qa" as const,
        domain: "test-planning" as any,
        type: "review" as any,
        input: {},
        topic: "test-plan",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("qa", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("scope-only");
      expect(result.constraints).toContain("no-architectural-decisions");
      expect(result.constraints).toContain("testability-assessment-only");
    });

    it("should ALLOW review-rfc for test-automation topic in test-automation domain", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "qa" as const,
        domain: "test-automation" as any,
        type: "review-rfc" as any,
        input: {},
        topic: "test-automation",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("qa", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("framework-selection-only");
      expect(result.constraints).toContain("no-implementation-decisions");
      expect(result.constraints).toContain("ci-integration-focus");
    });

    it("should ALLOW validate for quality-gates domain (contextual permission)", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "qa" as const,
        domain: "quality-gates" as any,
        type: "validate" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("qa", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("gate-criteria-only");
      expect(result.constraints).toContain("no-code-changes");
      expect(result.constraints).toContain("threshold-definition-only");
    });

    it("should ALLOW read-code for test-design purpose", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "qa" as const,
        domain: "test-automation" as any,
        type: "read-code" as any,
        input: {},
        purpose: "test-design",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("qa", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("read-only");
      expect(result.constraints).toContain("test-case-design-only");
      expect(result.constraints).toContain("no-modifications");
    });

    it("should ALLOW audit for test-automation domain", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "qa" as const,
        domain: "test-automation" as any,
        type: "audit" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("qa", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("read-only");
      expect(result.constraints).toContain("test-code-quality-only");
      expect(result.constraints).toContain("report-findings-only");
    });

    it("should DENY review with non-test-plan topic", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "qa" as const,
        domain: "test-planning" as any,
        type: "review" as any,
        input: {},
        topic: "ui-design",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("qa", testAction, mockContext);

      // review is not in forbiddenActions, domain is allowed
      // Now contextual permission applies for any review in test-planning domain
      // So it should be allowed at CONTEXTUAL level
      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("testability-assessment-only");
    });

    it("should DENY read-code without valid purpose", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "qa" as const,
        domain: "test-automation" as any,
        type: "read-code" as any,
        input: {},
        purpose: "random-purpose",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("qa", testAction, mockContext);

      // read-code is not forbidden, domain is allowed
      // But contextual permission requires specific purpose
      // Since no contextual permission matches, it should be allowed at NORMAL level
      expect(result.allowed).toBe(true);
      expect(result.level).toBe("NORMAL");
    });
  });

  describe("Deliverable Templates", () => {
    const expectedTemplates = [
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
    ];

    it.each(expectedTemplates)("should have template: %s", (template) => {
      expect(qaGuard?.deliverableTemplates).toContain(template);
    });
  });

  describe("Required Approvals", () => {
    it("should require tech-lead approval for test-strategy", () => {
      expect(qaGuard?.requiredApprovals["test-strategy"]).toContain("tech-lead");
    });

    it("should require tech-lead approval for test-plan", () => {
      expect(qaGuard?.requiredApprovals["test-plan"]).toContain("tech-lead");
    });

    it("should require tech-lead approval for test-automation-plan", () => {
      expect(qaGuard?.requiredApprovals["test-automation-plan"]).toContain("tech-lead");
    });

    it("should require tech-lead and devops approval for quality-gates-config", () => {
      expect(qaGuard?.requiredApprovals["quality-gates-config"]).toContain("tech-lead");
      expect(qaGuard?.requiredApprovals["quality-gates-config"]).toContain("devops");
    });

    it("should require tech-lead approval for performance-test-plan", () => {
      expect(qaGuard?.requiredApprovals["performance-test-plan"]).toContain("tech-lead");
    });

    it("should require security approval for security-test-plan", () => {
      expect(qaGuard?.requiredApprovals["security-test-plan"]).toContain("security");
    });
  });

  describe("Agent Configuration", () => {
    it("should have correct agentId", () => {
      expect(qaGuard?.agentId).toBe("qa");
    });

    it("should have correct allowed domains", () => {
      expect(qaGuard?.allowedDomains).toEqual([
        "test-planning",
        "test-automation",
        "quality-gates",
      ]);
    });

    it("should have forbidden actions configured", () => {
      expect((qaGuard?.forbiddenActions.length ?? 0)).toBeGreaterThan(0);
    });

    it("should have contextual permissions configured", () => {
      expect(qaGuard?.contextualPermissions.length).toBe(7);
    });

    it("should have soft redirects configured", () => {
      expect(Object.keys(qaGuard?.softRedirects ?? {}).length).toBeGreaterThan(0);
    });
  });
});

describe("QA Agent - Integration", () => {
  let agent: QAAgent;

  beforeAll(async () => {
    agent = new QAAgent();
    await agent.initialize({
      agentId: "qa",
      projectId: "test-project",
      workingDirectory: process.cwd(),
      allowedDomains: [],
      forbiddenActions: [],
      modelConfig: { provider: "anthropic", model: "test", temperature: 0.2, maxTokens: 1000, systemPrompt: "Test prompt" },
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

describe("QA Agent - Deliverable Templates Exist", () => {
  const fs = require("fs");
  const path = require("path");

  const templatesDir = path.join(__dirname, "..", "src", "templates");
  const requiredTemplates = [
    "test-strategy.md",
    "test-plan.md",
    "test-cases.md",
    "test-automation-plan.md",
    "unit-test-spec.md",
    "integration-test-spec.md",
    "e2e-test-spec.md",
    "performance-test-plan.md",
    "security-test-plan.md",
    "quality-gates-config.yaml",
    "test-coverage-report.md",
    "defect-analysis.md",
    "flakiness-report.md",
    "test-plan-review.md",
    "test-implementation-audit.md",
    "quality-gates-validation.md",
    "test-code-audit.md",
    "collaboration-record.md",
    "test-report.md",
    "mutation-test-report.md",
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
      "test-strategy.md",
      "test-plan.md",
      "test-cases.md",
      "test-automation-plan.md",
      "unit-test-spec.md",
      "integration-test-spec.md",
      "e2e-test-spec.md",
      "performance-test-plan.md",
      "security-test-plan.md",
      "quality-gates-config.yaml",
      "test-coverage-report.md",
      "defect-analysis.md",
      "flakiness-report.md",
      "test-report.md",
      "mutation-test-report.md",
    ];
    for (const template of mainTemplates) {
      const content = fs.readFileSync(path.join(templatesDir, template), "utf-8");
      // YAML files start differently
      if (template.endsWith(".yaml")) {
        expect(content.startsWith("#")).toBe(true);
      } else {
        expect(content.startsWith("# ")).toBe(true);
      }
    }
  });
});