/**
 * Registro e Descoberta de Agentes da Software Factory
 * Centraliza metadados, guardas de competência e mapeamento domínio → agente
 */

import {
  AgentId,
  Domain,
  Action,
  CompetenceGuard,
  DOMAIN_TO_AGENT,
} from "./types";
import { AgentMetadata } from "./interfaces/agent-communication";
import { competenceValidator, CompetenceValidator } from "./guards/competence-guard";

/**
 * Metadados de todos os agentes registrados na factory
 */
export const AGENT_REGISTRY: Record<AgentId, AgentMetadata> = {
  "ux-designer": {
    id: "ux-designer",
    name: "UX Designer",
    version: "1.0.0",
    description: "Especialista em experiência do usuário, design de interface, design system e acessibilidade",
    allowedDomains: [
      "ux-research",
      "ui-design",
      "design-system",
      "accessibility",
      "usability-testing",
      "design-tokens",
    ],
    forbiddenActions: [
      "write-code",
      "implement-api",
      "implement-ui",
      "configure-infrastructure",
      "define-database-schema",
      "define-api-contracts",
      "implement-business-logic",
      "manage-infrastructure",
    ],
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
      "heuristic-evaluation",
    ],
    requiredApprovals: {
      "design-system-spec": ["tech-lead"],
      "component-spec": ["tech-lead"],
    },
  },
  "tech-lead": {
    id: "tech-lead",
    name: "Tech Lead",
    version: "1.0.0",
    description: "Especialista em arquitetura técnica, decisões de engenharia, qualidade de código e mentoria",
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
    forbiddenActions: [
      "design-visual",
      "define-colors",
      "define-typography",
      "create-wireframes",
      "user-research",
      "define-personas",
      "prioritize-backlog",
      "manage-stakeholders",
    ],
    deliverableTemplates: [
      "architecture-overview",
      "adr",
      "tech-spec",
      "coding-standards",
      "testing-strategy",
      "ci-cd-pipeline",
      "performance-budget",
      "security-threat-model",
      "tech-debt-register",
    ],
    requiredApprovals: {
      "architecture-overview": [],
      "adr": [],
      "tech-spec": [],
    },
  },
  "product-manager": {
    id: "product-manager",
    name: "Product Manager",
    version: "1.0.0",
    description: "Especialista em estratégia de produto, requirements engineering, backlog management, roadmap planning, métricas e stakeholder management",
    allowedDomains: [
      "product-strategy",
      "requirements-engineering",
      "backlog-management",
      "stakeholder-management",
      "metrics-kpis",
      "roadmap-planning",
    ],
    forbiddenActions: [
      "technical-architecture",
      "code-implementation",
      "ui-design",
      "database-design",
      "infrastructure-decisions",
    ] as unknown as Action[],
    softRedirects: {
      "technical-feasibility": "tech-lead",
      "ux-design": "ux-designer",
      "effort-estimation": "tech-lead",
      "infrastructure-costs": "devops",
      "security-requirements": "security",
      "api-design": "tech-lead",
      "database-design": "tech-lead",
      "testing-strategy": "tech-lead",
      "ci-cd-configuration": "devops",
      "deployment-strategy": "devops",
      "monitoring-setup": "devops",
      "incident-response": "devops",
      "vulnerability-assessment": "security",
      "threat-modeling": "security",
      "compliance-audit": "security",
    },
    contextualPermissions: [
      {
        id: "validate-tech-feasibility",
        condition: "action.type === 'collaborate' && action.topic === 'technical-feasibility'",
        constraints: ["scope-only", "no-architectural-decisions", "effort-estimation-input-only"],
        description: "Permite colaborar com Tech Lead para validar viabilidade técnica de features",
      },
      {
        id: "review-ux-alignment",
        condition: "action.type === 'review' && action.domain === 'ui-design'",
        constraints: ["product-value-alignment-only", "no-visual-decisions", "acceptance-criteria-validation"],
        description: "Permite revisar designs do UX Designer para validar alinhamento com valor de produto",
      },
      {
        id: "define-security-requirements",
        condition: "action.type === 'specify' && action.topic === 'security-requirements'",
        constraints: ["functional-security-only", "no-implementation-details", "compliance-mapping"],
        description: "Permite definir requisitos de segurança funcionais",
      },
      {
        id: "read-adr-for-context",
        condition: "action.type === 'read-code' && action.purpose === 'product-context'",
        constraints: ["read-only", "architecture-decisions-only", "no-code-modifications"],
        description: "Permite ler ADRs para entender constraints técnicos que impactam produto",
      },
    ],
    deliverableTemplates: [
      "product-strategy",
      "prd",
      "user-stories",
      "backlog",
      "roadmap",
      "kpi-dashboard",
      "stakeholder-map",
      "release-notes",
    ],
    requiredApprovals: {
      "product-strategy": ["tech-lead"],
      "prd": ["tech-lead", "ux-designer"],
      "roadmap": ["tech-lead"],
    },
  },
  "devops": {
    id: "devops",
    name: "DevOps",
    version: "1.0.0",
    description: "Especialista em infraestrutura, deployment, observabilidade, incident response e platform engineering",
    allowedDomains: [
      "infrastructure",
      "deployment",
      "monitoring",
      "incident-response",
    ],
    forbiddenActions: [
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
    ],
    deliverableTemplates: [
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
    ],
    requiredApprovals: {
      "infrastructure-overview": ["tech-lead"],
      "terraform-module": ["tech-lead"],
      "ci-cd-pipeline": ["tech-lead"],
      "monitoring-stack": ["tech-lead"],
      "alerting-rules": ["tech-lead", "security"],
      "disaster-recovery-plan": ["tech-lead", "security"],
      "runbook": [],
    },
  },
  "qa": {
    id: "qa",
    name: "QA",
    version: "1.0.0",
    description: "Especialista em planejamento de testes, automação de testes, quality gates e garantia de qualidade de software",
    allowedDomains: [
      "test-planning",
      "test-automation",
      "quality-gates",
    ],
    forbiddenActions: [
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
      "architect",
      "define-stack",
      "model-threats",
    ],
    deliverableTemplates: [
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
    ],
    requiredApprovals: {
      "test-strategy": ["tech-lead"],
      "test-plan": ["tech-lead"],
      "test-automation-plan": ["tech-lead"],
      "quality-gates-config": ["tech-lead", "devops"],
      "performance-test-plan": ["tech-lead"],
      "security-test-plan": ["security"],
    },
  },
  "security": {
    id: "security",
    name: "Security",
    version: "1.0.0",
    description: "Especialista em segurança de aplicações, modelagem de ameaças, avaliação de vulnerabilidades, compliance e hardening de infraestrutura",
    allowedDomains: [
      "threat-modeling",
      "vulnerability-assessment",
      "compliance",
    ],
    forbiddenActions: [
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
    ],
    deliverableTemplates: [
      "threat-model",
      "vulnerability-assessment-report",
      "security-audit-report",
      "compliance-report",
      "security-hardening-checklist",
      "security-test-plan",
      "secrets-management-plan",
      "penetration-test-plan",
    ],
    requiredApprovals: {
      "threat-model": ["tech-lead"],
      "vulnerability-assessment-report": ["tech-lead", "devops"],
      "compliance-report": ["product-manager", "tech-lead"],
      "security-hardening-checklist": ["devops"],
      "security-test-plan": ["qa", "tech-lead"],
      "penetration-test-plan": ["tech-lead"],
    },
  },
  "backend-developer": {
    id: "backend-developer",
    name: "Backend Developer",
    version: "1.0.0",
    description: "Especialista em desenvolvimento backend, APIs REST/GraphQL, banco de dados relacional e NoSQL, lógica de negócio e camadas de serviço",
    allowedDomains: [
      "backend-development",
      "api-development",
      "database-design",
    ],
    forbiddenActions: [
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
    ],
    deliverableTemplates: [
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
    ],
    requiredApprovals: {
      "api-specification": ["tech-lead"],
      "database-schema": ["tech-lead"],
      "service-layer-spec": ["tech-lead"],
      "repository-layer-spec": ["tech-lead"],
      "authentication-authorization-plan": ["security", "tech-lead"],
      "migration-plan": ["devops"],
      "api-versioning-spec": ["tech-lead"],
      "rate-limiting-spec": ["tech-lead"],
    },
  },
  "frontend-developer": {
    id: "frontend-developer",
    name: "Frontend Developer",
    version: "1.0.0",
    description: "Especialista em implementação frontend, interfaces de usuário, gerenciamento de estado e integração com APIs do lado do cliente",
    allowedDomains: [
      "frontend-development",
      "ui-implementation",
      "state-management",
    ],
    forbiddenActions: [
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
    ],
    deliverableTemplates: [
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
    ],
    requiredApprovals: {},
  },
} as const;

/**
 * Classe de registro de agentes
 * Fornece descoberta, validação e consulta de metadados de agentes
 */
export class AgentRegistry {
  private validator: CompetenceValidator;

  constructor(validator?: CompetenceValidator) {
    this.validator = validator || competenceValidator;
    this.registerAllGuards();
  }

  /**
   * Registra todos os guardas de competência a partir dos metadados
   */
  private registerAllGuards(): void {
    for (const [agentId, metadata] of Object.entries(AGENT_REGISTRY)) {
      const guard: CompetenceGuard = {
        agentId: agentId as AgentId,
        allowedDomains: metadata.allowedDomains,
        forbiddenActions: metadata.forbiddenActions,
        contextualPermissions: metadata.contextualPermissions || [],
        softRedirects: metadata.softRedirects || {},
        deliverableTemplates: metadata.deliverableTemplates,
        requiredApprovals: metadata.requiredApprovals,
      };
      this.validator.registerGuard(guard);
    }
  }

  /**
   * Retorna todos os IDs de agentes registrados
   */
  getRegisteredAgents(): AgentId[] {
    return Object.keys(AGENT_REGISTRY) as AgentId[];
  }

  /**
   * Retorna metadados de um agente específico
   */
  getAgentMetadata(agentId: AgentId): AgentMetadata | null {
    return AGENT_REGISTRY[agentId] || null;
  }

  /**
   * Retorna o guarda de competência de um agente
   */
  getGuard(agentId: AgentId): CompetenceGuard | null {
    return this.validator.getGuard(agentId);
  }

  /**
   * Sugere o agente responsável por um domínio
   */
  suggestAgent(domain: Domain, action?: string): AgentId | null {
    return this.validator.suggestAgent(domain, action as any);
  }

  /**
   * Retorna o mapeamento domínio → agente
   */
  getDomainToAgent(): Record<Domain, AgentId> {
    return { ...DOMAIN_TO_AGENT };
  }

  /**
   * Verifica se um agente está registrado
   */
  isRegistered(agentId: string): agentId is AgentId {
    return agentId in AGENT_REGISTRY;
  }

  /**
   * Retorna total de agentes registrados
   */
  getAgentCount(): number {
    return Object.keys(AGENT_REGISTRY).length;
  }
}

/**
 * Instância singleton do registro
 */
export const agentRegistry = new AgentRegistry();

/**
 * Função helper para obtenção rápida do registro
 */
export function getAgentRegistry(): AgentRegistry {
  return agentRegistry;
}
