/**
 * Gerenciamento de contexto persistente para agentes
 * Permite memória de longo prazo, histórico de conversas e preferências
 */

import { AgentId, AgentContext, AgentMessage, LearnedPattern, AgentPreferences, ProjectPhase, Domain } from "../types";
import { IContextManager } from "../interfaces/agent-communication";

export type { IContextManager };

// Tipo para merge parcial que permite preferências parciais
type PartialAgentContext = Partial<Omit<AgentContext, "preferences">> & { preferences?: Partial<AgentPreferences> };

/**
 * Armazenamento em arquivo (JSON) para contexto
 * Em produção, pode ser substituído por Redis, SQLite, etc.
 */
export class FileBasedContextManager implements IContextManager {
  private basePath: string;
  private cache: Map<string, AgentContext> = new Map();

  constructor(basePath: string = ".agent-context") {
    this.basePath = basePath;
  }

  /**
   * Obtém contexto do agente para um projeto
   */
  async getContext(projectId: string, agentId: AgentId): Promise<AgentContext> {
    const key = this.getCacheKey(projectId, agentId);

    // Verifica cache primeiro
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }

    // Tenta carregar do disco
    const context = await this.loadFromDisk(projectId, agentId);

    // Se não existe, cria contexto padrão
    const finalContext = context || this.createDefaultContext(projectId, agentId);

    this.cache.set(key, finalContext);
    return finalContext;
  }

  /**
   * Define contexto completo (sobrescreve)
   */
  async setContext(projectId: string, agentId: AgentId, context: AgentContext): Promise<void> {
    const key = this.getCacheKey(projectId, agentId);
    context.lastUpdated = new Date();
    this.cache.set(key, context);
    await this.saveToDisk(projectId, agentId, context);
  }

  /**
   * Mescla contexto parcial (atualiza apenas campos fornecidos)
   */
  async mergeContext(
    projectId: string,
    agentId: AgentId,
    partial: PartialAgentContext
  ): Promise<void> {
    const current = await this.getContext(projectId, agentId);
    const merged: AgentContext = {
      ...current,
      ...partial,
      memory: { ...current.memory, ...partial.memory },
      preferences: partial.preferences
        ? { ...current.preferences, ...partial.preferences } as AgentPreferences
        : current.preferences,
      learnedPatterns: partial.learnedPatterns
        ? [...current.learnedPatterns, ...partial.learnedPatterns]
        : current.learnedPatterns,
      conversationHistory: partial.conversationHistory
        ? [...current.conversationHistory, ...partial.conversationHistory]
        : current.conversationHistory,
      lastUpdated: new Date(),
    };
    await this.setContext(projectId, agentId, merged);
  }

  /**
   * Limpa contexto do agente
   */
  async clearContext(projectId: string, agentId: AgentId): Promise<void> {
    const key = this.getCacheKey(projectId, agentId);
    this.cache.delete(key);
    await this.deleteFromDisk(projectId, agentId);
  }

  /**
   * Adiciona mensagem ao histórico de conversa
   */
  async addMessage(projectId: string, agentId: AgentId, message: AgentMessage): Promise<void> {
    const context = await this.getContext(projectId, agentId);
    context.conversationHistory.push(message);
    // Mantém apenas últimas 100 mensagens
    if (context.conversationHistory.length > 100) {
      context.conversationHistory = context.conversationHistory.slice(-100);
    }
    context.lastUpdated = new Date();
    await this.saveToDisk(projectId, agentId, context);
  }

  /**
   * Obtém histórico de conversa
   */
  async getConversationHistory(
    projectId: string,
    agentId: AgentId,
    limit: number = 50
  ): Promise<AgentMessage[]> {
    const context = await this.getContext(projectId, agentId);
    return context.conversationHistory.slice(-limit);
  }

  /**
   * Atualiza preferências do agente
   */
  async updatePreferences(
    projectId: string,
    agentId: AgentId,
    preferences: Partial<AgentPreferences>
  ): Promise<void> {
    await this.mergeContext(projectId, agentId, { preferences });
  }

  /**
   * Obtém preferências do agente
   */
  async getPreferences(projectId: string, agentId: AgentId): Promise<AgentPreferences> {
    const context = await this.getContext(projectId, agentId);
    return context.preferences;
  }

  /**
   * Armazena valor na memória do agente
   */
  async setMemoryValue(projectId: string, agentId: AgentId, key: string, value: unknown): Promise<void> {
    const context = await this.getContext(projectId, agentId);
    context.memory[key] = value;
    context.lastUpdated = new Date();
    await this.saveToDisk(projectId, agentId, context);
  }

  /**
   * Obtém valor da memória do agente
   */
  async getMemoryValue<T>(projectId: string, agentId: AgentId, key: string): Promise<T | undefined> {
    const context = await this.getContext(projectId, agentId);
    return context.memory[key] as T | undefined;
  }

  /**
   * Registra padrão aprendido
   */
  async learnPattern(
    projectId: string,
    agentId: AgentId,
    pattern: Omit<LearnedPattern, "id" | "usageCount" | "lastUsed">
  ): Promise<void> {
    const context = await this.getContext(projectId, agentId);

    // Verifica se padrão similar já existe
    const existing = context.learnedPatterns.find(
      (p) => p.pattern === pattern.pattern && p.domain === pattern.domain
    );

    if (existing) {
      existing.usageCount++;
      existing.confidence = Math.min(1.0, existing.confidence + 0.05);
      existing.lastUsed = new Date();
    } else {
      context.learnedPatterns.push({
        ...pattern,
        id: crypto.randomUUID(),
        usageCount: 1,
        lastUsed: new Date(),
      });
    }

    // Mantém apenas top 50 padrões por confiança
    context.learnedPatterns.sort((a, b) => b.confidence - a.confidence);
    context.learnedPatterns = context.learnedPatterns.slice(0, 50);

    context.lastUpdated = new Date();
    await this.saveToDisk(projectId, agentId, context);
  }

  /**
   * Obtém padrões aprendidos para um domínio
   */
  async getLearnedPatterns(
    projectId: string,
    agentId: AgentId,
    domain?: Domain
  ): Promise<LearnedPattern[]> {
    const context = await this.getContext(projectId, agentId);
    if (domain) {
      return context.learnedPatterns.filter((p) => p.domain === domain);
    }
    return context.learnedPatterns;
  }

  /**
   * Cria contexto padrão para novo agente/projeto
   */
  private createDefaultContext(projectId: string, agentId: AgentId): AgentContext {
    return {
      projectId,
      agentId,
      memory: {},
      conversationHistory: [],
      learnedPatterns: [],
      preferences: this.getDefaultPreferences(agentId),
      lastUpdated: new Date(),
    };
  }

  /**
   * Preferências padrão por tipo de agente
   */
  private getDefaultPreferences(agentId: AgentId): AgentPreferences {
    const defaults: Record<AgentId, AgentPreferences> = {
      "ux-designer": {
        communicationStyle: "accessible",
        detailLevel: "comprehensive",
        proactivity: "proactive",
        riskTolerance: "balanced",
      },
      "tech-lead": {
        communicationStyle: "technical",
        detailLevel: "standard",
        proactivity: "proactive",
        riskTolerance: "conservative",
      },
      "product-manager": {
        communicationStyle: "accessible",
        detailLevel: "standard",
        proactivity: "proactive",
        riskTolerance: "balanced",
      },
      "devops": {
        communicationStyle: "technical",
        detailLevel: "standard",
        proactivity: "reactive",
        riskTolerance: "conservative",
      },
      "qa": {
        communicationStyle: "technical",
        detailLevel: "comprehensive",
        proactivity: "proactive",
        riskTolerance: "conservative",
      },
      "security": {
        communicationStyle: "technical",
        detailLevel: "comprehensive",
        proactivity: "proactive",
        riskTolerance: "conservative",
      },
      "backend-developer": {
        communicationStyle: "technical",
        detailLevel: "standard",
        proactivity: "reactive",
        riskTolerance: "balanced",
      },
      "frontend-developer": {
        communicationStyle: "accessible",
        detailLevel: "standard",
        proactivity: "reactive",
        riskTolerance: "balanced",
      },
    };

    return defaults[agentId] || {
      communicationStyle: "standard",
      detailLevel: "standard",
      proactivity: "reactive",
      riskTolerance: "balanced",
    };
  }

  /**
   * Gera chave de cache
   */
  private getCacheKey(projectId: string, agentId: AgentId): string {
    return `${projectId}:${agentId}`;
  }

  /**
   * Caminho do arquivo de contexto
   */
  private getFilePath(projectId: string, agentId: AgentId): string {
    const fs = require("fs");
    const path = require("path");
    const dir = path.join(this.basePath, projectId);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    return path.join(dir, `${agentId}.json`);
  }

  /**
   * Carrega contexto do disco
   */
  private async loadFromDisk(projectId: string, agentId: AgentId): Promise<AgentContext | null> {
    const fs = require("fs").promises;
    const filePath = this.getFilePath(projectId, agentId);

    try {
      const data = await fs.readFile(filePath, "utf-8");
      const parsed = JSON.parse(data);
      // Converte datas de string para Date
      parsed.lastUpdated = new Date(parsed.lastUpdated);
      parsed.conversationHistory = parsed.conversationHistory.map((m: AgentMessage) => ({
        ...m,
        timestamp: new Date(m.timestamp),
      }));
      parsed.learnedPatterns = parsed.learnedPatterns.map((p: LearnedPattern) => ({
        ...p,
        lastUsed: new Date(p.lastUsed),
      }));
      return parsed;
    } catch {
      return null;
    }
  }

  /**
   * Salva contexto no disco
   */
  private async saveToDisk(projectId: string, agentId: AgentId, context: AgentContext): Promise<void> {
    const fs = require("fs").promises;
    const filePath = this.getFilePath(projectId, agentId);
    await fs.writeFile(filePath, JSON.stringify(context, null, 2), "utf-8");
  }

  /**
   * Remove arquivo de contexto
   */
  private async deleteFromDisk(projectId: string, agentId: AgentId): Promise<void> {
    const fs = require("fs").promises;
    const filePath = this.getFilePath(projectId, agentId);
    try {
      await fs.unlink(filePath);
    } catch {
      // Ignora se não existe
    }
  }
}

/**
 * Contexto em memória (para testes ou desenvolvimento)
 */
export class InMemoryContextManager implements IContextManager {
  private contexts: Map<string, AgentContext> = new Map();

  private getKey(projectId: string, agentId: AgentId): string {
    return `${projectId}:${agentId}`;
  }

  async getContext(projectId: string, agentId: AgentId): Promise<AgentContext> {
    const key = this.getKey(projectId, agentId);
    if (!this.contexts.has(key)) {
      this.contexts.set(key, this.createDefaultContext(projectId, agentId));
    }
    return this.contexts.get(key)!;
  }

  async setContext(projectId: string, agentId: AgentId, context: AgentContext): Promise<void> {
    context.lastUpdated = new Date();
    this.contexts.set(this.getKey(projectId, agentId), context);
  }

  async mergeContext(
    projectId: string,
    agentId: AgentId,
    partial: PartialAgentContext
  ): Promise<void> {
    const current = await this.getContext(projectId, agentId);
    const merged: AgentContext = {
      ...current,
      ...partial,
      memory: { ...current.memory, ...partial.memory },
      preferences: partial.preferences
        ? { ...current.preferences, ...partial.preferences } as AgentPreferences
        : current.preferences,
      learnedPatterns: partial.learnedPatterns
        ? [...current.learnedPatterns, ...partial.learnedPatterns]
        : current.learnedPatterns,
      conversationHistory: partial.conversationHistory
        ? [...current.conversationHistory, ...partial.conversationHistory]
        : current.conversationHistory,
      lastUpdated: new Date(),
    };
    await this.setContext(projectId, agentId, merged);
  }

  async clearContext(projectId: string, agentId: AgentId): Promise<void> {
    this.contexts.delete(this.getKey(projectId, agentId));
  }

  async getConversationHistory(
    projectId: string,
    agentId: AgentId,
    limit: number = 50
  ): Promise<AgentMessage[]> {
    const context = await this.getContext(projectId, agentId);
    return context.conversationHistory.slice(-limit);
  }

  async updatePreferences(
    projectId: string,
    agentId: AgentId,
    preferences: Partial<AgentPreferences>
  ): Promise<void> {
    await this.mergeContext(projectId, agentId, { preferences });
  }

  async getPreferences(projectId: string, agentId: AgentId): Promise<AgentPreferences> {
    const context = await this.getContext(projectId, agentId);
    return context.preferences;
  }

  async setMemoryValue(projectId: string, agentId: AgentId, key: string, value: unknown): Promise<void> {
    const context = await this.getContext(projectId, agentId);
    context.memory[key] = value;
    context.lastUpdated = new Date();
    this.contexts.set(this.getKey(projectId, agentId), context);
  }

  async getMemoryValue<T>(projectId: string, agentId: AgentId, key: string): Promise<T | undefined> {
    const context = await this.getContext(projectId, agentId);
    return context.memory[key] as T | undefined;
  }

  async learnPattern(
    projectId: string,
    agentId: AgentId,
    pattern: Omit<LearnedPattern, "id" | "usageCount" | "lastUsed">
  ): Promise<void> {
    const context = await this.getContext(projectId, agentId);

    // Verifica se padrão similar já existe
    const existing = context.learnedPatterns.find(
      (p) => p.pattern === pattern.pattern && p.domain === pattern.domain
    );

    if (existing) {
      existing.usageCount++;
      existing.confidence = Math.min(1.0, existing.confidence + 0.05);
      existing.lastUsed = new Date();
    } else {
      context.learnedPatterns.push({
        ...pattern,
        id: crypto.randomUUID(),
        usageCount: 1,
        lastUsed: new Date(),
      });
    }

    // Mantém apenas top 50 padrões por confiança
    context.learnedPatterns.sort((a, b) => b.confidence - a.confidence);
    context.learnedPatterns = context.learnedPatterns.slice(0, 50);

    context.lastUpdated = new Date();
    this.contexts.set(this.getKey(projectId, agentId), context);
  }

  async getLearnedPatterns(
    projectId: string,
    agentId: AgentId,
    domain?: Domain
  ): Promise<LearnedPattern[]> {
    const context = await this.getContext(projectId, agentId);
    if (domain) {
      return context.learnedPatterns.filter((p) => p.domain === domain);
    }
    return context.learnedPatterns;
  }

  private createDefaultContext(projectId: string, agentId: AgentId): AgentContext {
    return {
      projectId,
      agentId,
      memory: {},
      conversationHistory: [],
      learnedPatterns: [],
      preferences: {
        communicationStyle: "detailed",
        detailLevel: "standard",
        proactivity: "reactive",
        riskTolerance: "balanced",
      },
      lastUpdated: new Date(),
    };
  }
}

/**
 * Contexto enriquecido para execução de tarefa
 */
export interface TaskContext {
  projectId: string;
  agentId: AgentId;
  phase: ProjectPhase;
  userRequest: string;
  relevantMemory: Record<string, unknown>;
  recentPatterns: LearnedPattern[];
  preferences: AgentPreferences;
  conversationSummary: string;
  availableArtifacts: string[];
}

/**
 * Construtor de contexto para tarefa
 */
export class TaskContextBuilder {
  private contextManager: IContextManager;

  constructor(contextManager: IContextManager) {
    this.contextManager = contextManager;
  }

  async build(
    projectId: string,
    agentId: AgentId,
    userRequest: string,
    phase: ProjectPhase,
    availableArtifacts: string[] = []
  ): Promise<TaskContext> {
    const agentContext = await this.contextManager.getContext(projectId, agentId);
    const recentPatterns = await this.contextManager.getLearnedPatterns(projectId, agentId);

    // Gera resumo da conversa recente
    const recentMessages = agentContext.conversationHistory.slice(-10);
    const conversationSummary = this.summarizeConversation(recentMessages);

    // Filtra memória relevante baseada na request
    const relevantMemory = this.filterRelevantMemory(agentContext.memory, userRequest);

    return {
      projectId,
      agentId,
      phase,
      userRequest,
      relevantMemory,
      recentPatterns: recentPatterns.slice(0, 10),
      preferences: agentContext.preferences,
      conversationSummary,
      availableArtifacts,
    };
  }

  private summarizeConversation(messages: AgentMessage[]): string {
    if (messages.length === 0) return "Nenhuma conversa anterior.";

    return messages
      .map((m) => `[${m.from}] ${m.type}: ${JSON.stringify(m.payload).substring(0, 200)}`)
      .join("\n");
  }

  private filterRelevantMemory(memory: Record<string, unknown>, request: string): Record<string, unknown> {
    // Implementação simples: retorna toda memória
    // Em versão avançada, usar embeddings para busca semântica
    const keywords = request.toLowerCase().split(/\s+/);
    const relevant: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(memory)) {
      const keyLower = key.toLowerCase();
      if (keywords.some((k) => keyLower.includes(k) || k.includes(keyLower))) {
        relevant[key] = value;
      }
    }

    // Se nada relevante, retorna as 10 chaves mais recentes
    if (Object.keys(relevant).length === 0) {
      const keys = Object.keys(memory).slice(-10);
      for (const key of keys) {
        relevant[key] = memory[key];
      }
    }

    return relevant;
  }
}

/**
 * Factory para criar gerenciador de contexto apropriado
 */
export function createContextManager(type: "file" | "memory" = "file", basePath?: string): IContextManager {
  switch (type) {
    case "file":
      return new FileBasedContextManager(basePath);
    case "memory":
      return new InMemoryContextManager();
    default:
      return new FileBasedContextManager(basePath);
  }
}