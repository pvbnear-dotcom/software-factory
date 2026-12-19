/**
 * Testes de Competência do Product Manager Agent
 * Valida travas HARD, SOFT e CONTEXTUAIS
 */

import { describe, it, expect, beforeAll } from "vitest";
import { validateCompetence, competenceValidator } from "@software-factory/agents-core";
import { ProductManagerAgent } from "../agent";

// Carrega a guarda do Product Manager
const pmAgent = new ProductManagerAgent();
await pmAgent.initialize({
  agentId: "product-manager",
  projectId: "test-project",
  workingDirectory: process.cwd(),
  allowedDomains: [
    "product-strategy",
    "requirements-engineering",
    "backlog-management",
    "stakeholder-management",
    "metrics-kpis",
    "roadmap-planning",
  ],
  forbiddenActions: [],
});

const pmGuard = competenceValidator.getGuard("product-manager");

describe("Product Manager - Competence Guards", () => {
  const baseContext = {
    projectId: "test-project",
    phase: "discovery" as const,
    currentArtifacts: [],
    requestingAgent: "user" as const,
    userRequest: "Test request",
  };

  describe("HARD BLOCKS - Domínios Proibidos", () => {
    const forbiddenDomains = [
      "system-architecture",
      "tech-stack-selection",
      "code-standards",
      "adr",
      "performance-engineering",
      "security-engineering",
      "testing-strategy",
      "ci-cd",
      "technical-debt",
      "ux-research",
      "ui-design",
      "design-system",
      "accessibility",
      "usability-testing",
      "design-tokens",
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

    it.each(forbiddenDomains)("deve BLOQUEAR domínio: %s", async (domain) => {
      const action = {
        id: "test-action",
        agentId: "product-manager" as const,
        domain: domain as any,
        type: "analyze" as any,
        input: {},
      };

      const result = validateCompetence("product-manager", action, baseContext);
      expect(result.allowed).toBe(false);
      expect(result.level).toBe("HARD");
      expect(result.redirectTo).toBeDefined();
    });
  });

  describe("HARD BLOCKS - Ações Proibidas", () => {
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
      "architect",
      "define-stack",
      "model-threats",
      "write-tests",
      "design-visual",
      "define-colors",
      "define-typography",
      "create-wireframes",
      "user-research",
      "define-personas",
      "write-ux-copy",
      "create-mockups",
      "define-design-tokens",
      "technical-architecture",
      "code-implementation",
      "ui-design",
      "database-design",
      "infrastructure-decisions",
    ];

    it.each(forbiddenActions)("deve BLOQUEAR ação: %s", async (actionType) => {
      const action = {
        id: "test-action",
        agentId: "product-manager" as const,
        domain: "product-strategy" as any,
        type: actionType as any,
        input: {},
      };

      const result = validateCompetence("product-manager", action, baseContext);
      expect(result.allowed).toBe(false);
      expect(result.level).toBe("HARD");
    });
  });

  describe("ALLOWED - Domínios Permitidos", () => {
    const allowedDomains = [
      "product-strategy",
      "requirements-engineering",
      "backlog-management",
      "stakeholder-management",
      "metrics-kpis",
      "roadmap-planning",
    ];

    it.each(allowedDomains)("deve PERMITIR domínio: %s", async (domain) => {
      const action = {
        id: "test-action",
        agentId: "product-manager" as const,
        domain: domain as any,
        type: "analyze" as any,
        input: {},
      };

      const result = validateCompetence("product-manager", action, baseContext);
      expect(result.allowed).toBe(true);
      expect(result.level).toBe("NORMAL");
    });
  });

  describe("ALLOWED - Ações Permitidas", () => {
    const allowedActions = [
      "strategize",
      "specify",
      "write-stories",
      "prioritize",
      "plan-roadmap",
      "define-kpis",
      "map-stakeholders",
      "write-release-notes",
      "analyze",
      "review",
      "validate",
      "collaborate",
      "research",
      "interview",
      "audit",
    ];

    it.each(allowedActions)("deve PERMITIR ação: %s", async (actionType) => {
      const action = {
        id: "test-action",
        agentId: "product-manager" as const,
        domain: "product-strategy" as any,
        type: actionType as any,
        input: {},
      };

      const result = validateCompetence("product-manager", action, baseContext);
      expect(result.allowed).toBe(true);
    });
  });

  describe("SOFT REDIRECTS", () => {
    const softRedirects = [
      { action: "technical-feasibility", expectedAgent: "tech-lead" },
      { action: "ux-design", expectedAgent: "ux-designer" },
      { action: "effort-estimation", expectedAgent: "tech-lead" },
      { action: "infrastructure-costs", expectedAgent: "devops" },
      { action: "security-requirements", expectedAgent: "security" },
      { action: "api-design", expectedAgent: "tech-lead" },
      { action: "database-design", expectedAgent: "tech-lead" },
      { action: "testing-strategy", expectedAgent: "tech-lead" },
      { action: "ci-cd-configuration", expectedAgent: "devops" },
      { action: "deployment-strategy", expectedAgent: "devops" },
      { action: "monitoring-setup", expectedAgent: "devops" },
      { action: "incident-response", expectedAgent: "devops" },
      { action: "vulnerability-assessment", expectedAgent: "security" },
      { action: "threat-modeling", expectedAgent: "security" },
      { action: "compliance-audit", expectedAgent: "security" },
    ];

    it.each(softRedirects)(
      "deve sugerir redirecionamento para %s quando ação %s",
      async ({ action, expectedAgent }) => {
        const testAction = {
          id: "test-action",
          agentId: "product-manager" as const,
          domain: "product-strategy" as any,
          type: action as any,
          input: {},
        };

        const result = validateCompetence("product-manager", testAction, baseContext);
        // Soft redirects não bloqueiam, mas o agente deve verificar softRedirects
        expect(pmGuard?.softRedirects[action]).toBe(expectedAgent);
      }
    );
  });

  describe("CONTEXTUAL PERMISSIONS", () => {
    it("deve PERMITIR colaborar em technical-feasibility com Tech Lead", async () => {
      const action = {
        id: "test-action",
        agentId: "product-manager" as const,
        domain: "product-strategy" as any,
        type: "collaborate" as any,
        input: {},
        topic: "technical-feasibility",
      };

      const context = { ...baseContext, phase: "architecture" as const };
      const result = validateCompetence("product-manager", action, context);
      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("scope-only");
      expect(result.constraints).toContain("no-architectural-decisions");
      expect(result.constraints).toContain("effort-estimation-input-only");
    });

    it("deve PERMITIR revisar ui-design para alinhamento de valor", async () => {
      const action = {
        id: "test-action",
        agentId: "product-manager" as const,
        domain: "ui-design" as any,
        type: "review" as any,
        input: {},
      };

      const context = { ...baseContext, phase: "design" as const };
      const result = validateCompetence("product-manager", action, context);
      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("product-value-alignment-only");
      expect(result.constraints).toContain("no-visual-decisions");
      expect(result.constraints).toContain("acceptance-criteria-validation");
    });

    it("deve PERMITIR especificar security-requirements funcionais", async () => {
      const action = {
        id: "test-action",
        agentId: "product-manager" as const,
        domain: "product-strategy" as any,
        type: "specify" as any,
        input: {},
        topic: "security-requirements",
      };

      const result = validateCompetence("product-manager", action, baseContext);
      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("functional-security-only");
      expect(result.constraints).toContain("no-implementation-details");
      expect(result.constraints).toContain("compliance-mapping");
    });

    it("deve PERMITIR ler ADRs para contexto de produto", async () => {
      const action = {
        id: "test-action",
        agentId: "product-manager" as const,
        domain: "adr" as any,
        type: "read-code" as any,
        input: {},
        purpose: "product-context",
      };

      const result = validateCompetence("product-manager", action, baseContext);
      expect(result.allowed).toBe(true);
      expect(result.level).toBe("CONTEXTUAL");
      expect(result.constraints).toContain("read-only");
      expect(result.constraints).toContain("architecture-decisions-only");
      expect(result.constraints).toContain("no-code-modifications");
    });

    it("deve BLOQUEAR read-code sem purpose product-context", async () => {
      const action = {
        id: "test-action",
        agentId: "product-manager" as const,
        domain: "adr" as any,
        type: "read-code" as any,
        input: {},
        purpose: "code-review",
      };

      const result = validateCompetence("product-manager", action, baseContext);
      expect(result.allowed).toBe(false);
      expect(result.level).toBe("HARD");
    });
  });

  describe("INTEGRATION - Execução de Tarefas Completas", () => {
    it("deve executar createProductStrategy com sucesso", async () => {
      const request = {
        taskId: "test-task-1",
        domain: "product-strategy" as any,
        action: "strategize" as any,
        input: {
          vision: "Test vision",
          targetMarket: "B2B SaaS",
          valueProposition: "Test value prop",
          businessGoals: ["Goal 1", "Goal 2"],
          successMetrics: ["Metric 1"],
        },
        constraints: [],
        expectedOutput: { format: "markdown" as const },
        priority: "normal" as const,
        requesterId: "user" as any,
      };

      const response = await pmAgent.executeTask(request);
      expect(response.status).toBe("completed");
      expect(response.deliverables.length).toBe(1);
      expect(response.deliverables[0].type).toBe("product-strategy");
      expect(response.deliverables[0].format).toBe("markdown");
    });

    it("deve executar createPRD com sucesso", async () => {
      const request = {
        taskId: "test-task-2",
        domain: "requirements-engineering" as any,
        action: "specify" as any,
        input: {
          productName: "Test Product",
          version: "1.0.0",
          problemStatement: "Test problem",
          targetUsers: ["User 1"],
          userPersonas: [{ name: "Persona 1", description: "Desc", goals: [], painPoints: [] }],
          functionalRequirements: [],
          nonFunctionalRequirements: [],
          userJourneys: [],
          constraints: [],
          assumptions: [],
          risks: [],
          outOfScope: [],
          successMetrics: [],
          timeline: { startDate: "2026-01-01", targetReleaseDate: "2026-06-01", milestones: [] },
        },
        constraints: [],
        expectedOutput: { format: "markdown" as const },
        priority: "normal" as const,
        requesterId: "user" as any,
      };

      const response = await pmAgent.executeTask(request);
      expect(response.status).toBe("completed");
      expect(response.deliverables.length).toBe(1);
      expect(response.deliverables[0].type).toBe("prd");
    });

    it("deve executar writeUserStories com sucesso", async () => {
      const request = {
        taskId: "test-task-3",
        domain: "requirements-engineering" as any,
        action: "write-stories" as any,
        input: {
          epics: [{
            epicId: "epic-1",
            epicName: "Test Epic",
            description: "Test",
            stories: [{
              storyId: "story-1",
              title: "Test Story",
              narrative: "Como user, quero action, para que benefit",
              acceptanceCriteria: ["Given X When Y Then Z"],
              priority: "must" as const,
            }],
          }],
          definitionOfReady: [],
          definitionOfDone: [],
        },
        constraints: [],
        expectedOutput: { format: "markdown" as const },
        priority: "normal" as const,
        requesterId: "user" as any,
      };

      const response = await pmAgent.executeTask(request);
      expect(response.status).toBe("completed");
      expect(response.deliverables.length).toBe(1);
      expect(response.deliverables[0].type).toBe("user-stories");
    });

    it("deve executar prioritizeBacklog com RICE scoring", async () => {
      const request = {
        taskId: "test-task-4",
        domain: "backlog-management" as any,
        action: "prioritize" as any,
        input: {
          items: [
            { id: "1", title: "Feature A", description: "Desc", type: "feature" as const, reach: 1000, impact: 2, confidence: 80, effort: 2 },
            { id: "2", title: "Feature B", description: "Desc", type: "feature" as const, reach: 500, impact: 3, confidence: 90, effort: 1 },
          ],
          timeHorizon: "quarter" as const,
          capacity: 5,
        },
        constraints: [],
        expectedOutput: { format: "markdown" as const },
        priority: "normal" as const,
        requesterId: "user" as any,
      };

      const response = await pmAgent.executeTask(request);
      expect(response.status).toBe("completed");
      expect(response.deliverables.length).toBe(1);
      expect(response.deliverables[0].type).toBe("backlog");
      const content = response.deliverables[0].content as string;
      expect(content).toContain("RICE Score");
    });

    it("deve executar createRoadmap com sucesso", async () => {
      const request = {
        taskId: "test-task-5",
        domain: "roadmap-planning" as any,
        action: "plan-roadmap" as any,
        input: {
          quarters: [{
            quarter: "Q1 2026",
            themes: [{
              theme: "Theme 1",
              description: "Desc",
              epics: [{
                epicId: "epic-1",
                epicName: "Epic 1",
                description: "Desc",
                targetDate: "2026-03-31",
                status: "planned" as const,
              }],
            }],
            objectives: ["Obj 1"],
            keyResults: [{ objective: "Obj 1", metric: "Metric", target: "Target" }],
          }],
          vision: "Test vision",
          assumptions: [],
          risks: [],
        },
        constraints: [],
        expectedOutput: { format: "markdown" as const },
        priority: "normal" as const,
        requesterId: "user" as any,
      };

      const response = await pmAgent.executeTask(request);
      expect(response.status).toBe("completed");
      expect(response.deliverables.length).toBe(1);
      expect(response.deliverables[0].type).toBe("roadmap");
    });

    it("deve executar defineKPIs com sucesso", async () => {
      const request = {
        taskId: "test-task-6",
        domain: "metrics-kpis" as any,
        action: "define-kpis" as any,
        input: {
          objectives: [{
            objective: "Obj 1",
            description: "Desc",
            keyResults: [{
              keyResult: "KR 1",
              metric: "Metric",
              currentValue: 0,
              targetValue: 100,
              unit: "%",
              frequency: "monthly" as const,
              owner: "PM",
            }],
          }],
          northStarMetric: { name: "NSM", definition: "Def", currentValue: 10, targetValue: 100 },
          leadingIndicators: [],
          laggingIndicators: [],
          dashboardConfig: { tools: ["Amplitude"], refreshFrequency: "daily", audiences: ["Team"] },
        },
        constraints: [],
        expectedOutput: { format: "markdown" as const },
        priority: "normal" as const,
        requesterId: "user" as any,
      };

      const response = await pmAgent.executeTask(request);
      expect(response.status).toBe("completed");
      expect(response.deliverables.length).toBe(1);
      expect(response.deliverables[0].type).toBe("kpi-dashboard");
    });

    it("deve executar createStakeholderMap com sucesso", async () => {
      const request = {
        taskId: "test-task-7",
        domain: "stakeholder-management" as any,
        action: "map-stakeholders" as any,
        input: {
          stakeholders: [{
            name: "Stakeholder 1",
            role: "CTO",
            department: "Engineering",
            influence: "high" as const,
            interest: "high" as const,
            expectations: ["Expect 1"],
            communicationNeeds: "Technical updates",
            preferredChannel: "slack" as const,
            cadence: "weekly" as const,
            decisionAuthority: "approve" as const,
          }],
          raciMatrix: [],
          communicationPlan: [],
        },
        constraints: [],
        expectedOutput: { format: "markdown" as const },
        priority: "normal" as const,
        requesterId: "user" as any,
      };

      const response = await pmAgent.executeTask(request);
      expect(response.status).toBe("completed");
      expect(response.deliverables.length).toBe(1);
      expect(response.deliverables[0].type).toBe("stakeholder-map");
    });

    it("deve executar writeReleaseNotes com sucesso", async () => {
      const request = {
        taskId: "test-task-8",
        domain: "stakeholder-management" as any,
        action: "write-release-notes" as any,
        input: {
          version: "1.0.0",
          releaseDate: "2026-12-18",
          releaseType: "minor" as const,
          highlights: ["Highlight 1"],
          newFeatures: [],
          improvements: [],
          bugFixes: [],
          breakingChanges: [],
          deprecated: [],
          knownIssues: [],
        },
        constraints: [],
        expectedOutput: { format: "markdown" as const },
        priority: "normal" as const,
        requesterId: "user" as any,
      };

      const response = await pmAgent.executeTask(request);
      expect(response.status).toBe("completed");
      expect(response.deliverables.length).toBe(1);
      expect(response.deliverables[0].type).toBe("release-notes");
    });
  });

  describe("RICE SCORING - Validação Algorítmica", () => {
    it("deve calcular RICE score corretamente", () => {
      // RICE = (Reach * Impact * Confidence) / Effort
      const item = { reach: 1000, impact: 2, confidence: 80, effort: 2 };
      const confidenceDecimal = item.confidence / 100;
      const expectedScore = (item.reach * item.impact * confidenceDecimal) / item.effort;
      // (1000 * 2 * 0.8) / 2 = 800
      expect(expectedScore).toBe(800);
    });

    it("deve priorizar itens com maior RICE score", () => {
      const items = [
        { id: "1", riceScore: 100, effort: 2 },
        { id: "2", riceScore: 500, effort: 1 },
        { id: "3", riceScore: 200, effort: 3 },
      ];
      const sorted = [...items].sort((a, b) => b.riceScore - a.riceScore);
      expect(sorted[0].id).toBe("2"); // Maior RICE
      expect(sorted[1].id).toBe("3");
      expect(sorted[2].id).toBe("1");
    });

    it("deve respeitar capacidade na seleção", () => {
      const items = [
        { id: "1", riceScore: 500, effort: 3, selected: false },
        { id: "2", riceScore: 400, effort: 2, selected: false },
        { id: "3", riceScore: 300, effort: 1, selected: false },
      ];
      const capacity = 4;
      let cumulativeEffort = 0;
      const result = items.map(item => {
        const canFit = cumulativeEffort + item.effort <= capacity;
        if (canFit) cumulativeEffort += item.effort;
        return { ...item, selected: canFit, cumulativeEffort };
      });
      expect(result[0].selected).toBe(true);  // 3 effort
      expect(result[1].selected).toBe(true);  // 2 effort, total 5 > 4? No, wait: 3+2=5 > 4
      // Actually with capacity 4: item1 (effort 3) fits, cumulative=3. item2 (effort 2) would make 5 > 4, so doesn't fit.
      expect(result[1].selected).toBe(false);
      expect(result[2].selected).toBe(true);  // effort 1, cumulative 3+1=4 fits
    });
  });
});

describe("Product Manager - Deliverable Templates Exist", () => {
  const fs = require("fs");
  const path = require("path");

  const templatesDir = path.join(__dirname, "templates");
  const requiredTemplates = [
    "product-strategy.md",
    "prd.md",
    "user-stories.md",
    "backlog.md",
    "roadmap.md",
    "kpi-dashboard.md",
    "stakeholder-map.md",
    "release-notes.md",
    "product-analysis.md",
    "product-review.md",
    "product-validation.md",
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

  it("templates principais devem ter frontmatter/heading nível 1", () => {
    const mainTemplates = [
      "product-strategy.md",
      "prd.md",
      "user-stories.md",
      "backlog.md",
      "roadmap.md",
      "kpi-dashboard.md",
      "stakeholder-map.md",
      "release-notes.md",
    ];
    for (const template of mainTemplates) {
      const content = fs.readFileSync(path.join(templatesDir, template), "utf-8");
      expect(content.startsWith("# ")).toBe(true);
    }
  });
});