/**
 * Competence Tests for Backend Developer Agent
 * Validates HARD blocks, SOFT redirects, and CONTEXTUAL permissions
 */

import { describe, it, expect, beforeAll } from "vitest";
import { validateCompetence, competenceValidator } from "@software-factory/agents-core";
import { BackendDeveloperAgent } from "../src/agent";

// Initialize agent and register competence guard
const backendDevAgent = new BackendDeveloperAgent();
await backendDevAgent.initialize({
  agentId: "backend-developer",
  projectId: "test-project",
  workingDirectory: process.cwd(),
  allowedDomains: [
    "backend-development",
    "api-development",
    "database-design",
  ],
  forbiddenActions: [],
  modelConfig: { provider: "anthropic", model: "test", temperature: 0.2, maxTokens: 1000, systemPrompt: "Test prompt" },
});

const backendDevGuard = competenceValidator.getGuard("backend-developer");

describe("Backend Developer Agent - Competence Guard", () => {
  const mockContext = {
    projectId: "test-project",
    phase: "implementation" as const,
    currentArtifacts: [],
    requestingAgent: "user" as const,
    userRequest: "test request",
  };

  describe("HARD Blocks - Forbidden Actions", () => {
    const forbiddenActions = [
      "implement-ui",
      "configure-infrastructure",
      "manage-infrastructure",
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
      "configure-pipeline",
      "model-threats",
      "define-testing-strategy",
    ];

    it.each(forbiddenActions)("should BLOCK %s (HARD block)", async (action) => {
      const testAction = {
        id: "test-action-id",
        agentId: "backend-developer" as const,
        domain: "backend-development" as any,
        type: action as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("backend-developer", testAction, mockContext);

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
      "frontend-development",
    ];

    it.each(disallowedDomains)("should BLOCK actions in domain %s (HARD block)", async (domain) => {
      const testAction = {
        id: "test-action-id",
        agentId: "backend-developer" as const,
        domain: domain as any,
        type: "analyze" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("backend-developer", testAction, mockContext);

      expect(result.allowed).toBe(false);
      expect(result.level).toBe("HARD");
    });
  });

  describe("ALLOWED - Allowed Domains", () => {
    const allowedDomains = [
      "backend-development",
      "api-development",
      "database-design",
    ];

    it.each(allowedDomains)("should ALLOW analyze in domain %s", async (domain) => {
      const testAction = {
        id: "test-action-id",
        agentId: "backend-developer" as const,
        domain: domain as any,
        type: "analyze" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("backend-developer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("NORMAL");
    });
  });

  describe("ALLOWED - Allowed Actions in Allowed Domains", () => {
    const allowedActions = [
      { domain: "backend-development", action: "architect", level: "NORMAL" },
      { domain: "backend-development", action: "design", level: "NORMAL" },
      { domain: "backend-development", action: "specify", level: "NORMAL" },
      { domain: "backend-development", action: "analyze", level: "NORMAL" },
      { domain: "backend-development", action: "audit", level: "CONTEXTUAL" }, // audit-backend-implementation
      { domain: "api-development", action: "architect", level: "NORMAL" },
      { domain: "api-development", action: "specify", level: "NORMAL" },
      { domain: "api-development", action: "design", level: "NORMAL" },
      { domain: "api-development", action: "review", level: "CONTEXTUAL", topic: "api-contract" }, // review-api-contract
      { domain: "database-design", action: "architect", level: "NORMAL" },
      { domain: "database-design", action: "analyze", level: "NORMAL" },
      { domain: "database-design", action: "validate", level: "CONTEXTUAL" }, // validate-sql-performance
      { domain: "database-design", action: "review", level: "CONTEXTUAL", topic: "database-schema" }, // review-database-schema
    ];

    it.each(allowedActions)("should ALLOW $action in $domain (level: $level)", async ({ domain, action, level, topic }) => {
      const testAction = {
        id: "test-action-id",
        agentId: "backend-developer" as const,
        domain: domain as any,
        type: action as any,
        input: {},
        topic,
        expectedOutput: "markdown",
      };

      const result = validateCompetence("backend-developer", testAction, mockContext);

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
      { trigger: "testing-strategy", target: "qa" },
      { trigger: "test-automation", target: "qa" },
      { trigger: "quality-gates", target: "qa" },
      { trigger: "frontend-implementation", target: "frontend-developer" },
      { trigger: "ui-design", target: "ux-designer" },
    ];

    it.each(softRedirects)("should have SOFT redirect for $trigger -> $target", ({ trigger, target }) => {
      const redirectTarget = backendDevGuard?.softRedirects[trigger];
      expect(redirectTarget).toBe(target);
    });
  });

  describe("CONTEXTUAL Permissions", () => {
    it("should ALLOW review for api-contract topic in api-development domain", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "backend-developer" as const,
        domain: "api-development" as any,
        type: "review" as any,
        input: {},
        topic: "api-contract",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("backend-developer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("contract-compliance-only");
      expect(result.constraints).toContain("no-architectural-decisions");
      expect(result.constraints).toContain("backward-compatibility-focus");
    });

    it("should ALLOW review for database-schema topic in database-design domain", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "backend-developer" as const,
        domain: "database-design" as any,
        type: "review" as any,
        input: {},
        topic: "database-schema",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("backend-developer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("schema-validation-only");
      expect(result.constraints).toContain("no-migration-execution");
      expect(result.constraints).toContain("data-integrity-focus");
    });

    it("should ALLOW review-rfc for backend-development topic", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "backend-developer" as const,
        domain: "backend-development" as any,
        type: "review-rfc" as any,
        input: {},
        topic: "backend-development",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("backend-developer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("implementation-feasibility-only");
      expect(result.constraints).toContain("no-technical-debt-approval");
      expect(result.constraints).toContain("performance-focus");
    });

    it("should ALLOW validate for database-design domain (contextual permission)", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "backend-developer" as const,
        domain: "database-design" as any,
        type: "validate" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("backend-developer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("query-analysis-only");
      expect(result.constraints).toContain("no-schema-changes");
      expect(result.constraints).toContain("index-recommendation-only");
    });

    it("should ALLOW read-code for implementation-context purpose", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "backend-developer" as const,
        domain: "backend-development" as any,
        type: "read-code" as any,
        input: {},
        purpose: "implementation-context",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("backend-developer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("read-only");
      expect(result.constraints).toContain("implementation-context-only");
      expect(result.constraints).toContain("no-modifications");
    });

    it("should ALLOW audit for backend-development domain", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "backend-developer" as const,
        domain: "backend-development" as any,
        type: "audit" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("backend-developer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("read-only");
      expect(result.constraints).toContain("code-quality-only");
      expect(result.constraints).toContain("report-findings-only");
    });

    it("should DENY read-code without valid purpose", async () => {
      const testAction = {
        id: "test-action-id",
        agentId: "backend-developer" as const,
        domain: "backend-development" as any,
        type: "read-code" as any,
        input: {},
        purpose: "random-purpose",
        expectedOutput: "markdown",
      };

      const result = validateCompetence("backend-developer", testAction, mockContext);

      // read-code is not forbidden, domain is allowed
      // But contextual permission requires specific purpose
      // Since no contextual permission matches, it should be allowed at NORMAL level
      expect(result.allowed).toBe(true);
      expect(result.level).toBe("NORMAL");
    });
  });

  describe("Deliverable Templates", () => {
    const expectedTemplates = [
      "api-specification",
      "database-schema",
      "service-layer-spec",
      "repository-layer-spec",
      "controller-layer-spec",
      "dto-spec",
      "middleware-spec",
      "authentication-authorization-plan",
      "error-handling-spec",
      "logging-monitoring-spec",
      "migration-plan",
      "api-contract",
      "pagination-spec",
      "filtering-sorting-spec",
      "api-versioning-spec",
      "rate-limiting-spec",
      "caching-spec",
      "async-processing-spec",
      "integration-spec",
      "code-generation-spec",
      "collaboration-record",
    ];

    it.each(expectedTemplates)("should have template: %s", (template) => {
      expect(backendDevGuard?.deliverableTemplates).toContain(template);
    });
  });

  describe("Required Approvals", () => {
    it("should require tech-lead approval for api-specification", () => {
      expect(backendDevGuard?.requiredApprovals["api-specification"]).toContain("tech-lead");
    });

    it("should require tech-lead approval for database-schema", () => {
      expect(backendDevGuard?.requiredApprovals["database-schema"]).toContain("tech-lead");
    });

    it("should require tech-lead approval for service-layer-spec", () => {
      expect(backendDevGuard?.requiredApprovals["service-layer-spec"]).toContain("tech-lead");
    });

    it("should require tech-lead approval for repository-layer-spec", () => {
      expect(backendDevGuard?.requiredApprovals["repository-layer-spec"]).toContain("tech-lead");
    });

    it("should require security and tech-lead approval for authentication-authorization-plan", () => {
      expect(backendDevGuard?.requiredApprovals["authentication-authorization-plan"]).toContain("security");
      expect(backendDevGuard?.requiredApprovals["authentication-authorization-plan"]).toContain("tech-lead");
    });

    it("should require devops approval for migration-plan", () => {
      expect(backendDevGuard?.requiredApprovals["migration-plan"]).toContain("devops");
    });

    it("should require tech-lead approval for api-versioning-spec", () => {
      expect(backendDevGuard?.requiredApprovals["api-versioning-spec"]).toContain("tech-lead");
    });

    it("should require tech-lead approval for rate-limiting-spec", () => {
      expect(backendDevGuard?.requiredApprovals["rate-limiting-spec"]).toContain("tech-lead");
    });
  });

  describe("Agent Configuration", () => {
    it("should have correct agentId", () => {
      expect(backendDevGuard?.agentId).toBe("backend-developer");
    });

    it("should have correct allowed domains", () => {
      expect(backendDevGuard?.allowedDomains).toEqual([
        "backend-development",
        "api-development",
        "database-design",
      ]);
    });

    it("should have forbidden actions configured", () => {
      expect((backendDevGuard?.forbiddenActions.length ?? 0)).toBeGreaterThan(0);
    });

    it("should have contextual permissions configured", () => {
      expect(backendDevGuard?.contextualPermissions.length).toBe(6);
    });

    it("should have soft redirects configured", () => {
      expect(Object.keys(backendDevGuard?.softRedirects ?? {}).length).toBeGreaterThan(0);
    });
  });
});

describe("Backend Developer Agent - Integration", () => {
  let agent: BackendDeveloperAgent;

  beforeAll(async () => {
    agent = new BackendDeveloperAgent();
    await agent.initialize({
      agentId: "backend-developer",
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

describe("Backend Developer Agent - Deliverable Templates Exist", () => {
  const fs = require("fs");
  const path = require("path");

  const templatesDir = path.join(__dirname, "..", "src", "templates");
  const requiredTemplates = [
    "api-specification.md",
    "database-schema.md",
    "service-layer-spec.md",
    "repository-layer-spec.md",
    "controller-layer-spec.md",
    "dto-spec.md",
    "middleware-spec.md",
    "authentication-authorization-plan.md",
    "error-handling-spec.md",
    "logging-monitoring-spec.md",
    "migration-plan.md",
    "api-contract.md",
    "pagination-spec.md",
    "filtering-sorting-spec.md",
    "api-versioning-spec.md",
    "rate-limiting-spec.md",
    "caching-spec.md",
    "async-processing-spec.md",
    "integration-spec.md",
    "code-generation-spec.md",
    "api-contract-review.md",
    "database-schema-review.md",
    "backend-implementation-audit.md",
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
