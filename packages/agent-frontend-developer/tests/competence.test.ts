/**
 * Competence Tests for Frontend Developer Agent
 * Validates HARD blocks, SOFT redirects, and CONTEXTUAL permissions
 */

import { describe, it, expect, beforeAll } from "vitest";
import { validateCompetence, competenceValidator } from "@software-factory/agents-core";
import { FrontendDeveloperAgent } from "../src/agent";

// Initialize agent and register competence guard
const frontendDevAgent = new FrontendDeveloperAgent();
await frontendDevAgent.initialize({
  agentId: "frontend-developer",
  projectId: "test-project",
  workingDirectory: process.cwd(),
  allowedDomains: [
    "frontend-development",
    "ui-implementation",
    "state-management",
  ],
  forbiddenActions: [],
  modelConfig: { provider: "anthropic", model: "test", temperature: 0.2, maxTokens: 1000, systemPrompt: "Test prompt" },
});

const frontendDevGuard = competenceValidator.getGuard("frontend-developer");

describe("Frontend Developer Agent - Competence Guard", () => {
  const mockContext = {
    projectId: "test-project",
    phase: "implementation" as const,
    currentArtifacts: [],
    requestingAgent: "user" as const,
    userRequest: "test request",
  };

  describe("HARD Blocks - Forbidden Actions", () => {
    const forbiddenActions = [
      "implement-api",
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
      "configure-pipeline",
      "model-threats",
      "define-testing-strategy",
    ];

    it.each(forbiddenActions)("should BLOCK %s (HARD block)", async (action) => {
      const testAction = {
        id: "test-action-id",
        agentId: "frontend-developer" as const,
        domain: "frontend-development" as any,
        type: action as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("frontend-developer", testAction, mockContext);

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
      "backend-development",
      "api-development",
      "database-design",
    ];

    it.each(disallowedDomains)("should BLOCK domain %s (HARD block)", async (domain) => {
      const testAction = {
        id: "test-action-id",
        agentId: "frontend-developer" as const,
        domain: domain as any,
        type: "architect" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("frontend-developer", testAction, mockContext);

      expect(result.allowed).toBe(false);
      expect(result.level).toBe("HARD");
    });
  });

  describe("Allowed Domains", () => {
    const allowedDomains = ["frontend-development", "ui-implementation", "state-management"];

    it.each(allowedDomains)("should ALLOW domain %s", async (domain) => {
      const testAction = {
        id: "test-action-id",
        agentId: "frontend-developer" as const,
        domain: domain as any,
        type: "architect" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("frontend-developer", testAction, mockContext);

      expect(result.allowed).toBe(true);
    });
  });

  describe("CONTEXTUAL Permissions", () => {
    it("should ALLOW review-component-design via CONTEXTUAL permission", () => {
      const testAction = {
        id: "test-action-id",
        agentId: "frontend-developer" as const,
        domain: "ui-implementation" as any,
        type: "review" as any,
        topic: "component-design",
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("frontend-developer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.reason).toContain("CONTEXTUAL_PERMISSION");
    });

    it("should ALLOW collaborate-frontend-rfc via CONTEXTUAL permission", () => {
      const testAction = {
        id: "test-action-id",
        agentId: "frontend-developer" as const,
        domain: "frontend-development" as any,
        type: "review-rfc" as any,
        topic: "frontend-development",
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("frontend-developer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
    });

    it("should ALLOW validate-css-performance via CONTEXTUAL permission", () => {
      const testAction = {
        id: "test-action-id",
        agentId: "frontend-developer" as const,
        domain: "frontend-development" as any,
        type: "validate" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("frontend-developer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
    });

    it("should ALLOW read-code-for-implementation via CONTEXTUAL permission", () => {
      const testAction = {
        id: "test-action-id",
        agentId: "frontend-developer" as const,
        domain: "frontend-development" as any,
        type: "read-code" as any,
        purpose: "implementation-context",
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("frontend-developer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
    });

    it("should ALLOW audit-frontend-implementation via CONTEXTUAL permission", () => {
      const testAction = {
        id: "test-action-id",
        agentId: "frontend-developer" as const,
        domain: "frontend-development" as any,
        type: "audit" as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("frontend-developer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
    });
  });

  describe("SOFT Redirects", () => {
    const softRedirects = [
      { domain: "frontend-development", action: "architecture-decisions", redirectTo: "tech-lead" },
      { domain: "frontend-development", action: "tech-stack-selection", redirectTo: "tech-lead" },
      { domain: "frontend-development", action: "ci-cd-configuration", redirectTo: "devops" },
      { domain: "frontend-development", action: "security-requirements", redirectTo: "security" },
      { domain: "frontend-development", action: "ux-design", redirectTo: "ux-designer" },
      { domain: "frontend-development", action: "product-prioritization", redirectTo: "product-manager" },
      { domain: "frontend-development", action: "testing-strategy", redirectTo: "qa" },
      { domain: "frontend-development", action: "api-design", redirectTo: "backend-developer" },
    ];

    it.each(softRedirects)("should SOFT redirect %s:%s to %s", async ({ domain, action, redirectTo }) => {
      const testAction = {
        id: "test-action-id",
        agentId: "frontend-developer" as const,
        domain: domain as any,
        type: action as any,
        input: {},
        expectedOutput: "markdown",
      };

      const result = validateCompetence("frontend-developer", testAction, mockContext);

      expect(result.allowed).toBe(true);
      expect(result.level).toBe("SOFT");
      expect(result.redirectTo).toBe(redirectTo);
    });
  });

  describe("Guard Registration", () => {
    it("should have guard registered in competenceValidator", () => {
      expect(frontendDevGuard).not.toBeNull();
      expect(frontendDevGuard?.agentId).toBe("frontend-developer");
      expect(frontendDevGuard?.allowedDomains).toContain("frontend-development");
      expect(frontendDevGuard?.allowedDomains).toContain("ui-implementation");
      expect(frontendDevGuard?.allowedDomains).toContain("state-management");
    });

    it("should have all required fields", () => {
      expect(frontendDevGuard?.forbiddenActions).toBeDefined();
      expect(frontendDevGuard?.contextualPermissions).toBeDefined();
      expect(frontendDevGuard?.softRedirects).toBeDefined();
      expect(frontendDevGuard?.deliverableTemplates).toBeDefined();
      expect(frontendDevGuard?.requiredApprovals).toBeDefined();
    });

    it("should have contextual permissions with required fields", () => {
      const permissions = frontendDevGuard?.contextualPermissions || [];
      expect(permissions.length).toBeGreaterThan(0);
      for (const perm of permissions) {
        expect(perm.id).toBeDefined();
        expect(perm.condition).toBeDefined();
        expect(perm.constraints).toBeDefined();
        expect(perm.description).toBeDefined();
      }
    });
  });

  describe("Deliverable Templates", () => {
    const expectedTemplates = [
      "component-spec",
      "page-spec",
      "layout-spec",
      "design-tokens-implementation",
      "state-management-spec",
      "routing-spec",
      "form-spec",
      "api-integration-spec",
      "frontend-performance-spec",
      "accessibility-implementation-spec",
      "frontend-testing-spec",
      "build-config-spec",
      "collaboration-record",
      "component-design-review",
      "frontend-implementation-audit",
    ];

    it.each(expectedTemplates)("should have template %s", (template) => {
      expect(frontendDevGuard?.deliverableTemplates).toContain(template);
    });

    it("should have 15 templates", () => {
      expect(frontendDevGuard?.deliverableTemplates).toHaveLength(15);
    });
  });

  describe("Required Approvals", () => {
    it("should require tech-lead and ux-designer approval for component-spec", () => {
      const approvals = frontendDevGuard?.requiredApprovals["component-spec"] || [];
      expect(approvals).toContain("tech-lead");
      expect(approvals).toContain("ux-designer");
    });

    it("should require ux-designer approval for page-spec", () => {
      const approvals = frontendDevGuard?.requiredApprovals["page-spec"] || [];
      expect(approvals).toContain("ux-designer");
    });

    it("should require tech-lead approval for layout-spec", () => {
      const approvals = frontendDevGuard?.requiredApprovals["layout-spec"] || [];
      expect(approvals).toContain("tech-lead");
    });

    it("should require qa approval for form-spec", () => {
      const approvals = frontendDevGuard?.requiredApprovals["form-spec"] || [];
      expect(approvals).toContain("qa");
    });

    it("should require backend-developer approval for api-integration-spec", () => {
      const approvals = frontendDevGuard?.requiredApprovals["api-integration-spec"] || [];
      expect(approvals).toContain("backend-developer");
    });
  });
});
