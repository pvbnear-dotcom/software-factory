/**
 * Implementação das travas de competência (Competence Guards)
 * Sistema que impede agentes de executar tarefas fora de seu domínio
 */

import {
  AgentId,
  Domain,
  Action,
  AgentAction,
  ExecutionContext,
  GuardResult,
  CompetenceGuard as CompetenceGuardType,
  ContextualPermission,
  DOMAIN_TO_AGENT,
  GUARDED_ACTIONS,
} from "../types";

/**
 * Classe principal para validação de competência
 */
export class CompetenceValidator {
  private guards: Map<AgentId, CompetenceGuardType> = new Map();
  private domainToAgent: Map<Domain, AgentId> = new Map(Object.entries(DOMAIN_TO_AGENT) as [Domain, AgentId][]);

  /**
   * Registra guarda de competência para um agente
   */
  registerGuard(guard: CompetenceGuardType): void {
    this.guards.set(guard.agentId, guard);
    // Atualiza mapeamento domínio -> agente para domínios permitidos
    for (const domain of guard.allowedDomains) {
      this.domainToAgent.set(domain, guard.agentId);
    }
  }

  /**
   * Obtém guarda registrada
   */
  getGuard(agentId: AgentId): CompetenceGuardType | null {
    return this.guards.get(agentId) || null;
  }

  /**
   * Valida se agente pode executar ação
   * Implementa lógica de 3 níveis: HARD, SOFT, CONTEXTUAL
   */
  validate(guard: CompetenceGuardType, action: AgentAction, context: ExecutionContext): GuardResult {
    // 1. Verificação HARD: Ações explicitamente proibidas (sempre bloqueadas, mesmo com contextual)
    const forbiddenCheck = this.checkForbiddenActions(guard, action);
    if (!forbiddenCheck.allowed) return forbiddenCheck;

    // 2. Verificação CONTEXTUAL: Permissões condicionais (permitem ações fora do domínio normal
    //    em condições específicas — ex: QA lendo código, PM revisando UX, TL auditando acessibilidade)
    const contextualCheck = this.checkContextualPermissions(guard, action, context);
    if (contextualCheck.level === "CONTEXTUAL") return contextualCheck;

    // 3. Verificação HARD: Domínio permitido (apenas se nenhuma permissão contextual se aplicou)
    const domainCheck = this.checkDomain(guard, action);
    if (!domainCheck.allowed) return domainCheck;

    // 4. Verificação HARD: Ações que sempre requerem guarda
    if (GUARDED_ACTIONS.includes(action.type)) {
      const guardedCheck = this.checkGuardedAction(guard, action);
      if (!guardedCheck.allowed) return guardedCheck;
    }

    // 5. Verificação SOFT: Redirecionamentos suaves
    const softRedirect = this.checkSoftRedirects(guard, action);
    if (softRedirect) return softRedirect;

    // 6. Tudo ok - execução normal
    return {
      allowed: true,
      level: "NORMAL",
    };
  }

  /**
   * Sugere agente responsável para domínio/ação
   */
  suggestAgent(domain: Domain, action: Action): AgentId | null {
    // Primeiro verifica mapeamento direto
    const directAgent = this.domainToAgent.get(domain);
    if (directAgent) return directAgent;

    // Fallback: procura agente que tenha o domínio em allowedDomains
    for (const [agentId, guard] of this.guards) {
      if (guard.allowedDomains.includes(domain) && !guard.forbiddenActions.includes(action)) {
        return agentId;
      }
    }

    return null;
  }

  /**
   * Lista todos agentes registrados
   */
  getRegisteredAgents(): AgentId[] {
    return Array.from(this.guards.keys());
  }

  /**
   * Verifica se domínio é permitido para o agente
   */
  private checkDomain(guard: CompetenceGuardType, action: AgentAction): GuardResult {
    if (!guard.allowedDomains.includes(action.domain)) {
      const suggestedAgent = this.suggestAgent(action.domain, action.type);
      return {
        allowed: false,
        level: "HARD",
        reason: `DOMAIN_NOT_ALLOWED: Agente ${guard.agentId} não tem permissão para domínio "${action.domain}". Domínios permitidos: ${guard.allowedDomains.join(", ")}`,
        redirectTo: suggestedAgent || undefined,
        explanation: `Esta ação pertence ao domínio "${action.domain}" que está fora do escopo do ${guard.agentId}.`,
      };
    }
    return { allowed: true, level: "NORMAL" };
  }

  /**
   * Verifica se ação está explicitamente proibida
   */
  private checkForbiddenActions(guard: CompetenceGuardType, action: AgentAction): GuardResult {
    if (guard.forbiddenActions.includes(action.type)) {
      return {
        allowed: false,
        level: "HARD",
        reason: `FORBIDDEN_ACTION: Ação "${action.type}" é explicitamente proibida para ${guard.agentId}`,
        explanation: `Esta ação está na lista de ações proibidas do agente. Ações proibidas: ${guard.forbiddenActions.join(", ")}`,
      };
    }
    return { allowed: true, level: "NORMAL" };
  }

  /**
   * Verifica ações que sempre requerem guarda especial
   */
  private checkGuardedAction(guard: CompetenceGuardType, action: AgentAction): GuardResult {
    // Verifica se o agente tem o domínio necessário para ações guardadas
    const hasDomain = guard.allowedDomains.includes(action.domain);
    if (!hasDomain) {
      const suggestedAgent = this.suggestAgent(action.domain, action.type);
      return {
        allowed: false,
        level: "HARD",
        reason: `GUARDED_ACTION_REQUIRES_DOMAIN: Ação "${action.type}" requer domínio "${action.domain}"`,
        redirectTo: suggestedAgent || undefined,
        explanation: `Ações de implementação/arquitetura requerem domínio explícito permitido.`,
      };
    }
    return { allowed: true, level: "NORMAL" };
  }

  /**
   * Verifica permissões contextuais condicionais
   */
  private checkContextualPermissions(
    guard: CompetenceGuardType,
    action: AgentAction,
    context: ExecutionContext
  ): GuardResult {
    for (const permission of guard.contextualPermissions) {
      if (this.evaluateCondition(permission.condition, action, context)) {
        return {
          allowed: true,
          level: "CONTEXTUAL",
          reason: `CONTEXTUAL_PERMISSION: ${permission.id}`,
          explanation: permission.description,
          constraints: permission.constraints,
        };
      }
    }
    return { allowed: true, level: "NORMAL" };
  }

  /**
   * Verifica redirecionamentos suaves (warnings)
   */
  private checkSoftRedirects(guard: CompetenceGuardType, action: AgentAction): GuardResult | null {
    const redirectKey = `${action.domain}:${action.type}`;
    const suggestedAgent = guard.softRedirects[redirectKey] || guard.softRedirects[action.type];

    if (suggestedAgent) {
      return {
        allowed: true,
        level: "SOFT",
        reason: `SOFT_REDIRECT: Considere envolver ${suggestedAgent} para "${action.type}" no domínio "${action.domain}"`,
        redirectTo: suggestedAgent,
        explanation: `Embora permitida, esta ação pode se beneficiar da expertise de ${suggestedAgent}.`,
      };
    }
    return null;
  }

  /**
   * Avalia condição contextual (expressão JavaScript simples)
   * NOTA: Em produção, usar evaluator seguro (ex: expr-lang, valibot)
   */
  private evaluateCondition(condition: string, action: AgentAction, context: ExecutionContext): boolean {
    try {
      // Cria sandbox com variáveis permitidas
      const sandbox = {
        action: {
          type: action.type,
          domain: action.domain,
          purpose: action.purpose,
          topic: action.topic,
          input: action.input,
        },
        context: {
          phase: context.phase,
          projectId: context.projectId,
          requestingAgent: context.requestingAgent,
          userRequest: context.userRequest,
        },
      };

      // eslint-disable-next-line no-new-func
      const fn = new Function("action", "context", `return ${condition};`);
      return fn(sandbox.action, sandbox.context);
    } catch {
      // Em caso de erro na avaliação, nega permissão contextual
      return false;
    }
  }
}

/**
 * Instância singleton do validador
 */
export const competenceValidator = new CompetenceValidator();

/**
 * Função helper para validação rápida
 */
export function validateCompetence(
  agentId: AgentId,
  action: AgentAction,
  context: ExecutionContext
): GuardResult {
  const guard = competenceValidator.getGuard(agentId);
  if (!guard) {
    return {
      allowed: false,
      level: "HARD",
      reason: `AGENT_NOT_REGISTERED: Agente ${agentId} não possui guarda de competência registrada`,
    };
  }
  return competenceValidator.validate(guard, action, context);
}

/**
 * Middleware para proteção de ferramentas
 */
export function createCompetenceMiddleware(agentId: AgentId) {
  return async (action: AgentAction, context: ExecutionContext): Promise<GuardResult> => {
    return validateCompetence(agentId, action, context);
  };
}

/**
 * Decorator para métodos de agente (uso opcional)
 */
export function GuardedAction(domain: Domain, actionType: Action) {
  return function (target: unknown, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;
    descriptor.value = async function (this: { agentId: AgentId }, ...args: unknown[]) {
      const action: AgentAction = {
        id: crypto.randomUUID(),
        agentId: this.agentId,
        domain,
        type: actionType,
        input: args,
      };
      const context: ExecutionContext = {
        projectId: "", // Será preenchido pelo contexto real
        phase: "implementation",
        currentArtifacts: [],
      };
      const result = validateCompetence(this.agentId, action, context);
      if (!result.allowed) {
        throw new CompetenceViolationError(result);
      }
      return originalMethod.apply(this, args);
    };
    return descriptor;
  };
}

/**
 * Erro de violação de competência
 */
export class CompetenceViolationError extends Error {
  public readonly guardResult: GuardResult;
  public readonly agentId: AgentId;
  public readonly action: AgentAction;

  constructor(guardResult: GuardResult, agentId?: AgentId, action?: AgentAction) {
    super(guardResult.reason || "Violação de competência do agente");
    this.name = "CompetenceViolationError";
    this.guardResult = guardResult;
    this.agentId = agentId || "ux-designer"; // Default to a valid AgentId
    this.action = action || { id: "", agentId: "ux-designer", domain: "ux-research" as Domain, type: "research" as Action, input: {} };
  }
}

/**
 * Utilitário para criar guarda padrão a partir de configuração
 */
export function createGuardFromConfig(config: {
  agentId: AgentId;
  allowedDomains: Domain[];
  forbiddenActions: Action[];
  contextualPermissions?: ContextualPermission[];
  softRedirects?: Record<string, AgentId>;
  deliverableTemplates?: string[];
  requiredApprovals?: Record<string, AgentId[]>;
}): CompetenceGuardType {
  return {
    agentId: config.agentId,
    allowedDomains: config.allowedDomains,
    forbiddenActions: config.forbiddenActions,
    contextualPermissions: config.contextualPermissions || [],
    softRedirects: config.softRedirects || {},
    deliverableTemplates: config.deliverableTemplates || [],
    requiredApprovals: config.requiredApprovals || {},
  };
}

/**
 * Validador de configuração de guarda
 */
export function validateGuardConfig(guard: CompetenceGuardType): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!guard.agentId) {
    errors.push("agentId é obrigatório");
  }

  if (!guard.allowedDomains || guard.allowedDomains.length === 0) {
    errors.push("allowedDomains deve ter pelo menos um domínio");
  }

  if (!guard.forbiddenActions) {
    errors.push("forbiddenActions é obrigatório (pode ser array vazio)");
  }

  // Verifica conflitos: domínio permitido mas ação proibida que requer esse domínio
  for (const domain of guard.allowedDomains) {
    for (const action of guard.forbiddenActions) {
      if (GUARDED_ACTIONS.includes(action)) {
        // Aviso: ação guardada proibida mas domínio permitido - pode ser intencional
      }
    }
  }

  // Valida permissões contextuais
  for (const perm of guard.contextualPermissions || []) {
    if (!perm.id || !perm.condition || !perm.constraints) {
      errors.push(`Permissão contextual "${perm.id}" incompleta`);
    }
  }

  return { valid: errors.length === 0, errors };
}