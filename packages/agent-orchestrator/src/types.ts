/**
 * Tipos específicos do Orquestrador da Software Factory
 * Estende os tipos de @software-factory/agents-core
 */

import { z } from "zod";
import {
  AgentId,
  Domain,
  Action,
  ProjectPhase,
  TaskRequest,
  TaskResponse,
  Deliverable,
  AuditLogEntry,
  GuardResult,
  ExecutionContext,
} from "@software-factory/agents-core";

/**
 * Etapas do fluxo padrão de entrega
 */
export const FlowStepSchema = z.enum([
  "discovery",        // Product Manager - PRD, requisitos
  "design",           // UX Designer - pesquisa, wireframes, design system
  "architecture",     // Tech Lead - arquitetura, ADRs, stack
  "implementation",   // Paralelo: DevOps, Backend, Frontend, QA
  "validation",       // QA/Security - quality gates, revisão de segurança
  "delivery",         // Entrega final, deploy checklist
] as const);

export type FlowStep = z.infer<typeof FlowStepSchema>;

/**
 * Modo de execução de uma etapa
 */
export const StepModeSchema = z.enum(["sequential", "parallel"]);
export type StepMode = z.infer<typeof StepModeSchema>;

/**
 * Mapeamento agente → (domínio, ação) dentro de uma etapa
 */
export interface AgentStepConfig {
  domain: Domain;
  action: Action;
}

/**
 * Definição de uma etapa do fluxo
 */
export interface FlowStepDefinition {
  id: FlowStep;
  name: string;
  description: string;
  phase: ProjectPhase;
  mode: StepMode;
  agents: AgentId[];
  domains: Domain[];
  actions: Action[];
  deliverableTemplates: string[];
  dependsOn: FlowStep[];
  requiredApprovalsFrom?: AgentId[];
  /**
   * Sobrescreve o domínio/ação usado para um agente específico nesta etapa.
   * Quando ausente, o orquestrador tenta inferir com base nos allowedDomains do agente.
   */
  agentConfigs?: Partial<Record<AgentId, AgentStepConfig>>;
}

/**
 * Resultado da execução de uma etapa
 */
export interface StepExecutionResult {
  stepId: FlowStep;
  agentId: AgentId;
  status: "completed" | "failed" | "blocked" | "skipped";
  taskResponse?: TaskResponse;
  guardResult?: GuardResult;
  deliverables: Deliverable[];
  errors: string[];
  executionTimeMs: number;
  rationale: string;
}

/**
 * Estado do projeto sob orquestração
 */
export interface OrchestrationProject {
  id: string;
  name: string;
  userRequest: string;
  phase: ProjectPhase;
  currentStep: FlowStep | null;
  completedSteps: FlowStep[];
  agentsInvolved: AgentId[];
  deliverables: Deliverable[];
  auditLog: AuditLogEntry[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Configuração do orquestrador
 */
export interface OrchestratorConfig {
  projectRoot: string;
  storageDir: string;
  dryRun: boolean;
  autoApprove: boolean;
  maxParallelAgents: number;
  defaultPriority: "low" | "normal" | "high" | "critical";
}

/**
 * Solicitação de orquestração (entrada do usuário)
 */
export interface OrchestrationRequest {
  userRequest: string;
  projectName?: string;
  projectDescription?: string;
  preferredAgents?: AgentId[];
  skipSteps?: FlowStep[];
  dryRun?: boolean;
}

/**
 * Resumo da execução do orquestrador
 */
export interface OrchestrationSummary {
  projectId: string;
  totalSteps: number;
  completedSteps: number;
  failedSteps: number;
  totalDeliverables: number;
  totalExecutionTimeMs: number;
  agentsUsed: AgentId[];
  status: "success" | "partial" | "failed";
}
