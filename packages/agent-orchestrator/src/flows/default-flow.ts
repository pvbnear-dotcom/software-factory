/**
 * DefaultFlow - Fluxo padrão de entrega da Software Factory
 *
 * Baseado no protocolo de colaboração do AGENTS.md:
 *
 * 1. PRODUCT MANAGER → PRD, requisitos, backlog
 * 2. UX DESIGNER → pesquisa, wireframes, design system
 * 3. TECH LEAD → arquitetura, ADRs, tech spec, stack
 * 4. PARALELO (etapa "implementation"):
 *    - DEVOPS → infra, CI/CD
 *    - BACKEND → API, banco, business logic
 *    - FRONTEND → UI, estado, integração
 *    - QA → estratégia de testes, casos de teste
 * 5. VALIDAÇÃO → quality gates, revisão de segurança
 * 6. ENTREGA → deploy checklist, release notes
 */

import {
  AgentId,
  Domain,
  Action,
  ProjectPhase,
} from "@software-factory/agents-core";
import { BaseFlow } from "./base-flow";
import { FlowStep, FlowStepDefinition, StepMode } from "../types";

export class DefaultFlow extends BaseFlow {
  constructor() {
    super();
    this.registerSteps();
  }

  private registerSteps(): void {
    // ========== 1. DISCOVERY (Product Manager) ==========
    this.registerStep({
      id: "discovery",
      name: "Descoberta e Requisitos",
      description:
        "Product Manager define PRD, user stories, backlog priorizado e visão de produto",
      phase: "discovery",
      mode: "sequential",
      agents: ["product-manager"],
      domains: [
        "product-strategy",
        "requirements-engineering",
        "backlog-management",
        "roadmap-planning",
        "metrics-kpis",
      ],
      actions: ["specify", "prioritize", "plan-roadmap", "define-kpis"],
      deliverableTemplates: [
        "product-strategy",
        "prd",
        "user-stories",
        "backlog",
        "roadmap",
        "kpi-dashboard",
      ],
      dependsOn: [],
    });

    // ========== 2. DESIGN (UX Designer) ==========
    this.registerStep({
      id: "design",
      name: "Design e Experiência do Usuário",
      description:
        "UX Designer cria pesquisa, personas, wireframes, design system e especs de acessibilidade",
      phase: "design",
      mode: "sequential",
      agents: ["ux-designer"],
      domains: [
        "ux-research",
        "ui-design",
        "design-system",
        "accessibility",
        "usability-testing",
        "design-tokens",
      ],
      actions: ["research", "design", "wireframe", "prototype", "create-design-tokens"],
      deliverableTemplates: [
        "ux-research-report",
        "user-personas",
        "wireframes",
        "design-system-spec",
        "component-spec",
        "accessibility-audit",
        "design-tokens",
        "user-flow",
        "journey-map",
      ],
      dependsOn: ["discovery"],
    });

    // ========== 3. ARCHITECTURE (Tech Lead) ==========
    this.registerStep({
      id: "architecture",
      name: "Arquitetura Técnica",
      description:
        "Tech Lead define arquitetura, ADRs, stack tecnológica, CI/CD e standards",
      phase: "architecture",
      mode: "sequential",
      agents: ["tech-lead"],
      domains: [
        "system-architecture",
        "tech-stack-selection",
        "code-standards",
        "adr",
        "performance-engineering",
        "security-engineering",
        "testing-strategy",
        "ci-cd",
      ],
      actions: ["architect", "define-stack", "write-adr", "define-coding-standards", "configure-pipeline"],
      deliverableTemplates: [
        "architecture-overview",
        "adr",
        "tech-spec",
        "coding-standards",
        "testing-strategy",
        "ci-cd-pipeline",
        "performance-budget",
        "security-threat-model",
      ],
      dependsOn: ["discovery", "design"],
    });

    // ========== 4. IMPLEMENTATION (Paralelo - múltiplos agentes) ==========
    this.registerStep({
      id: "implementation",
      name: "Implementação (Paralelo)",
      description:
        "Execução paralela de DevOps, Backend, Frontend e QA",
      phase: "implementation",
      mode: "parallel",
      agents: ["devops", "backend-developer", "frontend-developer", "qa"],
      domains: [
        "infrastructure",
        "deployment",
        "monitoring",
        "backend-development",
        "api-development",
        "database-design",
        "frontend-development",
        "ui-implementation",
        "state-management",
        "test-planning",
        "test-automation",
        "quality-gates",
      ],
      actions: [
        "configure-infrastructure",
        "configure-pipeline",
        "implement-api",
        "define-database-schema",
        "implement-business-logic",
        "implement-ui",
        "test",
        "validate",
      ],
      agentConfigs: {
        "devops": { domain: "infrastructure", action: "configure-infrastructure" },
        "backend-developer": { domain: "backend-development", action: "implement-api" },
        "frontend-developer": { domain: "frontend-development", action: "implement-ui" },
        "qa": { domain: "test-planning", action: "test" },
      },
      deliverableTemplates: [
        // DevOps
        "infrastructure-overview",
        "terraform-module",
        "ci-cd-pipeline",
        "monitoring-stack",
        "alerting-rules",
        "deployment-checklist",
        // Backend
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
        // Frontend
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
        // QA
        "test-strategy",
        "test-plan",
        "test-cases",
        "test-automation-plan",
        "unit-test-spec",
        "integration-test-spec",
        "e2e-test-spec",
        "quality-gates-config",
      ],
      dependsOn: ["architecture"],
    });

    // ========== 5. VALIDATION (QA + Security) ==========
    this.registerStep({
      id: "validation",
      name: "Validação de Qualidade e Segurança",
      description:
        "QA e Security validam quality gates, threat modeling, vulnerabilidades e compliance",
      phase: "validation",
      mode: "sequential",
      agents: ["qa", "security"],
      domains: [
        "test-planning",
        "quality-gates",
        "threat-modeling",
        "vulnerability-assessment",
        "compliance",
      ],
      actions: ["review", "validate", "test", "security-scan"],
      agentConfigs: {
        "qa": { domain: "test-planning", action: "test" },
        "security": { domain: "threat-modeling", action: "model-threats" },
      },
      deliverableTemplates: [
        "quality-gates-config",
        "test-plan",
        "security-test-plan",
        "threat-model",
        "vulnerability-assessment-report",
        "compliance-report",
        "security-audit-report",
      ],
      dependsOn: ["implementation"],
    });

    // ========== 6. DELIVERY ==========
    this.registerStep({
      id: "delivery",
      name: "Entrega e Implantação",
      description:
        "Revisão final, checklist de deploy, release notes e documentação de entrega",
      phase: "delivery",
      mode: "sequential",
      agents: ["product-manager", "tech-lead", "devops"],
      domains: ["deployment", "roadmap-planning"],
      actions: ["report", "handoff"],
      agentConfigs: {
        "product-manager": { domain: "roadmap-planning", action: "report" },
        "tech-lead": { domain: "system-architecture", action: "report" },
        "devops": { domain: "deployment", action: "handoff" },
      },
      deliverableTemplates: [
        "deployment-checklist",
        "release-notes",
        "runbook",
      ],
      dependsOn: ["validation"],
    });
  }
}
