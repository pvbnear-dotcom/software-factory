/**
 * FileAuditLogger - Implementação de IAuditLog baseada em arquivo
 * Delegada ao ProjectStore para persistência de entradas de auditoria.
 */

import {
  IAuditLog,
  AuditLogEntry,
  AgentId,
  Action,
  Domain,
} from "@software-factory/agents-core";
import { ProjectStore } from "./context-store";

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

export class FileAuditLogger implements IAuditLog {
  constructor(private readonly store: ProjectStore) {}

  async append(entry: AuditLogEntry): Promise<void> {
    // O projectId vem da entrada; usamos o store diretamente
    // Como o ProjectStore.appendAuditEntry precisa do projectId,
    // extraímos da metadata ou da entrada.
    const projectId = this.extractProjectId(entry);
    this.store.appendAuditEntry(projectId, entry);
  }

  async query(filter: AuditLogFilter): Promise<AuditLogEntry[]> {
    let entries: AuditLogEntry[] = [];

    if (filter.projectId) {
      entries = this.store.getAuditLog(filter.projectId);
    } else {
      // Sem projectId, varre todos os arquivos de auditoria
      // (implementação simplificada: retorna vazio, requer projectId)
      entries = [];
    }

    return this.applyFilter(entries, filter);
  }

  async getByAgent(agentId: AgentId, limit?: number): Promise<AuditLogEntry[]> {
    // Implementação simplificada: requer projectId para saber o arquivo.
    // Para buscar por agente em todos projetos, precisaria varrer todos os arquivos.
    return [];
  }

  async getByProject(projectId: string): Promise<AuditLogEntry[]> {
    return this.store.getAuditLog(projectId);
  }

  async getByCorrelation(correlationId: string): Promise<AuditLogEntry[]> {
    // Requer varrer todos os arquivos de auditoria
    return [];
  }

  private extractProjectId(entry: AuditLogEntry): string {
    // Tenta extrair projectId do input ou metadata
    const input = entry.input as Record<string, unknown> | undefined;
    if (input && typeof input === "object" && "projectId" in input) {
      return String(input.projectId);
    }
    return "default";
  }

  private applyFilter(
    entries: AuditLogEntry[],
    filter: AuditLogFilter
  ): AuditLogEntry[] {
    return entries
      .filter((e) => {
        if (filter.agentId && e.agentId !== filter.agentId) return false;
        if (filter.actionType && e.action.type !== filter.actionType) return false;
        if (filter.domain && e.action.domain !== filter.domain) return false;
        if (filter.success !== undefined && e.success !== filter.success) return false;
        if (filter.fromDate && new Date(e.timestamp) < filter.fromDate!) return false;
        if (filter.toDate && new Date(e.timestamp) > filter.toDate!) return false;
        return true;
      })
      .sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1))
      .slice(0, filter.limit ?? Infinity);
  }
}
