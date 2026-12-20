/**
 * Tipos compartilhados do ecossistema de agentes da Software Factory
 * Define contratos imutáveis para comunicação entre agentes
 */

import { z } from "zod";

/**
 * Identificadores únicos de agentes
 */
export const AgentIdSchema = z.enum([
  "ux-designer",
  "tech-lead",
  "product-manager",
  "devops",
  "qa",
  "security",
  "backend-developer",
  "frontend-developer",
]);

export type AgentId = z.infer<typeof AgentIdSchema>;

/**
 * Domínios de competência - cada agente atua em domínios específicos
 */
export const DomainSchema = z.enum([
  // UX Designer
  "ux-research",
  "ui-design",
  "design-system",
  "accessibility",
  "usability-testing",
  "design-tokens",

  // Tech Lead
  "system-architecture",
  "tech-stack-selection",
  "code-standards",
  "adr",
  "performance-engineering",
  "security-engineering",
  "testing-strategy",
  "ci-cd",
  "technical-debt",

  // Product Manager (futuro)
  "product-strategy",
  "requirements-engineering",
  "backlog-management",
  "stakeholder-management",
  "metrics-kpis",
  "roadmap-planning",

  // DevOps (futuro)
  "infrastructure",
  "deployment",
  "monitoring",
  "incident-response",

  // QA (futuro)
  "test-planning",
  "test-automation",
  "quality-gates",

  // Security (futuro)
  "threat-modeling",
  "vulnerability-assessment",
  "compliance",

  // Developers (futuro)
  "backend-development",
  "frontend-development",
  "ui-implementation",
  "state-management",
  "api-development",
  "database-design",
]);

export type Domain = z.infer<typeof DomainSchema>;

/**
 * Ações que agentes podem executar
 */
export const ActionSchema = z.enum([
  // Ações de pesquisa/descoberta
  "research",
  "analyze",
  "audit",
  "interview",

  // Ações de design/especificação
  "design",
  "specify",
  "wireframe",
  "prototype",
  "create-design-tokens",
  "define-component-spec",
  "design-visual",
  "define-colors",
  "define-typography",
  "create-wireframes",
  "user-research",
  "define-personas",
  "write-ux-copy",
  "create-mockups",
  "define-design-tokens",

  // Ações de arquitetura/técnica
  "architect",
  "define-stack",
  "write-adr",
  "define-coding-standards",
  "define-testing-strategy",
  "configure-pipeline",
  "model-threats",

  // Ações de implementação (restritas a developers)
  "write-code",
  "refactor",
  "implement-api",
  "implement-ui",
  "write-tests",
  "configure-infrastructure",
  "define-database-schema",
  "define-api-contracts",
  "implement-business-logic",
  "manage-infrastructure",
  "write-implementation-code",

  // Ações de gestão/produto
  "prioritize",
  "plan-roadmap",
  "define-kpis",
  "manage-stakeholders",
  "prioritize-backlog",

  // Ações de validação/qualidade
  "review",
  "validate",
  "test",
  "security-scan",

  // Ações de comunicação
  "handoff",
  "clarify",
  "collaborate",
  "report",
  "read-code",
  "review-rfc",
]);

export type Action = z.infer<typeof ActionSchema>;

/**
 * Níveis de severidade de travas
 */
export const GuardLevelSchema = z.enum(["HARD", "SOFT", "CONTEXTUAL", "NORMAL"]);
export type GuardLevel = z.infer<typeof GuardLevelSchema>;

/**
 * Resultado de validação de competência
 */
export const GuardResultSchema = z.object({
  allowed: z.boolean(),
  level: GuardLevelSchema,
  reason: z.string().optional(),
  redirectTo: AgentIdSchema.optional(),
  explanation: z.string().optional(),
  constraints: z.array(z.string()).optional(),
});

export type GuardResult = z.infer<typeof GuardResultSchema>;

/**
 * Fase do projeto
 */
export const ProjectPhaseSchema = z.enum([
  "discovery",
  "design",
  "architecture",
  "implementation",
  "validation",
  "delivery",
  "maintenance",
]);

export type ProjectPhase = z.infer<typeof ProjectPhaseSchema>;

/**
 * Contexto de execução para validações contextuais
 */
export const ExecutionContextSchema = z.object({
  projectId: z.string(),
  phase: ProjectPhaseSchema,
  currentArtifacts: z.array(z.string()),
  requestingAgent: AgentIdSchema.optional(),
  userRequest: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export type ExecutionContext = z.infer<typeof ExecutionContextSchema>;

/**
 * Ação do agente sendo validada
 */
export const AgentActionSchema = z.object({
  id: z.string().uuid(),
  agentId: AgentIdSchema,
  domain: DomainSchema,
  type: ActionSchema,
  input: z.unknown(),
  purpose: z.string().optional(),
  expectedOutput: z.string().optional(),
  topic: z.string().optional(),
});

export type AgentAction = z.infer<typeof AgentActionSchema>;

/**
 * Permissão contextual condicional
 */
export const ContextualPermissionSchema = z.object({
  id: z.string(),
  condition: z.string(), // Expressão avaliável (ex: "action.type === 'read-code' && action.purpose === 'design-audit'")
  constraints: z.array(z.string()),
  description: z.string(),
});

export type ContextualPermission = z.infer<typeof ContextualPermissionSchema>;

/**
 * Configuração de guarda de competência por agente
 */
export const CompetenceGuardSchema = z.object({
  agentId: AgentIdSchema,
  allowedDomains: z.array(DomainSchema),
  forbiddenActions: z.array(ActionSchema),
  contextualPermissions: z.array(ContextualPermissionSchema),
  softRedirects: z.record(AgentIdSchema), // actionId -> agentId para redirecionamento
  deliverableTemplates: z.array(z.string()),
  requiredApprovals: z.record(z.array(AgentIdSchema)), // deliverable -> agents que devem aprovar
});

export type CompetenceGuard = z.infer<typeof CompetenceGuardSchema>;

/**
 * Tipos de mensagem entre agentes
 */
export const MessageTypeSchema = z.enum([
  "TASK_REQUEST",
  "TASK_RESPONSE",
  "CLARIFICATION",
  "HANDOFF",
  "VALIDATION_REQUEST",
  "VALIDATION_RESPONSE",
  "NOTIFICATION",
]);

export type MessageType = z.infer<typeof MessageTypeSchema>;

/**
 * Contexto da mensagem
 */
export const MessageContextSchema = z.object({
  projectId: z.string(),
  correlationId: z.string().uuid().optional(),
  parentMessageId: z.string().uuid().optional(),
  urgency: z.enum(["low", "normal", "high", "critical"]).default("normal"),
  tags: z.array(z.string()).default([]),
});

export type MessageContext = z.infer<typeof MessageContextSchema>;

/**
 * Mensagem padronizada entre agentes
 */
export const AgentMessageSchema = z.object({
  id: z.string().uuid(),
  from: AgentIdSchema,
  to: z.union([AgentIdSchema, z.literal("broadcast")]),
  type: MessageTypeSchema,
  payload: z.unknown(),
  context: MessageContextSchema,
  timestamp: z.string().datetime(),
  correlationId: z.string().uuid().optional(),
});

export type AgentMessage<T = unknown> = z.infer<typeof AgentMessageSchema> & { payload: T };

/**
 * Solicitação de tarefa
 */
export const TaskRequestSchema = z.object({
  taskId: z.string().uuid(),
  domain: DomainSchema,
  action: ActionSchema,
  input: z.unknown(),
  constraints: z.array(z.string()).default([]),
  expectedOutput: z.object({
    format: z.enum(["markdown", "json", "yaml", "code", "diagram", "binary"]),
    schema: z.string().optional(), // Referência a schema Zod ou JSON Schema
    template: z.string().optional(), // Nome do template a usar
  }),
  deadline: z.string().datetime().optional(),
  priority: z.enum(["low", "normal", "high", "critical"]).default("normal"),
  requesterId: AgentIdSchema,
});

export type TaskRequest = z.infer<typeof TaskRequestSchema>;

/**
 * Deliverable padrão
 */
export const DeliverableSchema = z.object({
  id: z.string().uuid(),
  agentId: AgentIdSchema,
  type: z.string(),
  name: z.string(),
  version: z.string().default("1.0.0"),
  content: z.unknown(),
  format: z.enum(["markdown", "json", "yaml", "code", "diagram", "binary", "figma-link"]),
  status: z.enum(["draft", "review", "approved", "archived"]).default("draft"),
  approvals: z.array(
    z.object({
      agentId: AgentIdSchema,
      status: z.enum(["pending", "approved", "rejected"]),
      comment: z.string().optional(),
      timestamp: z.string().datetime(),
    })
  ).default([]),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  tags: z.array(z.string()).default([]),
});

export type Deliverable = z.infer<typeof DeliverableSchema>;

/**
 * Resposta de tarefa com deliverable
 */
export const TaskResponseSchema = z.object({
  taskId: z.string().uuid(),
  status: z.enum(["completed", "failed", "blocked", "needs-clarification"]),
  deliverables: z.array(DeliverableSchema),
  errors: z.array(z.string()).optional(),
  clarificationNeeded: z.array(z.string()).optional(),
  nextSteps: z.array(z.string()).optional(),
  executedBy: AgentIdSchema,
  executionTimeMs: z.number(),
});

export type TaskResponse = z.infer<typeof TaskResponseSchema>;

/**
 * Log de auditoria de ação de agente
 */
export const AuditLogEntrySchema = z.object({
  id: z.string().uuid(),
  timestamp: z.string().datetime(),
  agentId: AgentIdSchema,
  action: AgentActionSchema,
  guardResult: GuardResultSchema,
  input: z.unknown(),
  output: z.unknown().optional(),
  decisionRationale: z.string(),
  success: z.boolean(),
  errorMessage: z.string().optional(),
  executionTimeMs: z.number(),
});

export type AuditLogEntry = z.infer<typeof AuditLogEntrySchema>;

/**
 * Projeto na factory
 */
export const ProjectSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string(),
  phase: ProjectPhaseSchema,
  agents: z.array(AgentIdSchema),
  artifacts: z.array(z.string()),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  metadata: z.record(z.unknown()).optional(),
});

export type Project = z.infer<typeof ProjectSchema>;

/**
 * Configuração do modelo
 */
export const ModelConfigSchema = z.object({
  provider: z.string(),
  model: z.string(),
  temperature: z.number().optional(),
  maxTokens: z.number().optional(),
});

/**
 * Configuração do agente (agent.config.json)
 */
export const AgentConfigSchema = z.object({
  agentId: AgentIdSchema,
  name: z.string(),
  version: z.string(),
  description: z.string(),
  allowedDomains: z.array(DomainSchema),
  forbiddenActions: z.array(ActionSchema),
  contextualPermissions: z.array(ContextualPermissionSchema),
  softRedirects: z.record(AgentIdSchema),
  deliverableTemplates: z.array(z.string()),
  requiredApprovals: z.record(z.array(AgentIdSchema)),
  model: z.union([z.string(), ModelConfigSchema]).optional(),
  systemPrompt: z.string().optional(),
  tools: z.array(z.string()).optional(),
  permissions: z.object({
    allow: z.array(z.string()).optional(),
    deny: z.array(z.string()).optional(),
  }).optional(),
  hooks: z.object({
    preTask: z.string().optional(),
    postTask: z.string().optional(),
  }).optional(),
});

export type AgentConfig = z.infer<typeof AgentConfigSchema>;

/**
 * Mapeamento de domínio -> agente responsável (primário)
 */
export const DOMAIN_TO_AGENT: Record<Domain, AgentId> = {
  "ux-research": "ux-designer",
  "ui-design": "ux-designer",
  "design-system": "ux-designer",
  "accessibility": "ux-designer",
  "usability-testing": "ux-designer",
  "design-tokens": "ux-designer",

  "system-architecture": "tech-lead",
  "tech-stack-selection": "tech-lead",
  "code-standards": "tech-lead",
  "adr": "tech-lead",
  "performance-engineering": "tech-lead",
  "security-engineering": "tech-lead",
  "testing-strategy": "tech-lead",
  "ci-cd": "tech-lead",
  "technical-debt": "tech-lead",

  "product-strategy": "product-manager",
  "requirements-engineering": "product-manager",
  "backlog-management": "product-manager",
  "stakeholder-management": "product-manager",
  "metrics-kpis": "product-manager",
  "roadmap-planning": "product-manager",

  "infrastructure": "devops",
  "deployment": "devops",
  "monitoring": "devops",
  "incident-response": "devops",

  "test-planning": "qa",
  "test-automation": "qa",
  "quality-gates": "qa",

  "threat-modeling": "security",
  "vulnerability-assessment": "security",
  "compliance": "security",

  "backend-development": "backend-developer",
  "frontend-development": "frontend-developer",
  "ui-implementation": "frontend-developer",
  "state-management": "frontend-developer",
  "api-development": "backend-developer",
  "database-design": "backend-developer",
} as const;

/**
 * Ações que SEMPRE requerem validação de competência
 */
export const GUARDED_ACTIONS: Action[] = [
  "write-code",
  "implement-api",
  "implement-ui",
  "configure-infrastructure",
  "define-stack",
  "architect",
  "write-adr",
  "configure-pipeline",
  "model-threats",
  "define-coding-standards",
  "define-testing-strategy",
];

/**
 * Health check do agente
 */
export interface AgentHealth {
  status: "healthy" | "degraded" | "unhealthy";
  checks: {
    competenceGuard: boolean;
    communication: boolean;
    storage: boolean;
    model: boolean;
  };
  lastCheck: Date;
  issues: string[];
}

/**
 * Contexto persistente do agente
 */
export interface AgentContext {
  projectId: string;
  agentId: AgentId;
  memory: Record<string, unknown>;
  conversationHistory: AgentMessage[];
  learnedPatterns: LearnedPattern[];
  preferences: AgentPreferences;
  lastUpdated: Date;
}

/**
 * Padrão aprendido pelo agente
 */
export interface LearnedPattern {
  id: string;
  pattern: string;
  domain: Domain;
  confidence: number;
  usageCount: number;
  lastUsed: Date;
}

/**
 * Preferências do agente
 */
export interface AgentPreferences {
  communicationStyle: "concise" | "detailed" | "technical" | "accessible";
  detailLevel: "minimal" | "standard" | "comprehensive";
  proactivity: "passive" | "reactive" | "proactive";
  riskTolerance: "conservative" | "balanced" | "aggressive";
}

/**
 * Health check do agente (para compatibilidade com Zod)
 */
export const AgentHealthSchema = z.object({
  status: z.enum(["healthy", "degraded", "unhealthy"]),
  checks: z.object({
    competenceGuard: z.boolean(),
    communication: z.boolean(),
    storage: z.boolean(),
    model: z.boolean(),
  }),
  lastCheck: z.date(),
  issues: z.array(z.string()),
});

/**
 * Utilitários de tipo
 */
export type DeepReadonly<T> = {
  readonly [P in keyof T]: DeepReadonly<T[P]>;
};

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;