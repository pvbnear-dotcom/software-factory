/**
 * ContextStore - Persistência do estado de orquestração
 *
 * Salva projetos, deliverables e log de auditoria em arquivo JSON
 * dentro do diretório de armazenamento (por padrão <projeto>/.sf-orchestrator/).
 * Usado pelo Orquestrador para manter contexto entre as etapas do fluxo.
 */

import {
  Deliverable,
  AuditLogEntry,
  Project,
  ProjectPhase,
  AgentId,
} from "@software-factory/agents-core";
import { OrchestrationProject, StepExecutionResult } from "./types";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";

/**
 * Configuração do armazenamento de arquivos
 */
interface FileStoreConfig {
  baseDir: string;
}

/**
 * Armazenamento baseado em arquivo JSON para projetos de orquestração
 */
export class ProjectStore {
  private readonly baseDir: string;
  private readonly projectsDir: string;
  private readonly deliverablesDir: string;
  private readonly auditDir: string;

  constructor(config: FileStoreConfig) {
    this.baseDir = config.baseDir;
    this.projectsDir = join(this.baseDir, "projects");
    this.deliverablesDir = join(this.baseDir, "deliverables");
    this.auditDir = join(this.baseDir, "audit");
    this.ensureDirs();
  }

  private ensureDirs(): void {
    for (const dir of [this.baseDir, this.projectsDir, this.deliverablesDir, this.auditDir]) {
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }
    }
  }

  private projectPath(id: string): string {
    return join(this.projectsDir, `${id}.json`);
  }

  private deliverablePath(id: string): string {
    return join(this.deliverablesDir, `${id}.json`);
  }

  private auditPath(projectId: string): string {
    return join(this.auditDir, `${projectId}.json`);
  }

  /* ==================== Projetos ==================== */

  createProject(project: Omit<Project, "id" | "createdAt" | "updatedAt">): Project {
    const id = crypto.randomUUID?.() ?? `proj-${Date.now()}`;
    const now = new Date().toISOString();
    const fullProject: Project = {
      ...project,
      id,
      createdAt: now,
      updatedAt: now,
    };
    writeFileSync(this.projectPath(id), JSON.stringify(fullProject, null, 2), "utf-8");
    return fullProject;
  }

  getProject(id: string): Project | null {
    try {
      const raw = readFileSync(this.projectPath(id), "utf-8");
      return JSON.parse(raw) as Project;
    } catch {
      return null;
    }
  }

  listProjects(): Project[] {
    if (!existsSync(this.projectsDir)) return [];
    const files = this.listFiles(this.projectsDir);
    return files
      .map((f) => {
        try {
          return JSON.parse(readFileSync(join(this.projectsDir, f), "utf-8")) as Project;
        } catch {
          return null;
        }
      })
      .filter((p): p is Project => p !== null)
      .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  }

  updateProject(id: string, updates: Partial<Project>): Project | null {
    const existing = this.getProject(id);
    if (!existing) return null;
    const updated: Project = {
      ...existing,
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    };
    writeFileSync(this.projectPath(id), JSON.stringify(updated, null, 2), "utf-8");
    return updated;
  }

  /* ==================== Deliverables ==================== */

  saveDeliverable(deliverable: Deliverable): void {
    writeFileSync(
      this.deliverablePath(deliverable.id),
      JSON.stringify(deliverable, null, 2),
      "utf-8"
    );
  }

  getDeliverable(id: string): Deliverable | null {
    try {
      const raw = readFileSync(this.deliverablePath(id), "utf-8");
      return JSON.parse(raw) as Deliverable;
    } catch {
      return null;
    }
  }

  listDeliverablesByProject(projectId: string): Deliverable[] {
    if (!existsSync(this.deliverablesDir)) return [];
    const files = this.listFiles(this.deliverablesDir);
    return files
      .map((f) => {
        try {
          const d = JSON.parse(readFileSync(join(this.deliverablesDir, f), "utf-8")) as Deliverable;
          return d;
        } catch {
          return null;
        }
      })
      .filter((d): d is Deliverable => d !== null)
      .filter((d) => {
        // O deliverable não tem projectId direto no schema, então
        // filtramos por tags ou pela lista de artifacts do projeto.
        // Aqui retornamos todos e deixamos o caller filtrar se necessário.
        return true;
      });
  }

  listDeliverablesByAgent(agentId: AgentId): Deliverable[] {
    if (!existsSync(this.deliverablesDir)) return [];
    const files = this.listFiles(this.deliverablesDir);
    return files
      .map((f) => {
        try {
          return JSON.parse(readFileSync(join(this.deliverablesDir, f), "utf-8")) as Deliverable;
        } catch {
          return null;
        }
      })
      .filter((d): d is Deliverable => d !== null && d.agentId === agentId);
  }

  /* ==================== Audit Log ==================== */

  appendAuditEntry(projectId: string, entry: AuditLogEntry): void {
    const path = this.auditPath(projectId);
    let existing: AuditLogEntry[] = [];
    if (existsSync(path)) {
      try {
        existing = JSON.parse(readFileSync(path, "utf-8"));
      } catch {
        existing = [];
      }
    }
    existing.push(entry);
    writeFileSync(path, JSON.stringify(existing, null, 2), "utf-8");
  }

  getAuditLog(projectId: string): AuditLogEntry[] {
    try {
      const raw = readFileSync(this.auditPath(projectId), "utf-8");
      return JSON.parse(raw) as AuditLogEntry[];
    } catch {
      return [];
    }
  }

  /* ==================== OrquestrationProject (view estendida) ==================== */

  saveOrchestrationProject(op: OrchestrationProject): void {
    // Usamos o projectPath com o id do OrchestrationProject
    writeFileSync(
      this.projectPath(op.id),
      JSON.stringify(op, null, 2),
      "utf-8"
    );
  }

  getOrchestrationProject(id: string): OrchestrationProject | null {
    try {
      const raw = readFileSync(this.projectPath(id), "utf-8");
      return JSON.parse(raw) as OrchestrationProject;
    } catch {
      return null;
    }
  }

  /* ==================== Utils ==================== */

  private listFiles(dir: string): string[] {
    try {
      const fs = require("fs");
      return fs.readdirSync(dir).filter((f: string) => f.endsWith(".json"));
    } catch {
      return [];
    }
  }
}

/**
 * Converte um StepExecutionResult em AuditLogEntry para persistência
 */
export function resultToAuditEntry(
  projectId: string,
  result: StepExecutionResult,
  agentId: AgentId
): AuditLogEntry {
  return {
    id: crypto.randomUUID?.() ?? `audit-${Date.now()}`,
    timestamp: new Date().toISOString(),
    agentId,
    action: {
      id: crypto.randomUUID?.() ?? `action-${Date.now()}`,
      agentId,
      domain: "system-architecture",
      type: "collaborate",
      input: result.rationale,
      purpose: `Orchestration step: ${result.stepId}`,
    },
    guardResult: result.guardResult ?? {
      allowed: true,
      level: "NORMAL",
      reason: "Orchestrator-managed execution",
    },
    input: result.rationale,
    output: result.deliverables,
    decisionRationale: result.rationale,
    success: result.status === "completed",
    errorMessage: (result.errors ?? []).length > 0 ? (result.errors ?? []).join("; ") : undefined,
    executionTimeMs: result.executionTimeMs,
  };
}
