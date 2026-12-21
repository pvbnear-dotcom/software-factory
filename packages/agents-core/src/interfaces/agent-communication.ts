/**
 * Interfaces de comunicação padronizada entre agentes
 * Garante contratos imutáveis e tipagem forte
 */

import {
  AgentId,
  AgentMessage,
  TaskRequest,
  TaskResponse,
  Deliverable,
  MessageContext,
  MessageType,
  AuditLogEntry,
  Project,
  ProjectPhase,
  Domain,
  Action,
  AgentConfig,
} from "../types";

/**
 * Interface base que todos os agentes devem implementar
 */
export interface IAgent {
  readonly id: AgentId;
  readonly name: string;
  readonly version: string;
  readonly description: string;

  /**
   * Inicializa o agente com configuração
   */
  initialize(config: AgentRuntimeConfig): Promise<void>;

  /**
   * Executa uma tarefa solicitada
   */
  executeTask(request: TaskRequest): Promise<TaskResponse>;

  /**
   * Valida se pode executar uma ação (guarda de competência)
   */
  canExecute(action: AgentAction, context: ExecutionContext): Promise<GuardResult>;

  /**
   * Recebe mensagem de outro agente
   */
  receiveMessage(message: AgentMessage): Promise<void>;

  /**
   * Retorna deliverables produzidos
   */
  getDeliverables(): Deliverable[];

  /**
   * Health check do agente
   */
  healthCheck(): Promise<AgentHealth>;
}

/**
 * Configuração runtime do agente (para initialize)
 */
export interface AgentRuntimeConfig {
  agentId: AgentId;
  projectId: string;
  workingDirectory: string;
  allowedDomains: Domain[];
  forbiddenActions: Action[];
  modelConfig?: ModelConfig;
  toolConfig?: ToolConfig;
}

/**
 * Configuração do modelo LLM
 */
export interface ModelConfig {
  provider: string;
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
}

/**
 * Configuração de ferramentas disponíveis
 */
export interface ToolConfig {
  enabled: string[];
  disabled: string[];
  permissions: {
    read: string[];
    write: string[];
    execute: string[];
  };
}

/**
 * Ação do agente para validação
 */
export interface AgentAction {
  id: string;
  agentId: AgentId;
  domain: Domain;
  type: Action;
  input: unknown;
  purpose?: string;
  expectedOutput?: string;
}

/**
 * Contexto de execução para validações
 */
export interface ExecutionContext {
  projectId: string;
  phase: ProjectPhase;
  currentArtifacts: string[];
  requestingAgent?: AgentId;
  userRequest?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Resultado de validação de guarda
 */
export interface GuardResult {
  allowed: boolean;
  level: "HARD" | "SOFT" | "CONTEXTUAL" | "NORMAL";
  reason?: string;
  redirectTo?: AgentId;
  explanation?: string;
  constraints?: string[];
}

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
 * Interface para gerenciamento de deliverables
 */
export interface IDeliverableStore {
  save(deliverable: Deliverable): Promise<void>;
  get(id: string): Promise<Deliverable | null>;
  listByAgent(agentId: AgentId): Promise<Deliverable[]>;
  listByProject(projectId: string): Promise<Deliverable[]>;
  listByType(type: string): Promise<Deliverable[]>;
  updateStatus(id: string, status: Deliverable["status"]): Promise<void>;
  addApproval(
    deliverableId: string,
    approval: Deliverable["approvals"][0]
  ): Promise<void>;
}

/**
 * Interface para barramento de mensagens
 */
export interface IMessageBus {
  publish(message: AgentMessage): Promise<void>;
  subscribe(agentId: AgentId, handler: MessageHandler): Promise<void>;
  unsubscribe(agentId: AgentId): Promise<void>;
  getHistory(
    correlationId?: string,
    agentId?: AgentId
  ): Promise<AgentMessage[]>;
}

/**
 * Handler de mensagens
 */
export type MessageHandler = (message: AgentMessage) => Promise<void>;

/**
 * Interface para log de auditoria
 */
export interface IAuditLog {
  append(entry: AuditLogEntry): Promise<void>;
  query(filter: AuditLogFilter): Promise<AuditLogEntry[]>;
  getByAgent(agentId: AgentId, limit?: number): Promise<AuditLogEntry[]>;
  getByProject(projectId: string): Promise<AuditLogEntry[]>;
  getByCorrelation(correlationId: string): Promise<AuditLogEntry[]>;
}

/**
 * Filtros para query de auditoria
 */
export interface AuditLogFilter {
  agentId?: AgentId;
  projectId?: string;
  correlationId?: string;
  actionType?: Action;
  domain?: Domain;
  success?: boolean;
  fromDate?: Date;
  toDate?: Date;
  limit?: number;
}

/**
 * Interface para gerenciamento de projetos
 */
export interface IProjectManager {
  create(project: Omit<Project, "id" | "createdAt" | "updatedAt">): Promise<Project>;
  get(id: string): Promise<Project | null>;
  list(): Promise<Project[]>;
  updatePhase(id: string, phase: ProjectPhase): Promise<void>;
  addAgent(projectId: string, agentId: AgentId): Promise<void>;
  removeAgent(projectId: string, agentId: AgentId): Promise<void>;
  addArtifact(projectId: string, artifactPath: string): Promise<void>;
}

/**
 * Factory para criação de agentes
 */
export interface IAgentFactory {
  createAgent(agentId: AgentId, config: AgentConfig): Promise<IAgent>;
  getAvailableAgents(): AgentId[];
  getAgentMetadata(agentId: AgentId): AgentMetadata;
}

/**
 * Metadados do agente para registry
 */
export interface AgentMetadata {
  id: AgentId;
  name: string;
  version: string;
  description: string;
  allowedDomains: Domain[];
  forbiddenActions: Action[];
  softRedirects?: Record<string, AgentId>;
  contextualPermissions?: Array<{
    id: string;
    condition: string;
    constraints: string[];
    description: string;
  }>;
  deliverableTemplates: string[];
  requiredApprovals: Record<string, AgentId[]>;
}

/**
 * Eventos do ciclo de vida do agente
 */
export interface AgentLifecycleEvents {
  onInitialized?: (agent: IAgent) => Promise<void>;
  onTaskStarted?: (agent: IAgent, task: TaskRequest) => Promise<void>;
  onTaskCompleted?: (agent: IAgent, response: TaskResponse) => Promise<void>;
  onTaskFailed?: (agent: IAgent, task: TaskRequest, error: Error) => Promise<void>;
  onMessageReceived?: (agent: IAgent, message: AgentMessage) => Promise<void>;
  onCompetenceViolation?: (agent: IAgent, action: AgentAction, result: GuardResult) => Promise<void>;
  onHealthCheck?: (agent: IAgent, health: AgentHealth) => Promise<void>;
  onShutdown?: (agent: IAgent) => Promise<void>;
}

/**
 * Configuração de hooks do agente
 */
export interface AgentHooks extends AgentLifecycleEvents {
  preTaskValidation?: (task: TaskRequest) => Promise<GuardResult>;
  postTaskValidation?: (response: TaskResponse) => Promise<void>;
  deliverableValidation?: (deliverable: Deliverable) => Promise<boolean>;
}

/**
 * Contexto de execução enriquecido para tarefas
 */
export interface TaskExecutionContext extends ExecutionContext {
  taskId: string;
  parentTaskId?: string;
  allocatedResources: ResourceAllocation;
  timeout: number;
  retryCount: number;
  maxRetries: number;
}

/**
 * Alocação de recursos para tarefa
 */
export interface ResourceAllocation {
  maxTokens: number;
  maxExecutionTimeMs: number;
  allowedTools: string[];
  memoryLimitMb: number;
}

/**
 * Resultado de validação de deliverable
 */
export interface DeliverableValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  score: number; // 0-100
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ValidationWarning {
  field: string;
  message: string;
  code: string;
}

/**
 * Interface para template engine de deliverables
 */
export interface ITemplateEngine {
  render(templateName: string, data: Record<string, unknown>): Promise<string>;
  validate(templateName: string, data: Record<string, unknown>): Promise<DeliverableValidationResult>;
  listTemplates(): string[];
  registerTemplate(name: string, template: string): void;
}

/**
 * Tipo para merge parcial que permite preferências parciais
 */
export type PartialAgentContext = Partial<Omit<AgentContext, "preferences">> & { preferences?: Partial<AgentPreferences> };

/**
 * Interface para gerenciamento de contexto persistente
 */
export interface IContextManager {
  getContext(projectId: string, agentId: AgentId): Promise<AgentContext>;
  setContext(projectId: string, agentId: AgentId, context: AgentContext): Promise<void>;
  mergeContext(projectId: string, agentId: AgentId, partial: PartialAgentContext): Promise<void>;
  clearContext(projectId: string, agentId: AgentId): Promise<void>;
  getConversationHistory(projectId: string, agentId: AgentId, limit?: number): Promise<AgentMessage[]>;
  updatePreferences(projectId: string, agentId: AgentId, preferences: Partial<AgentPreferences>): Promise<void>;
  getPreferences(projectId: string, agentId: AgentId): Promise<AgentPreferences>;
  setMemoryValue(projectId: string, agentId: AgentId, key: string, value: unknown): Promise<void>;
  getMemoryValue<T>(projectId: string, agentId: AgentId, key: string): Promise<T | undefined>;
  learnPattern(projectId: string, agentId: AgentId, pattern: Omit<LearnedPattern, "id" | "usageCount" | "lastUsed">): Promise<void>;
  getLearnedPatterns(projectId: string, agentId: AgentId, domain?: Domain): Promise<LearnedPattern[]>;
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
 * Interface para validador de competência
 */
export interface ICompetenceValidator {
  validate(guard: CompetenceGuard, action: AgentAction, context: ExecutionContext): GuardResult;
  suggestAgent(domain: Domain, action: Action): AgentId | null;
  getGuard(agentId: AgentId): CompetenceGuard | null;
  registerGuard(guard: CompetenceGuard): void;
}

/**
 * Configuração completa de guarda (do agent.config.json)
 */
export interface CompetenceGuard {
  agentId: AgentId;
  allowedDomains: Domain[];
  forbiddenActions: Action[];
  contextualPermissions: ContextualPermission[];
  softRedirects: Record<string, AgentId>;
  deliverableTemplates: string[];
  requiredApprovals: Record<string, AgentId[]>;
}

/**
 * Permissão contextual
 */
export interface ContextualPermission {
  id: string;
  condition: string; // Expressão JavaScript avaliável
  constraints: string[];
  description: string;
}

/**
 * Tipos de resposta padronizados para ferramentas
 */
export interface ToolResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: ToolError;
  metadata?: ToolMetadata;
}

export interface ToolError {
  code: string;
  message: string;
  details?: unknown;
  recoverable: boolean;
  suggestedAction?: string;
}

export interface ToolMetadata {
  executionTimeMs: number;
  tokensUsed?: number;
  cacheHit?: boolean;
  warnings?: string[];
}