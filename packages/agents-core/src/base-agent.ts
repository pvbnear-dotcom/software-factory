/**
 * Classe base para todos os agentes da Software Factory
 * Implementa ciclo de vida, validação de competência, comunicação e auditoria
 */

import {
  AgentId,
  AgentConfig as AgentConfigType,
  AgentMessage,
  TaskRequest,
  TaskResponse,
  Deliverable,
  ExecutionContext,
  GuardResult,
  AgentHealth,
  ProjectPhase,
  Domain,
  Action,
  AgentAction,
  AuditLogEntry,
  CompetenceGuard,
} from "./types";
import {
  IAgent,
  AgentRuntimeConfig,
  ModelConfig,
  ToolConfig,
  IDeliverableStore,
  IMessageBus,
  IAuditLog,
  AgentHooks,
  TaskExecutionContext,
  DeliverableValidationResult,
} from "./interfaces/agent-communication";
import { competenceValidator, CompetenceViolationError, validateCompetence } from "./guards/competence-guard";
import { IContextManager, TaskContextBuilder } from "./context/context-manager";

/**
 * Classe base abstrata para agentes
 */
export abstract class BaseAgent implements IAgent {
  public readonly id: AgentId;
  public readonly name: string;
  public readonly version: string;
  public readonly description: string;

  protected config: AgentConfigType | null = null;
  protected modelConfig: ModelConfig | null = null;
  protected toolConfig: ToolConfig | null = null;
  protected deliverableStore: IDeliverableStore | null = null;
  protected messageBus: IMessageBus | null = null;
  protected auditLog: IAuditLog | null = null;
  protected contextManager: IContextManager | null = null;
  protected hooks: AgentHooks = {};
  protected taskContextBuilder: TaskContextBuilder | null = null;
  protected competenceGuard: CompetenceGuard | null = null;
  protected initialized = false;
  protected deliverables: Deliverable[] = [];
  protected projectId: string = "";

  constructor(
    id: AgentId,
    name: string,
    version: string,
    description: string
  ) {
    this.id = id;
    this.name = name;
    this.version = version;
    this.description = description;
  }

  /**
   * Inicializa o agente com configuração completa
   */
  async initialize(config: AgentRuntimeConfig): Promise<void> {
    if (this.initialized) {
      throw new Error(`Agente ${this.id} já foi inicializado`);
    }

    this.projectId = config.projectId;

    // Converte AgentRuntimeConfig para AgentConfigType para armazenamento
    this.config = {
      agentId: config.agentId,
      name: config.agentId, // Will be overridden by subclass
      version: "1.0.0", // Will be overridden by subclass
      description: "", // Will be overridden by subclass
      allowedDomains: config.allowedDomains,
      forbiddenActions: config.forbiddenActions,
      contextualPermissions: [],
      softRedirects: {},
      deliverableTemplates: [],
      requiredApprovals: {},
    } as AgentConfigType;

    this.competenceGuard = this.buildCompetenceGuard();

    // Configura modelo se fornecido
    if (config.modelConfig) {
      this.modelConfig = config.modelConfig;
    }

    // Registra guarda no validador global
    competenceValidator.registerGuard(this.competenceGuard);

    // Inicializa dependências injetadas
    this.setupDependencies(this.config);

    // Construtor de contexto de tarefa
    if (this.contextManager) {
      this.taskContextBuilder = new TaskContextBuilder(this.contextManager);
    }

    // Executa hook de inicialização
    await this.hooks.onInitialized?.(this);

    this.initialized = true;
  }

  /**
   * Constrói guarda de competência - deve ser implementado por subclasses
   */
  protected abstract buildCompetenceGuard(): CompetenceGuard;

  /**
   * Configura dependências injetadas
   */
  private setupDependencies(config: AgentConfigType): void {
    // Em implementação real, estas viriam de container DI
    // Por ora, placeholders para estrutura
  }

  /**
   * Executa uma tarefa - ponto de entrada principal
   */
  async executeTask(request: TaskRequest): Promise<TaskResponse> {
    this.ensureInitialized();

    const startTime = Date.now();
    const taskId = request.taskId;

    // Constrói contexto de execução
    const executionContext = this.buildExecutionContext(request);

    // Valida competência ANTES de executar
    const action: AgentAction = {
      id: crypto.randomUUID(),
      agentId: this.id,
      domain: request.domain,
      type: request.action,
      input: request.input,
      expectedOutput: request.expectedOutput.format,
    };

    const guardResult = validateCompetence(this.id, action, executionContext);

    // Log de auditoria - tentativa
    await this.logAudit({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      agentId: this.id,
      action,
      guardResult,
      input: request.input,
      decisionRationale: `Iniciando execução de tarefa ${taskId}`,
      success: guardResult.allowed,
      executionTimeMs: 0,
    });

    if (!guardResult.allowed) {
      const error = new CompetenceViolationError(guardResult, this.id, action);
      await this.logAudit({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        agentId: this.id,
        action,
        guardResult,
        input: request.input,
        output: { error: error.message },
        decisionRationale: `Bloqueado por violação de competência: ${guardResult.reason}`,
        success: false,
        errorMessage: error.message,
        executionTimeMs: Date.now() - startTime,
      });
      throw error;
    }

    // Hook pré-tarefa
    await this.hooks.onTaskStarted?.(this, request);
    await this.hooks.preTaskValidation?.(request);

    try {
      // Executa implementação específica do agente
      const response = await this.executeTaskImpl(request, executionContext, guardResult);

      // Valida deliverables produzidos
      for (const deliverable of response.deliverables) {
        const validation = await this.validateDeliverable(deliverable);
        if (!validation.valid) {
          response.status = "failed";
          response.errors = [...(response.errors || []), ...validation.errors.map(e => e.message)];
        }
      }

      // Hook pós-tarefa
      await this.hooks.onTaskCompleted?.(this, response);
      await this.hooks.postTaskValidation?.(response);

      // Log de auditoria - sucesso
      await this.logAudit({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        agentId: this.id,
        action,
        guardResult,
        input: request.input,
        output: response,
        decisionRationale: `Tarefa ${taskId} executada com sucesso`,
        success: true,
        executionTimeMs: Date.now() - startTime,
      });

      return response;
    } catch (error) {
      const err = error as Error;

      // Hook de falha
      await this.hooks.onTaskFailed?.(this, request, err);

      // Log de auditoria - erro
      await this.logAudit({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        agentId: this.id,
        action,
        guardResult,
        input: request.input,
        output: { error: err.message },
        decisionRationale: `Tarefa ${taskId} falhou: ${err.message}`,
        success: false,
        errorMessage: err.message,
        executionTimeMs: Date.now() - startTime,
      });

      throw error;
    }
  }

  /**
   * Implementação específica da tarefa - deve ser implementada por subclasses
   */
  protected abstract executeTaskImpl(
    request: TaskRequest,
    context: ExecutionContext,
    guardResult: GuardResult
  ): Promise<TaskResponse>;

  /**
   * Valida se pode executar ação
   */
  async canExecute(action: AgentAction, context: ExecutionContext): Promise<GuardResult> {
    return validateCompetence(this.id, action, context);
  }

  /**
   * Recebe mensagem de outro agente
   */
  async receiveMessage(message: AgentMessage): Promise<void> {
    await this.hooks.onMessageReceived?.(this, message);

    // Log de auditoria
    await this.logAudit({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      agentId: this.id,
      action: {
        id: message.id,
        agentId: message.from,
        domain: "communication" as Domain,
        type: "handoff" as Action,
        input: message.payload,
      },
      guardResult: { allowed: true, level: "NORMAL" },
      input: message,
      decisionRationale: `Mensagem recebida de ${message.from}: ${message.type}`,
      success: true,
      executionTimeMs: 0,
    });

    // Processa mensagem baseado no tipo
    await this.processMessage(message);
  }

  /**
   * Processa mensagem recebida - pode ser sobrescrito
   */
  protected async processMessage(message: AgentMessage): Promise<void> {
    // Implementação padrão: log apenas
    // Subclasses podem sobrescrever para handling específico
  }

  /**
   * Retorna deliverables produzidos
   */
  getDeliverables(): Deliverable[] {
    return [...this.deliverables];
  }

  /**
   * Adiciona deliverable produzido
   */
  protected addDeliverable(deliverable: Deliverable): void {
    this.deliverables.push(deliverable);
    if (this.deliverableStore) {
      this.deliverableStore.save(deliverable);
    }
  }

  /**
   * Health check do agente
   */
  async healthCheck(): Promise<AgentHealth> {
    const checks = {
      competenceGuard: this.competenceGuard !== null,
      communication: this.messageBus !== null,
      storage: this.deliverableStore !== null,
      model: this.modelConfig !== null,
    };

    const issues: string[] = [];
    if (!checks.competenceGuard) issues.push("Guarda de competência não configurada");
    if (!checks.communication) issues.push("Barramento de mensagens não configurado");
    if (!checks.storage) issues.push("Armazenamento de deliverables não configurado");
    if (!checks.model) issues.push("Configuração de modelo não definida");

    const health: AgentHealth = {
      status: issues.length === 0 ? "healthy" : issues.length < 3 ? "degraded" : "unhealthy",
      checks,
      lastCheck: new Date(),
      issues,
    };

    await this.hooks.onHealthCheck?.(this, health);
    return health;
  }

  /**
   * Envia mensagem para outro agente
   */
  protected async sendMessage(
    to: AgentId | "broadcast",
    type: AgentMessage["type"],
    payload: unknown,
    context: {
      projectId?: string;
      correlationId?: string;
      parentMessageId?: string;
      urgency?: "low" | "normal" | "high" | "critical";
      tags?: string[];
    } = {}
  ): Promise<void> {
    if (!this.messageBus) {
      throw new Error("Message bus não configurado");
    }

    const message: AgentMessage = {
      id: crypto.randomUUID(),
      from: this.id,
      to,
      type,
      payload,
      context: {
        projectId: context.projectId || this.projectId || "",
        correlationId: context.correlationId,
        parentMessageId: context.parentMessageId,
        urgency: context.urgency || "normal",
        tags: context.tags || [],
      },
      timestamp: new Date().toISOString(),
      correlationId: context.correlationId,
    };

    await this.messageBus.publish(message);
  }

  /**
   * Solicita tarefa a outro agente
   */
  protected async requestTask(
    to: AgentId,
    request: Omit<TaskRequest, "requesterId" | "taskId">,
    correlationId?: string
  ): Promise<TaskResponse> {
    const taskRequest: TaskRequest = {
      ...request,
      taskId: crypto.randomUUID(),
      requesterId: this.id,
    };

    await this.sendMessage(to, "TASK_REQUEST", taskRequest, { correlationId });

    // Em implementação real, aguardaria resposta via message bus
    // Por ora, retorna placeholder
    return {
      taskId: taskRequest.taskId,
      status: "completed",
      deliverables: [],
      executedBy: to,
      executionTimeMs: 0,
    };
  }

  /**
   * Constrói contexto de execução
   */
  private buildExecutionContext(request: TaskRequest): ExecutionContext {
    return {
      projectId: this.projectId || "",
      phase: this.inferPhase(request.domain),
      currentArtifacts: [],
      requestingAgent: request.requesterId,
      userRequest: JSON.stringify(request.input),
    };
  }

  /**
   * Infere fase do projeto baseada no domínio
   */
  private inferPhase(domain: Domain): "discovery" | "design" | "architecture" | "implementation" | "validation" | "delivery" | "maintenance" {
    const phaseMap: Record<Domain, string> = {
      "ux-research": "discovery",
      "ui-design": "design",
      "design-system": "design",
      "accessibility": "design",
      "usability-testing": "validation",
      "design-tokens": "design",
      "system-architecture": "architecture",
      "tech-stack-selection": "architecture",
      "code-standards": "architecture",
      "adr": "architecture",
      "performance-engineering": "implementation",
      "security-engineering": "architecture",
      "testing-strategy": "architecture",
      "ci-cd": "implementation",
      "technical-debt": "maintenance",
      // Product Manager domains
      "product-strategy": "discovery",
      "requirements-engineering": "discovery",
      "backlog-management": "delivery",
      "stakeholder-management": "delivery",
      "metrics-kpis": "validation",
      "roadmap-planning": "discovery",
      // DevOps domains
      "infrastructure": "implementation",
      "deployment": "delivery",
      "monitoring": "validation",
      "incident-response": "validation",
      // QA domains
      "test-planning": "architecture",
      "test-automation": "implementation",
      "quality-gates": "validation",
      // Security domains
      "threat-modeling": "architecture",
      "vulnerability-assessment": "validation",
      "compliance": "validation",
      // Developer domains
      "backend-development": "implementation",
      "frontend-development": "implementation",
      "ui-implementation": "implementation",
      "state-management": "implementation",
      "api-development": "implementation",
      "database-design": "architecture",
    };
    return (phaseMap[domain] || "implementation") as "discovery" | "design" | "architecture" | "implementation" | "validation" | "delivery" | "maintenance";
  }

  /**
   * Valida deliverable produzido
   */
  protected async validateDeliverable(deliverable: Deliverable): Promise<DeliverableValidationResult> {
    if (this.hooks.deliverableValidation) {
      const valid = await this.hooks.deliverableValidation(deliverable);
      return {
        valid,
        errors: valid ? [] : [{ field: "deliverable", message: "Falha na validação customizada", code: "CUSTOM_VALIDATION_FAILED" }],
        warnings: [],
        score: valid ? 100 : 0,
      };
    }
    return { valid: true, errors: [], warnings: [], score: 100 };
  }

  /**
   * Log de auditoria
   */
  private async logAudit(entry: AuditLogEntry): Promise<void> {
    if (this.auditLog) {
      await this.auditLog.append(entry);
    }
    // Sempre loga no console para debug
    console.log(`[AUDIT][${this.id}]`, entry.decisionRationale, entry.success ? "✓" : "✗");
  }

  /**
   * Garante que agente foi inicializado
   */
  private ensureInitialized(): void {
    if (!this.initialized) {
      throw new Error(`Agente ${this.id} não foi inicializado. Chame initialize() primeiro.`);
    }
  }

  /**
   * Configura hooks de ciclo de vida
   */
  setHooks(hooks: AgentHooks): void {
    this.hooks = { ...this.hooks, ...hooks };
  }

  /**
   * Injeta dependências (para testes ou configuração manual)
   */
  injectDependencies(deps: {
    deliverableStore?: IDeliverableStore;
    messageBus?: IMessageBus;
    auditLog?: IAuditLog;
    contextManager?: IContextManager;
  }): void {
    if (deps.deliverableStore) this.deliverableStore = deps.deliverableStore;
    if (deps.messageBus) this.messageBus = deps.messageBus;
    if (deps.auditLog) this.auditLog = deps.auditLog;
    if (deps.contextManager) {
      this.contextManager = deps.contextManager;
      this.taskContextBuilder = new TaskContextBuilder(deps.contextManager);
    }
  }

  /**
   * Obtém configuração do modelo
   */
  getModelConfig(): ModelConfig | null {
    return this.modelConfig;
  }

  /**
   * Obtém configuração de ferramentas
   */
  getToolConfig(): ToolConfig | null {
    return this.toolConfig;
  }

  /**
   * Shutdown gracioso
   */
  async shutdown(): Promise<void> {
    await this.hooks.onShutdown?.(this);
    this.initialized = false;
  }
}

/**
 * Factory function para criar agentes tipados
 */
export function createAgent<T extends BaseAgent>(
  AgentClass: new (...args: unknown[]) => T,
  ...args: ConstructorParameters<typeof AgentClass>
): T {
  return new AgentClass(...args);
}