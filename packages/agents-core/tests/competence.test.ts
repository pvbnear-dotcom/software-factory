/**
 * Competence Tests for agents-core
 * Valida a lógica central dos guards de competência (HARD, SOFT, CONTEXTUAL)
 * e a validação de configuração de guarda.
 */

import { describe, it, expect } from "vitest";
import {
  validateCompetence,
  validateGuardConfig,
  createGuardFromConfig,
  competenceValidator,
  CompetenceValidator,
  GuardResult,
  AgentId,
  Domain,
  Action,
  AgentAction,
  ExecutionContext,
} from "../src/index";

const mockContext: ExecutionContext = {
  projectId: "test-project",
  phase: "architecture",
  currentArtifacts: [],
  requestingAgent: "user",
  userRequest: "test request",
};

const makeAction = (overrides: Partial<AgentAction> = {}): AgentAction => ({
  id: "test-action-id",
  agentId: "test-agent" as AgentId,
  domain: "system-architecture" as Domain,
  type: "analyze" as Action,
  input: {},
  expectedOutput: "markdown",
  ...overrides,
});

describe("agents-core - validateGuardConfig", () => {
  it("should accept a valid guard config", () => {
    const guard = createGuardFromConfig({
      agentId: "test-agent",
      allowedDomains: ["system-architecture"],
      forbiddenActions: ["write-code"],
    });
    const result = validateGuardConfig(guard);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("should reject missing agentId", () => {
    const guard = createGuardFromConfig({
      agentId: "",
      allowedDomains: ["system-architecture"],
      forbiddenActions: [],
    });
    const result = validateGuardConfig(guard);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("agentId é obrigatório");
  });

  it("should reject empty allowedDomains", () => {
    const guard = createGuardFromConfig({
      agentId: "test-agent",
      allowedDomains: [],
      forbiddenActions: [],
    });
    const result = validateGuardConfig(guard);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("allowedDomains deve ter pelo menos um domínio");
  });

  it("should accept incomplete contextual permission without failing", () => {
    const guard = createGuardFromConfig({
      agentId: "test-agent",
      allowedDomains: ["system-architecture"],
      forbiddenActions: [],
      contextualPermissions: [
        {
          id: "perm-1",
          condition: "action.domain === 'system-architecture'",
          constraints: ["read-only"],
        },
      ],
    });
    const result = validateGuardConfig(guard);
    expect(result.valid).toBe(true);
  });
});

describe("agents-core - validateCompetence (guard logic)", () => {
  const guard = createGuardFromConfig({
    agentId: "test-agent",
    allowedDomains: ["system-architecture", "tech-stack-selection"],
    forbiddenActions: ["design-visual", "write-code"],
    contextualPermissions: [
      {
        id: "review-design-feasibility",
        condition: "action.type === 'review' && action.domain === 'ui-design'",
        constraints: ["technical-feasibility-only"],
      },
    ],
  });

  competenceValidator.registerGuard(guard);

  it("should BLOCK forbidden actions (HARD)", () => {
    const result = validateCompetence(
      "test-agent",
      makeAction({ type: "design-visual" as Action, domain: "system-architecture" as Domain }),
      mockContext
    );
    expect(result.allowed).toBe(false);
    expect(result.level).toBe("HARD");
  });

  it("should BLOCK disallowed domains (HARD) even if a contextual permission matches", () => {
    // ui-design is NOT an allowedDomain. A contextual permission exists for
    // review+ui-design, but it must NOT override the domain HARD block.
    const result = validateCompetence(
      "test-agent",
      makeAction({ type: "review" as Action, domain: "ui-design" as Domain }),
      mockContext
    );
    expect(result.allowed).toBe(false);
    expect(result.level).toBe("HARD");
  });

  it("should ALLOW actions in allowed domains (NORMAL)", () => {
    const result = validateCompetence(
      "test-agent",
      makeAction({ type: "analyze" as Action, domain: "system-architecture" as Domain }),
      mockContext
    );
    expect(result.allowed).toBe(true);
    expect(result.level).toBe("NORMAL");
  });

  it("should return AGENT_NOT_REGISTERED for unknown agent", () => {
    const result = validateCompetence(
      "unknown-agent" as AgentId,
      makeAction(),
      mockContext
    );
    expect(result.allowed).toBe(false);
    expect(result.level).toBe("HARD");
    expect(result.reason).toContain("AGENT_NOT_REGISTERED");
  });
});

describe("agents-core - CompetenceValidator registry", () => {
  const validator = new CompetenceValidator();

  it("should register and retrieve a guard", () => {
    const guard = createGuardFromConfig({
      agentId: "registry-agent",
      allowedDomains: ["system-architecture"],
      forbiddenActions: [],
    });
    validator.registerGuard(guard);
    expect(validator.getGuard("registry-agent")).toBe(guard);
    expect(validator.getRegisteredAgents()).toContain("registry-agent");
  });

  it("should return null for unregistered agent", () => {
    expect(validator.getGuard("nope-agent")).toBeNull();
  });

  it("GuardResult shape is consistent", () => {
    const result: GuardResult = { allowed: true, level: "NORMAL" };
    expect(result.allowed).toBe(true);
    expect(result.level).toBe("NORMAL");
  });
});
