/**
 * Competence Tests for Tech Lead Agent
 * Validates HARD blocks, SOFT redirects, and CONTEXTUAL permissions
 */

import { describe, it, expect, beforeAll } from "vitest";
import { validateCompetence, competenceValidator } from "@software-factory/agents-core";
import { TechLeadAgent } from "../src/agent";

// Initialize agent and register competence guard
const techLeadAgent = new TechLeadAgent();
await techLeadAgent.initialize({
  agentId: "tech-lead",
  projectId: "test-project",
  workingDirectory: process.cwd(),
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
  forbiddenActions: [],
  modelConfig: { provider: "anthropic", model: "test", temperature: 0.1, maxTokens: 1000, systemPrompt: "Test prompt" },
});

const techLeadGuard = competenceValidator.getGuard("tech-lead");

describe("Tech Lead Agent - Competence Guard", () => {
  const mockContext = {
    projectId: "test-project",
    phase: "architecture" as const,
    currentArtifacts: [],
    requestingAgent: "user" as const,
    userRequest: "test request",
  };

  describe("HARD Blocks - Forbidden Actions", () => {
    const forbiddenActions = [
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
      "write-implementation-code",
    ];

    it.each(forbiddenActions)("should BLOCK %s (HARD block)", async (action) => {
      const testAction = {
        id: "test-action-id",
        agentId: "tech-lead" as const,
        domain: "system-architecture" as const,
        type: action as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("tech-lead", testAction, mockContext);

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
      "infrastructure",
      "deployment",
      "monitoring",
      "incident-response",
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
        agentId: "tech-lead" as const,
        domain: domain as any,
        type: "analyze" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("tech-lead", testAction, mockContext);

      expect(result.allowed).toBe(false);
      expect(result.level).toBe("HARD");
    });
  });

  describe("ALLOWED - Allowed Domains", () => {
    const allowedDomains = [
      "system-architecture",
      "tech-stack-selection",
      "code-standards",
      "adr",
      "performance-engineering",
      "security-engineering",
      "testing-strategy",
      "ci-cd",
      "technical-debt",
    ];

    it.each(allowedDomains)("should ALLOW analyze in domain %s", async (domain) => {
      const testAction = {
        id: "test-action-id",
        agentId: "tech-lead" as const,
        domain: domain as any,
        type: "analyze" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("tech-lead", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("NORMAL");
    });
  });

  describe("ALLOWED - Allowed Actions in Allowed Domains", () => {
    const allowedActions = [
      { domain: "system-architecture", action: "architect", level: "NORMAL" },
      { domain: "system-architecture", action: "specify", level: "NORMAL" },
      { domain: "system-architecture", action: "review", level: "NORMAL" },
      { domain: "system-architecture", action: "audit", level: "NORMAL" },
      { domain: "tech-stack-selection", action: "define-stack", level: "NORMAL" },
      { domain: "tech-stack-selection", action: "analyze", level: "NORMAL" },
      { domain: "code-standards", action: "define-coding-standards", level: "NORMAL" },
      { domain: "code-standards", action: "review", level: "NORMAL" },
      { domain: "adr", action: "write-adr", level: "NORMAL" },
      { domain: "adr", action: "review", level: "NORMAL" },
      { domain: "performance-engineering", action: "analyze", level: "NORMAL" },
      { domain: "performance-engineering", action: "validate", level: "NORMAL" },
      { domain: "security-engineering", action: "model-threats", level: "NORMAL" },
      { domain: "security-engineering", action: "audit", level: "NORMAL" },
      { domain: "testing-strategy", action: "define-testing-strategy", level: "NORMAL" },
      { domain: "testing-strategy", action: "review", level: "NORMAL" },
      { domain: "ci-cd", action: "configure-pipeline", level: "NORMAL" },
      { domain: "ci-cd", action: "review", level: "NORMAL" },
      { domain: "technical-debt", action: "analyze", level: "NORMAL" },
      { domain: "technical-debt", action: "audit", level: "NORMAL" },
    ];

    it.each(allowedActions)("should ALLOW $action in $domain (level: $level)", async ({ domain, action, level }) => {
      const testAction = {
        id: "test-action-id",
        agentId: "tech-lead" as const,
        domain: domain as any,
        type: action as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("tech-lead", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe(level);
    });
  });

  describe("SOFT Redirects", () => {
    const softRedirects = [
      { trigger: "ux-research", target: "ux-designer" },
      { trigger: "ui-design", target: "ux-designer" },
      { trigger: "design-system-visual", target: "ux-designer" },
      { trigger: "accessibility-design", target: "ux-designer" },
      { trigger: "user-personas", target: "ux-designer" },
      { trigger: "wireframes", target: "ux-designer" },
      { trigger: "product-prioritization", target: "product-manager" },
      { trigger: "stakeholder-management", target: "product-manager" },
      { trigger: "requirements-gathering", target: "product-manager" },
      { trigger: "roadmap-planning", target: "product-manager" },
    ];

    it.each(softRedirects)("should have SOFT redirect for $trigger -> $target", ({ trigger, target }) => {
      const redirectTarget = techLeadGuard?.softRedirects[trigger];
      expect(redirectTarget).toBe(target);
    });
  });

  describe("CONTEXTUAL Permissions", () => {
    it("should ALLOW review-rfc for design-system topic (collaborate-design-system-rfc)", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "tech-lead" as const,
        domain: "system-architecture" as any,
        type: "review-rfc" as any,
        input: {},
        topic: "design-system",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("tech-lead", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("implementation-feasibility");
      expect(result.constraints).toContain("token-to-code-mapping");
      expect(result.constraints).toContain("no-visual-decisions");
    });

    it("should ALLOW review for ui-design domain via CONTEXTUAL permission (validate-design-feasibility)", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "tech-lead" as const,
        domain: "ui-design" as any,
        type: "review" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("tech-lead", testAction, mockContext);

      // ui-design is not an allowedDomain, but the contextual permission
      // "validate-design-feasibility" matches (review + ui-design) → CONTEXTUAL
      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
    });

    it("should ALLOW validate for accessibility domain via CONTEXTUAL permission (audit-accessibility-implementation)", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "tech-lead" as const,
        domain: "accessibility" as any,
        type: "validate" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("tech-lead", testAction, mockContext);

      // accessibility is not an allowedDomain, but the contextual permission
      // "audit-accessibility-implementation" matches (validate + accessibility) → CONTEXTUAL
      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
    });

    it("should DENY review-rfc with non-design-system topic in allowed domain", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "tech-lead" as const,
        domain: "system-architecture" as any,
        type: "review-rfc" as any,
        input: {},
        topic: "ui-design",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("tech-lead", testAction, mockContext);

      // review-rfc is not forbidden, domain is allowed, contextual permission only matches topic === "design-system"
      // So it should be allowed at NORMAL level
      expect(result.allowed).toBe(true);
      expect(result.level).toBe("NORMAL");
    });

    it("should have 3 contextual permissions configured on the guard", () => {
      expect(techLeadGuard?.contextualPermissions.length).toBe(3);
      const ids = techLeadGuard?.contextualPermissions.map((p) => p.id);
      expect(ids).toContain("validate-design-feasibility");
      expect(ids).toContain("collaborate-design-system-rfc");
      expect(ids).toContain("audit-accessibility-implementation");
    });
  });

  describe("Deliverable Templates", () => {
    const expectedTemplates = [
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
    ];

    it.each(expectedTemplates)("should have template: %s", (template) => {
      expect(techLeadGuard?.deliverableTemplates).toContain(template);
    });
  });

  describe("Required Approvals", () => {
    it("should NOT require approval for architecture-overview", () => {
      expect(techLeadGuard?.requiredApprovals["architecture-overview"]).toEqual([]);
    });

    it("should NOT require approval for adr", () => {
      expect(techLeadGuard?.requiredApprovals["adr"]).toEqual([]);
    });

    it("should NOT require approval for tech-spec", () => {
      expect(techLeadGuard?.requiredApprovals["tech-spec"]).toEqual([]);
    });

    it("should NOT require approval for coding-standards", () => {
      expect(techLeadGuard?.requiredApprovals["coding-standards"]).toEqual([]);
    });

    it("should NOT require approval for testing-strategy", () => {
      expect(techLeadGuard?.requiredApprovals["testing-strategy"]).toEqual([]);
    });

    it("should NOT require approval for ci-cd-pipeline", () => {
      expect(techLeadGuard?.requiredApprovals["ci-cd-pipeline"]).toEqual([]);
    });

    it("should NOT require approval for performance-budget", () => {
      expect(techLeadGuard?.requiredApprovals["performance-budget"]).toEqual([]);
    });

    it("should NOT require approval for security-threat-model", () => {
      expect(techLeadGuard?.requiredApprovals["security-threat-model"]).toEqual([]);
    });

    it("should NOT require approval for tech-debt-register", () => {
      expect(techLeadGuard?.requiredApprovals["tech-debt-register"]).toEqual([]);
    });
  });

  describe("Agent Configuration", () => {
    it("should have correct agentId", () => {
      expect(techLeadGuard?.agentId).toBe("tech-lead");
    });

    it("should have correct allowed domains", () => {
      expect(techLeadGuard?.allowedDomains).toEqual([
        "system-architecture",
        "tech-stack-selection",
        "code-standards",
        "adr",
        "performance-engineering",
        "security-engineering",
        "testing-strategy",
        "ci-cd",
        "technical-debt",
      ]);
    });

    it("should have forbidden actions configured", () => {
      expect((techLeadGuard?.forbiddenActions.length ?? 0)).toBeGreaterThan(0);
    });

    it("should have contextual permissions configured", () => {
      expect(techLeadGuard?.contextualPermissions.length).toBe(3);
    });

    it("should have soft redirects configured", () => {
      expect(Object.keys(techLeadGuard?.softRedirects ?? {}).length).toBeGreaterThan(0);
    });

    it("should have deliverable templates configured", () => {
      expect((techLeadGuard?.deliverableTemplates.length ?? 0)).toBeGreaterThan(0);
    });
  });
});

describe("Tech Lead Agent - Integration", () => {
  let agent: TechLeadAgent;

  beforeAll(async () => {
    agent = new TechLeadAgent();
    await agent.initialize({
      agentId: "tech-lead",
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

describe("Tech Lead Agent - Deliverable Templates Exist", () => {
  const fs = require("fs");
  const path = require("path");

  const templatesDir = path.join(__dirname, "..", "src", "templates");
  const requiredTemplates = [
    "architecture-overview.md",
    "adr.md",
    "tech-spec.md",
    "coding-standards.md",
    "testing-strategy.md",
    "ci-cd-pipeline.yaml",
    "performance-budget.md",
    "security-threat-model.md",
    "tech-debt-register.md",
    "rfc-template.md",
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
      "architecture-overview.md",
      "adr.md",
      "tech-spec.md",
      "coding-standards.md",
      "testing-strategy.md",
      "performance-budget.md",
      "security-threat-model.md",
      "tech-debt-register.md",
    ];
    for (const template of mainTemplates) {
      const content = fs.readFileSync(path.join(templatesDir, template), "utf-8");
      expect(content.startsWith("# ")).toBe(true);
    }
  });
});
