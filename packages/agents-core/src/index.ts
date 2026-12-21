/**
 * @software-factory/agents-core - Núcleo compartilhado do ecossistema de agentes
 * Exporta todos os tipos, interfaces, guards e utilitários base
 */

// Tipos fundamentais
export * from "./types";

// Guards de competência
export {
  CompetenceValidator,
  competenceValidator,
  validateCompetence,
  createCompetenceMiddleware,
  GuardedAction,
  CompetenceViolationError,
  createGuardFromConfig,
  validateGuardConfig,
} from "./guards/competence-guard";

// Gerenciamento de contexto
export {
  FileBasedContextManager,
  InMemoryContextManager,
  TaskContextBuilder,
  createContextManager,
  type TaskContext,
  type IContextManager,
} from "./context/context-manager";

// Classe base de agente
export {
  BaseAgent,
  createAgent,
} from "./base-agent";

// Interfaces de comunicação (re-exportar apenas interfaces, não tipos duplicados)
export type {
  IAgent,
  AgentRuntimeConfig as IAgentConfig,
  AgentRuntimeConfig,
  ModelConfig,
  ToolConfig,
  IDeliverableStore,
  IMessageBus,
  IAuditLog,
  AgentHooks,
  TaskExecutionContext,
  DeliverableValidationResult,
  AgentAction,
  ExecutionContext,
  GuardResult,
  AgentHealth,
  MessageHandler,
  IProjectManager,
  IAgentFactory,
  AgentMetadata,
  AgentLifecycleEvents,
  CompetenceGuard,
  ContextualPermission,
  ToolResult,
  ToolError,
  ToolMetadata,
} from "./interfaces/agent-communication";

// Utilitários de validação
import { z } from "zod";
import {
  AgentIdSchema,
  DomainSchema,
  ActionSchema,
  GuardResultSchema,
  ExecutionContextSchema,
  AgentActionSchema,
  CompetenceGuardSchema,
  AgentMessageSchema,
  TaskRequestSchema,
  TaskResponseSchema,
  DeliverableSchema,
  AuditLogEntrySchema,
  ProjectSchema,
  AgentConfigSchema,
} from "./types";

/**
 * Schemas Zod exportados para validação externa
 */
export const schemas = {
  AgentId: AgentIdSchema,
  Domain: DomainSchema,
  Action: ActionSchema,
  GuardResult: GuardResultSchema,
  ExecutionContext: ExecutionContextSchema,
  AgentAction: AgentActionSchema,
  CompetenceGuard: CompetenceGuardSchema,
  AgentMessage: AgentMessageSchema,
  TaskRequest: TaskRequestSchema,
  TaskResponse: TaskResponseSchema,
  Deliverable: DeliverableSchema,
  AuditLogEntry: AuditLogEntrySchema,
  Project: ProjectSchema,
  AgentConfig: AgentConfigSchema,
} as const;

/**
 * Validadores prontos para uso
 */
export const validators = {
  agentId: (v: unknown) => AgentIdSchema.parse(v),
  domain: (v: unknown) => DomainSchema.parse(v),
  action: (v: unknown) => ActionSchema.parse(v),
  guardResult: (v: unknown) => GuardResultSchema.parse(v),
  executionContext: (v: unknown) => ExecutionContextSchema.parse(v),
  agentAction: (v: unknown) => AgentActionSchema.parse(v),
  competenceGuard: (v: unknown) => CompetenceGuardSchema.parse(v),
  agentMessage: (v: unknown) => AgentMessageSchema.parse(v),
  taskRequest: (v: unknown) => TaskRequestSchema.parse(v),
  taskResponse: (v: unknown) => TaskResponseSchema.parse(v),
  deliverable: (v: unknown) => DeliverableSchema.parse(v),
  auditLogEntry: (v: unknown) => AuditLogEntrySchema.parse(v),
  project: (v: unknown) => ProjectSchema.parse(v),
  agentConfig: (v: unknown) => AgentConfigSchema.parse(v),
} as const;

/**
 * Utilitários de tipo
 */
export type {
  DeepReadonly,
  Optional,
  RequiredFields,
} from "./types";

/**
 * Constantes do sistema
 */
export {
  DOMAIN_TO_AGENT,
  GUARDED_ACTIONS,
} from "./types";

/**
 * Registro e descoberta de agentes
 */
export {
  AGENT_REGISTRY,
  AgentRegistry,
  agentRegistry,
  getAgentRegistry,
} from "./registry";

/**
 * Versão do pacote
 */
export const VERSION = "1.0.0";

/**
 * Metadados dos agentes padrão
 */
export const DEFAULT_AGENT_METADATA = {
  "ux-designer": {
    id: "ux-designer" as const,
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
    ] as const,
    forbiddenActions: [
      "write-code",
      "implement-api",
      "implement-ui",
      "configure-infrastructure",
      "define-database-schema",
      "define-api-contracts",
      "implement-business-logic",
      "manage-infrastructure",
    ] as const,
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
    id: "tech-lead" as const,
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
    ] as const,
    forbiddenActions: [
      "design-visual",
      "define-colors",
      "define-typography",
      "create-wireframes",
      "user-research",
      "define-personas",
      "prioritize-backlog",
      "manage-stakeholders",
    ] as const,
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
  "qa": {
    id: "qa" as const,
    name: "QA",
    version: "1.0.0",
    description: "Especialista em planejamento de testes, automação de testes, quality gates e garantia de qualidade de software",
    allowedDomains: [
      "test-planning",
      "test-automation",
      "quality-gates",
    ] as const,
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
    ] as const,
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
    id: "security" as const,
    name: "Security",
    version: "1.0.0",
    description: "Especialista em segurança de aplicações, modelagem de ameaças, avaliação de vulnerabilidades, compliance e hardening de infraestrutura",
    allowedDomains: [
      "threat-modeling",
      "vulnerability-assessment",
      "compliance",
    ] as const,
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
    ] as const,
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
} as const;