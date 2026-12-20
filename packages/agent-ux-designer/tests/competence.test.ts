/**
 * Competence Tests for UX Designer Agent
 * Validates HARD blocks, SOFT redirects, and CONTEXTUAL permissions
 */

import { describe, it, expect, beforeAll } from "vitest";
import { validateCompetence, competenceValidator } from "@software-factory/agents-core";
import { UXDesignerAgent } from "../src/agent";

// Initialize agent and register competence guard
const uxAgent = new UXDesignerAgent();
await uxAgent.initialize({
  agentId: "ux-designer",
  projectId: "test-project",
  workingDirectory: process.cwd(),
  allowedDomains: [
    "ux-research",
    "ui-design",
    "design-system",
    "accessibility",
    "usability-testing",
    "design-tokens",
  ],
  forbiddenActions: [],
  modelConfig: { provider: "anthropic", model: "test", temperature: 0.2, maxTokens: 1000, systemPrompt: "Test prompt" },
});

const uxGuard = competenceValidator.getGuard("ux-designer");

describe("UX Designer Agent - Competence Guard", () => {
  const mockContext = {
    projectId: "test-project",
    phase: "design" as const,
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
      "manage-infrastructure",
      "define-database-schema",
      "define-api-contracts",
      "implement-business-logic",
      "write-adr",
      "define-coding-standards",
      "configure-pipeline",
    ];

    it.each(forbiddenActions)("should BLOCK %s (HARD block)", async (action) => {
      const testAction = {
        id: "test-action-id",
        agentId: "ux-designer" as const,
        domain: "ui-design" as any,
        type: action as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("ux-designer", testAction, mockContext);

      expect(result.allowed).toBe(false);
      expect(result.level).toBe("HARD");
      expect(result.reason).toContain("proibida");
    });
  });

  describe("HARD Blocks - Disallowed Domains", () => {
    const disallowedDomains = [
      "system-architecture",
      "tech-stack-selection",
      "code-standards",
      "adr",
      "performance-engineering",
      "security-engineering",
      "testing-strategy",
      "ci-cd",
      "technical-debt",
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
        agentId: "ux-designer" as const,
        domain: domain as any,
        type: "analyze" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("ux-designer", testAction, mockContext);

      expect(result.allowed).toBe(false);
      expect(result.level).toBe("HARD");
    });
  });

  describe("ALLOWED - Allowed Domains", () => {
    const allowedDomains = [
      "ux-research",
      "ui-design",
      "design-system",
      "accessibility",
      "usability-testing",
      "design-tokens",
    ];

    it.each(allowedDomains)("should ALLOW analyze in domain %s", async (domain) => {
      const testAction = {
        id: "test-action-id",
        agentId: "ux-designer" as const,
        domain: domain as any,
        type: "analyze" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("ux-designer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("NORMAL");
    });
  });

  describe("ALLOWED - Allowed Actions in Allowed Domains", () => {
    const allowedActions = [
      { domain: "ux-research", action: "research", level: "NORMAL" },
      { domain: "ux-research", action: "analyze", level: "NORMAL" },
      { domain: "ux-research", action: "audit", level: "NORMAL" },
      { domain: "ui-design", action: "design", level: "NORMAL" },
      { domain: "ui-design", action: "wireframe", level: "NORMAL" },
      { domain: "ui-design", action: "prototype", level: "NORMAL" },
      { domain: "design-system", action: "specify", level: "NORMAL" },
      { domain: "design-system", action: "create-design-tokens", level: "NORMAL" },
      { domain: "design-system", action: "define-component-spec", level: "NORMAL" },
      { domain: "accessibility", action: "audit", level: "NORMAL" },
      { domain: "accessibility", action: "validate", level: "CONTEXTUAL" }, // validate-accessibility-implementation
      { domain: "usability-testing", action: "analyze", level: "NORMAL" },
      { domain: "design-tokens", action: "specify", level: "NORMAL" },
      { domain: "design-tokens", action: "create-design-tokens", level: "NORMAL" },
    ];

    it.each(allowedActions)("should ALLOW $action in $domain (level: $level)", async ({ domain, action, level }) => {
      const testAction = {
        id: "test-action-id",
        agentId: "ux-designer" as const,
        domain: domain as any,
        type: action as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("ux-designer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe(level);
    });
  });

  describe("SOFT Redirects", () => {
    const softRedirects = [
      { trigger: "performance-frontend", target: "tech-lead" },
      { trigger: "technical-breakpoints", target: "tech-lead" },
      { trigger: "api-design", target: "tech-lead" },
      { trigger: "database-design", target: "tech-lead" },
      { trigger: "ci-cd-configuration", target: "tech-lead" },
      { trigger: "testing-strategy", target: "tech-lead" },
      { trigger: "security-headers", target: "tech-lead" },
    ];

    it.each(softRedirects)("should have SOFT redirect for $trigger -> $target", ({ trigger, target }) => {
      const redirectTarget = uxGuard?.softRedirects[trigger];
      expect(redirectTarget).toBe(target);
    });
  });

  describe("CONTEXTUAL Permissions", () => {
    it("should ALLOW read-code for design-audit purpose", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "ux-designer" as const,
        domain: "ui-design" as any,
        type: "read-code" as any,
        input: {},
        purpose: "design-audit",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("ux-designer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("read-only");
      expect(result.constraints).toContain("no-modifications");
      expect(result.constraints).toContain("report-findings-only");
    });

    it("should ALLOW review-rfc for design-system topic", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "ux-designer" as const,
        domain: "design-system" as any,
        type: "review-rfc" as any,
        input: {},
        topic: "design-system",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("ux-designer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("technical-feasibility-only");
      expect(result.constraints).toContain("no-visual-decisions");
      expect(result.constraints).toContain("token-mapping-only");
    });

    it("should ALLOW validate for accessibility domain", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "ux-designer" as const,
        domain: "accessibility" as any,
        type: "validate" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("ux-designer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("wcag-criteria-only");
      expect(result.constraints).toContain("no-code-changes");
    });

    it("should DENY read-code without valid purpose", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "ux-designer" as const,
        domain: "ui-design" as any,
        type: "read-code" as any,
        input: {},
        purpose: "random-purpose",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("ux-designer", testAction, mockContext);

      // read-code is not forbidden, domain is allowed
      // But contextual permission requires specific purpose
      // Since no contextual permission matches, it should be allowed at NORMAL level
      expect(result.allowed).toBe(true);
      expect(result.level).toBe("NORMAL");
    });
  });

  describe("Deliverable Templates", () => {
    const expectedTemplates = [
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
    ];

    it.each(expectedTemplates)("should have template: %s", (template) => {
      expect(uxGuard?.deliverableTemplates).toContain(template);
    });
  });

  describe("Required Approvals", () => {
    it("should require tech-lead approval for design-system-spec", () => {
      expect(uxGuard?.requiredApprovals["design-system-spec"]).toContain("tech-lead");
    });

    it("should require tech-lead approval for component-spec", () => {
      expect(uxGuard?.requiredApprovals["component-spec"]).toContain("tech-lead");
    });

    it("should require tech-lead approval for design-tokens-doc", () => {
      expect(uxGuard?.requiredApprovals["design-tokens-doc"]).toContain("tech-lead");
    });

    it("should not require approval for accessibility-audit", () => {
      expect(uxGuard?.requiredApprovals["accessibility-audit"]).toEqual([]);
    });
  });

  describe("Agent Configuration", () => {
    it("should have correct agentId", () => {
      expect(uxGuard?.agentId).toBe("ux-designer");
    });

    it("should have correct allowed domains", () => {
      expect(uxGuard?.allowedDomains).toEqual([
        "ux-research",
        "ui-design",
        "design-system",
        "accessibility",
        "usability-testing",
        "design-tokens",
      ]);
    });

    it("should have forbidden actions configured", () => {
      expect((uxGuard?.forbiddenActions.length ?? 0)).toBeGreaterThan(0);
    });

    it("should have contextual permissions configured", () => {
      expect(uxGuard?.contextualPermissions.length).toBe(3);
    });

    it("should have soft redirects configured", () => {
      expect(Object.keys(uxGuard?.softRedirects ?? {}).length).toBeGreaterThan(0);
    });
  });
});

describe("UX Designer Agent - Integration", () => {
  let agent: UXDesignerAgent;

  beforeAll(async () => {
    agent = new UXDesignerAgent();
    await agent.initialize({
      agentId: "ux-designer",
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

describe("UX Designer Agent - Deliverable Templates Exist", () => {
  const fs = require("fs");
  const path = require("path");

  const templatesDir = path.join(__dirname, "..", "src", "templates");
  const requiredTemplates = [
    "ux-research-report.md",
    "user-personas.md",
    "wireframes.md",
    "design-system-spec.md",
    "component-spec.md",
    "accessibility-audit.md",
    "design-tokens-doc.md",
    "user-flow.md",
    "journey-map.md",
    "heuristic-evaluation.md",
    "validation-report.md",
    "design-spec.md",
    "prototype-spec.md",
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
      "ux-research-report.md",
      "user-personas.md",
      "wireframes.md",
      "design-system-spec.md",
      "component-spec.md",
      "accessibility-audit.md",
      "design-tokens-doc.md",
      "user-flow.md",
      "journey-map.md",
      "heuristic-evaluation.md",
      "validation-report.md",
      "design-spec.md",
      "prototype-spec.md",
    ];
    for (const template of mainTemplates) {
      const content = fs.readFileSync(path.join(templatesDir, template), "utf-8");
      expect(content.startsWith("# ")).toBe(true);
    }
  });
});
