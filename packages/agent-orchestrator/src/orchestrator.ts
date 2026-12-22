/**
 * Orchestrator - Motor de orquestração de agentes da Software Factory
 *
 * Recebe uma requisição do usuário, interpreta a intenção, executa o fluxo
 * padrão de etapas (respeitando sequencial vs paralelo), valida travas de
 * competência antes de cada acionamento e persiste todo o contexto e auditoria.
 */

import * as path from "path";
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
  competenceValidator,
  agentRegistry,
  validators,
} from "@software-factory/agents-core";
import {
  OrchestrationRequest,
  OrchestrationProject,
  StepExecutionResult,
  OrchestrationSummary,
  FlowStep,
  OrchestratorConfig,
} from "./types";
import { DefaultFlow } from "./flows/default-flow";
import {
  IntentAnalysis,
  LLMIntentParser,
} from "./intent-parser";
import { IAgentRunner, createAgentRunner } from "./agent-runner";
import { ProjectStore, resultToAuditEntry } from "./context-store";
import { FileAuditLogger } from "./audit-logger";

/**
 * Resultado da execução de uma etapa (com suporte a paralelismo)
 */
interface ParallelStepResult {
  stepId: string;
  results: StepExecutionResult[];
}

/**
 * Orquestrador principal
 */
export class Orchestrator {
  private readonly config: OrchestratorConfig;
  private readonly flow: DefaultFlow;
  private readonly runner: IAgentRunner;
  private readonly store: ProjectStore;
  private readonly auditLogger: FileAuditLogger;

  constructor(config: Partial<OrchestratorConfig> = {}) {
    this.config = {
      projectRoot: process.cwd(),
      dryRun: false,
      autoApprove: false,
      maxParallelAgents: 4,
      defaultPriority: "normal",
      ...config,
      storageDir: config.storageDir ?? joinStorageDir(process.cwd()),
    };

    this.flow = new DefaultFlow();
    this.runner = createAgentRunner(this.config.dryRun ? "mock" : "shell", this.config.projectRoot);
    this.store = new ProjectStore({ baseDir: this.config.storageDir });
    this.auditLogger = new FileAuditLogger(this.store);
  }

  /**
   * Ponto de entrada principal. Orquestra todo o fluxo a partir de uma requisição do usuário.
   */
  async orchestrate(request: OrchestrationRequest): Promise<OrchestrationSummary> {
    const totalStart = Date.now();

    // 1. Interpreta a intenção do usuário (LLM com fallback para regras)
    const parser = new LLMIntentParser(request.userRequest);
    const intent = await parser.analyze();

    // 2. Cria o projeto de orquestração
    const project = this.createOrchestrationProject(request, intent);

    // 3. Aplica steps para pular (do request + da intenção)
    const skipSteps = new Set<FlowStep>([
      ...(request.skipSteps ?? []),
      ...(intent.skipSteps ?? []),
    ]);

    // 4. Obtém etapas ordenadas pelo fluxo
    const orderedSteps = this.flow.getOrderedSteps().filter((s) => !skipSteps.has(s.id));

    // 5. Executa cada etapa (ou grupo paralelo)
    const orderedActive = orderedSteps.filter((s) => !skipSteps.has(s.id));

    const completedSteps: FlowStep[] = [];
    const failedSteps: FlowStep[] = [];
    const agentsUsed = new Set<AgentId>();
    let totalDeliverables = 0;

    // Agrupa steps por nível de dependência para execução paralela quando apropriado
    const parallelGroups = this.flow.getParallelGroups().filter((g) =>
      g.some((s) => !skipSteps.has(s.id))
    );

    for (const group of parallelGroups) {
      const activeSteps = group.filter((s) => !skipSteps.has(s.id));
      if (activeSteps.length === 0) continue;

      const isParallelGroup = group[0].mode === "parallel" && activeSteps.length > 1;

      if (isParallelGroup) {
        console.log(
          `  [${activeSteps.map((s) => s.id).join(",")}] Executando grupo paralelo`
        );
        // Executa steps independentes em paralelo
        const groupResults = await Promise.all(
          activeSteps.map((stepDef) =>
            this.executeStepDefinition(stepDef, project, request.userRequest)
          )
        );
        for (const result of groupResults) {
          this.recordStepResult(result, completedSteps, failedSteps, agentsUsed);
          totalDeliverables += result.deliverables.length;
        }
      } else {
        // Executa sequencialmente. Uma step pode ter múltiplos agentes (ex: validation).
        // A step só considera concluída se TODOS os seus agentes tiveram sucesso.
        for (const stepDef of activeSteps) {
          const stepResults: StepExecutionResult[] = [];
          for (const agentId of stepDef.agents) {
            const result = await this.executeStepStep(
              stepDef,
              agentId,
              project,
              request.userRequest
            );
            stepResults.push(result);
            agentsUsed.add(result.agentId);
            totalDeliverables += result.deliverables.length;
          }

          const allCompleted = stepResults.every((r) => r.status === "completed");
          const anyFailed = stepResults.some((r) => r.status === "failed");
          const stepStatus: StepExecutionResult["status"] = allCompleted
            ? "completed"
            : anyFailed
              ? "failed"
              : "blocked";

          const mergedResult: StepExecutionResult = {
            ...stepResults[0],
            stepId: stepDef.id as FlowStep,
            status: stepStatus,
            deliverables: stepResults.flatMap((r) => r.deliverables),
            errors: stepResults.flatMap((r) => r.errors),
            executionTimeMs: stepResults.reduce((s, r) => s + r.executionTimeMs, 0),
            rationale: stepResults.map((r) => r.rationale).join("; "),
          };

          this.recordStepResult(mergedResult, completedSteps, failedSteps, agentsUsed);
          console.log(
            `  [${stepDef.id}] ${stepDef.name} → ${stepStatus} (${stepResults.length} agente(s))`
          );
        }
      }

      // Atualiza a fase do projeto com o último step ativo do grupo
      const lastStep = activeSteps[activeSteps.length - 1];
      this.updateProjectPhase(project, lastStep.phase);
    }

    // 6. Finaliza o projeto
    project.completedSteps = completedSteps;
    project.updatedAt = new Date().toISOString();
    this.store.saveOrchestrationProject(project);

    const totalTime = Date.now() - totalStart;

    return {
      projectId: project.id,
      totalSteps: orderedSteps.length,
      completedSteps: completedSteps.length,
      failedSteps: failedSteps.length,
      totalDeliverables,
      totalExecutionTimeMs: totalTime,
      agentsUsed: Array.from(agentsUsed),
      status: failedSteps.length === 0 ? "success" : failedSteps.length === orderedSteps.length ? "failed" : "partial",
    };
  }

  /* ==================== Internos ==================== */

  private createOrchestrationProject(
    request: OrchestrationRequest,
    intent: IntentAnalysis
  ): OrchestrationProject {
    const id = crypto.randomUUID?.() ?? `orch-${Date.now()}`;
    const now = new Date().toISOString();

    const project: OrchestrationProject = {
      id,
      name: request.projectName ?? intent.projectType,
      userRequest: request.userRequest,
      phase: "discovery",
      currentStep: null,
      completedSteps: [],
      agentsInvolved: intent.agents,
      deliverables: [],
      auditLog: [],
      createdAt: now,
      updatedAt: now,
    } as OrchestrationProject;

    this.store.saveOrchestrationProject(project);
    return project;
  }

  private async executeStepDefinition(
    stepDef: ReturnType<typeof this.flow.getOrderedSteps>[number],
    project: OrchestrationProject,
    userRequest: string
  ): Promise<StepExecutionResult> {
    // Se a etapa tem múltiplos agentes (ex: validation), executa cada um
    // Se for um agente só, executa esse
    const agentId = stepDef.agents[0];
    if (!agentId) {
      return this.makeSkippedResult(stepDef.id, "Nenhum agente definido na etapa");
    }
    return this.executeStepStep(stepDef, agentId, project, userRequest);
  }

  private async executeStepStep(
    stepDef: ReturnType<typeof this.flow.getOrderedSteps>[number],
    agentId: AgentId,
    project: OrchestrationProject,
    userRequest: string
  ): Promise<StepExecutionResult> {
    const start = Date.now();
    project.currentStep = stepDef.id as FlowStep;
    this.store.saveOrchestrationProject(project);

    // Determina domínio e ação específicos para este agente na etapa
    const agentConfig = this.resolveAgentConfig(stepDef, agentId);

    // 1. Valida competência antes de executar
    const guardResult = this.validateCompetenceForStep(
      agentId,
      stepDef,
      project,
      userRequest,
      agentConfig.domain,
      agentConfig.action
    );

    // Log da validação
    await this.auditLogger.append({
      id: crypto.randomUUID?.() ?? `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      agentId,
      action: {
        id: crypto.randomUUID?.() ?? `action-${Date.now()}`,
        agentId,
        domain: stepDef.domains[0] ?? "system-architecture",
        type: stepDef.actions[0] ?? "collaborate",
        input: { step: stepDef.id, userRequest },
        purpose: `Orchestration step ${stepDef.id}`,
        expectedOutput: stepDef.deliverableTemplates.join(", "),
      },
      guardResult,
      input: { step: stepDef.id },
      output: null,
      decisionRationale: guardResult.reason ?? "Competence validated",
      success: guardResult.allowed,
      executionTimeMs: 0,
    });

    if (!guardResult.allowed) {
      // Se houver redirecionamento (soft redirect), tenta o agente redirecionado
      if (guardResult.redirectTo && guardResult.level === "SOFT") {
        console.warn(
          `[Orchestrator] ${agentId} não pode executar ${stepDef.id}. Redirecionando para ${guardResult.redirectTo}`
        );
        return this.executeStepStep(stepDef, guardResult.redirectTo, project, userRequest);
      }

      return {
        stepId: stepDef.id as FlowStep,
        agentId,
        status: "blocked",
        errors: [guardResult.reason ?? "Competence guard blocked execution"],
        deliverables: [],
        guardResult,
        executionTimeMs: Date.now() - start,
        rationale: `Bloqueado por guarda de competência: ${guardResult.reason}`,
      };
    }

    // 2. Monta a TaskRequest para o agente
    const taskRequest: TaskRequest = {
      taskId: crypto.randomUUID?.() ?? `task-${Date.now()}`,
      domain: agentConfig.domain,
      action: agentConfig.action,
      input: {
        step: stepDef.id,
        projectId: project.id,
        userRequest,
        templates: stepDef.deliverableTemplates,
      },
      constraints: [...(stepDef.requiredApprovalsFrom ?? []).map((a) => `approval-from:${a}`)],
      expectedOutput: {
        format: "markdown",
        template: stepDef.deliverableTemplates[0],
      },
      priority: this.config.defaultPriority,
      requesterId: agentId,
    };

    // 3. Executa o agente
    let taskResponse: TaskResponse;
    try {
      taskResponse = await this.runner.runTask(agentId, taskRequest);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      return {
        stepId: stepDef.id as FlowStep,
        agentId,
        status: "failed",
        errors: [errorMsg],
        deliverables: [],
        guardResult,
        executionTimeMs: Date.now() - start,
        rationale: `Falha na execução do agente: ${errorMsg}`,
      };
    }

    // 4. Persiste deliverables
    for (const d of taskResponse.deliverables) {
      this.store.saveDeliverable(d);
      project.deliverables.push(d);
    }

    // 5. Log de auditoria da execução
    await this.auditLogger.append(resultToAuditEntry(project.id, {
      ...taskResponse,
      stepId: stepDef.id as FlowStep,
      agentId,
      guardResult,
      rationale: `Execução de ${stepDef.name} por ${agentId}`,
    } as StepExecutionResult, agentId));

    // 6. Atualiza projeto
    this.store.saveOrchestrationProject(project);

    const mappedStatus: StepExecutionResult["status"] =
      taskResponse.status === "needs-clarification"
        ? "blocked"
        : taskResponse.status;

    return {
      stepId: stepDef.id as FlowStep,
      agentId,
      status: mappedStatus,
      taskResponse,
      guardResult,
      deliverables: taskResponse.deliverables,
      errors: taskResponse.errors ?? [],
      executionTimeMs: Date.now() - start,
      rationale: `Execução concluída com status ${taskResponse.status}`,
    };
  }

  /**
   * Registra o resultado de uma step nos acumuladores de sucesso/falha,
   * evitando duplicatas quando uma step tem múltiplos agentes.
   */
  private recordStepResult(
    result: StepExecutionResult,
    completedSteps: FlowStep[],
    failedSteps: FlowStep[],
    agentsUsed: Set<AgentId>
  ): void {
    if (result.status === "completed") {
      if (!completedSteps.includes(result.stepId)) {
        completedSteps.push(result.stepId);
      }
    } else {
      if (!failedSteps.includes(result.stepId)) {
        failedSteps.push(result.stepId);
      }
    }
    agentsUsed.add(result.agentId);
  }

  private validateCompetenceForStep(
    agentId: AgentId,
    stepDef: ReturnType<typeof this.flow.getOrderedSteps>[number],
    project: OrchestrationProject,
    userRequest: string,
    domain: Domain,
    action: Action
  ): GuardResult {
    const agentAction: ReturnType<typeof validators.agentAction> = {
      id: crypto.randomUUID?.() ?? `action-${Date.now()}`,
      agentId,
      domain,
      type: action,
      input: { step: stepDef.id, userRequest },
      purpose: `Orchestration step ${stepDef.id}`,
    };

    const context: ExecutionContext = {
      projectId: project.id,
      phase: stepDef.phase,
      currentArtifacts: project.deliverables.map((d) => d.id),
      requestingAgent: agentId,
      userRequest,
    };

    const guard = agentRegistry.getGuard(agentId);
    if (!guard) {
      return {
        allowed: true,
        level: "NORMAL",
        reason: "No guard registered for agent, allowing execution",
      };
    }

    return competenceValidator.validate(guard, agentAction, context);
  }

  /**
   * Resolve o domínio e ação a serem usados para um agente específico em uma etapa.
   * Usa agentConfigs quando disponível, senão infere com base nos allowedDomains do agente.
   */
  private resolveAgentConfig(
    stepDef: ReturnType<typeof this.flow.getOrderedSteps>[number],
    agentId: AgentId
  ): { domain: Domain; action: Action } {
    // 1. Usa config explícita se houver
    const explicit = stepDef.agentConfigs?.[agentId];
    if (explicit) {
      return explicit;
    }

    // 2. Infere: primeiro domínio da step que é permitido para este agente
    const guard = agentRegistry.getGuard(agentId);
    const allowed = guard ? guard.allowedDomains : [];
    for (const d of stepDef.domains) {
      if (allowed.includes(d)) {
        // Mapeia para a primeira ação da step (simplificação)
        return { domain: d, action: stepDef.actions[0] ?? "collaborate" };
      }
    }

    // 3. Fallback
    return { domain: stepDef.domains[0] ?? "system-architecture", action: stepDef.actions[0] ?? "collaborate" };
  }

  private updateProjectPhase(project: OrchestrationProject, phase: ProjectPhase): void {
    project.phase = phase;
    project.updatedAt = new Date().toISOString();
    this.store.saveOrchestrationProject(project);
  }

  private makeSkippedResult(
    stepId: string,
    reason: string
  ): StepExecutionResult {
    return {
      stepId: stepId as FlowStep,
      agentId: "product-manager" as AgentId,
      status: "skipped",
      errors: [],
      deliverables: [],
      executionTimeMs: 0,
      rationale: reason,
    };
  }

  /* ==================== Consultas ==================== */

  getProject(projectId: string): OrchestrationProject | null {
    return this.store.getOrchestrationProject(projectId);
  }

  listProjects(): import("@software-factory/agents-core").Project[] {
    return this.store.listProjects();
  }

  getDeliverables(projectId: string): Deliverable[] {
    return this.store.listDeliverablesByProject(projectId);
  }

  getAuditLog(projectId: string): AuditLogEntry[] {
    return this.store.getAuditLog(projectId);
  }
}

/**
 * Cria o diretório de armazenamento dentro do projeto
 */
function joinStorageDir(projectRoot: string): string {
  return path.join(projectRoot, ".sf-orchestrator");
}

/**
 * Função de conveniência para criar e executar o orquestrador
 */
export async function runOrchestration(
  userRequest: string,
  opts?: {
    projectName?: string;
    projectDescription?: string;
    dryRun?: boolean;
    storageDir?: string;
  }
): Promise<OrchestrationSummary> {
  const { createOrchestrationRequest } = await import("./intent-parser");
  const orchestrator = new Orchestrator({
    dryRun: opts?.dryRun ?? false,
    storageDir: opts?.storageDir,
  });
  const request = createOrchestrationRequest(userRequest, {
    projectName: opts?.projectName,
    dryRun: opts?.dryRun,
  });
  return orchestrator.orchestrate(request);
}
