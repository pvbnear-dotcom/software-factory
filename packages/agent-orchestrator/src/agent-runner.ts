/**
 * AgentRunner - Responsável por executar um agente específico
 * passando um TaskRequest e recebendo um TaskResponse.
 *
 * Suporta três estratégias:
 * 1. Shell: executa `opencode run agent-<id> "<prompt>"` via shell
 * 2. Direct: importa o agent.ts do pacote e chama executeTask diretamente
 * 3. Mock: simula a execução (útil para testes e dry-run)
 */

import {
  AgentId,
  TaskRequest,
  TaskResponse,
  Deliverable,
  Domain,
  Action,
  GuardResult,
} from "@software-factory/agents-core";
import { execSync } from "child_process";
import { existsSync } from "fs";
import { join } from "path";

/**
 * Resultado bruto de execução de agente
 */
export interface RawAgentResult {
  success: boolean;
  output?: unknown;
  error?: string;
  executionTimeMs: number;
}

/**
 * Interface que todo AgentRunner deve implementar
 */
export interface IAgentRunner {
  /**
   * Executa uma tarefa em um agente específico
   */
  runTask(
    agentId: AgentId,
    request: TaskRequest
  ): Promise<TaskResponse>;

  /**
   * Verifica se o agente está disponível para execução
   */
  isAgentAvailable(agentId: AgentId): Promise<boolean>;
}

/**
 * Caminho base dos pacotes de agentes no monorepo
 */
const AGENTS_PACKAGES_DIR = join(
  process.cwd(),
  "packages",
  "agent-"
);

/**
 * Mapeia agentId para o nome da pasta do pacote
 */
function agentIdToPackageDir(agentId: AgentId): string {
  return `agent-${agentId}`;
}

/**
 * ShellAgentRunner - executa agentes via `opencode run` (CLI do OpenCode)
 */
export class ShellAgentRunner implements IAgentRunner {
  private readonly cwd: string;

  constructor(cwd: string = process.cwd()) {
    this.cwd = cwd;
  }

  async runTask(agentId: AgentId, request: TaskRequest): Promise<TaskResponse> {
    const start = Date.now();
    const prompt = this.buildPrompt(request);

    try {
      const cmd = `opencode run agent-${agentId} "${prompt}"`;
      const output = execSync(cmd, {
        cwd: this.cwd,
        encoding: "utf-8",
        maxBuffer: 10 * 1024 * 1024,
        timeout: 300000, // 5 min
      });

      return this.parseShellOutput(output, request, Date.now() - start);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      return {
        taskId: request.taskId,
        status: "failed",
        deliverables: [],
        errors: [`Shell execution failed: ${errorMsg}`],
        executedBy: agentId,
        executionTimeMs: Date.now() - start,
      };
    }
  }

  async isAgentAvailable(agentId: AgentId): Promise<boolean> {
    try {
      execSync(`opencode agents list`, {
        cwd: this.cwd,
        encoding: "utf-8",
        stdio: ["pipe", "pipe", "pipe"],
      });
      return true;
    } catch {
      return false;
    }
  }

  private buildPrompt(request: TaskRequest): string {
    const parts = [
      `Domínio: ${request.domain}`,
      `Ação: ${request.action}`,
      `Entrada: ${JSON.stringify(request.input)}`,
      `Restrições: ${request.constraints.join(", ")}`,
      `Saída esperada: ${request.expectedOutput.format}${
        request.expectedOutput.template ? ` (template: ${request.expectedOutput.template})` : ""
      }`,
      `Prioridade: ${request.priority}`,
    ];
    return parts.join("\n");
  }

  private parseShellOutput(
    output: string,
    request: TaskRequest,
    executionTimeMs: number
  ): TaskResponse {
    // Tenta parsear como JSON primeiro
    try {
      const parsed = JSON.parse(output);
      if (parsed.taskId && parsed.status) {
        return {
          ...parsed,
          taskId: request.taskId,
          executedBy: request.requesterId,
          executionTimeMs,
        } as TaskResponse;
      }
    } catch {
      // Ignora, tenta extrair deliverables do texto
    }

    // Fallback: cria um deliverable com o texto bruto
    const deliverable: Deliverable = {
      id: crypto.randomUUID?.() ?? `${request.taskId}-deliverable`,
      agentId: request.requesterId,
      type: "text-output",
      name: `Output de ${request.action}`,
      content: output.trim(),
      format: "markdown",
      status: "draft",
      version: "1.0.0",
      approvals: [],
      tags: ["shell-output"],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return {
      taskId: request.taskId,
      status: "completed",
      deliverables: [deliverable],
      executedBy: request.requesterId,
      executionTimeMs,
    };
  }
}

/**
 * DirectAgentRunner - importa o agent.ts do pacote e chama executeTask diretamente
 * Útil quando os agentes estão implementados como classes TypeScript no monorepo
 */
export class DirectAgentRunner implements IAgentRunner {
  private readonly agentCache = new Map<AgentId, any>();

  async runTask(agentId: AgentId, request: TaskRequest): Promise<TaskResponse> {
    const start = Date.now();
    const agentModule = await this.loadAgent(agentId);

    if (!agentModule) {
      return {
        taskId: request.taskId,
        status: "failed",
        deliverables: [],
        errors: [`Agent module not found for ${agentId}`],
        executedBy: agentId,
        executionTimeMs: Date.now() - start,
      };
    }

    try {
      const agent = agentModule.default || agentModule;
      const response = await agent.executeTask(request);
      return {
        ...response,
        taskId: request.taskId,
        executedBy: agentId,
        executionTimeMs: Date.now() - start,
      };
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      return {
        taskId: request.taskId,
        status: "failed",
        deliverables: [],
        errors: [`Direct execution failed: ${errorMsg}`],
        executedBy: agentId,
        executionTimeMs: Date.now() - start,
      };
    }
  }

  async isAgentAvailable(agentId: AgentId): Promise<boolean> {
    try {
      await this.loadAgent(agentId);
      return true;
    } catch {
      return false;
    }
  }

  private async loadAgent(agentId: AgentId): Promise<any> {
    if (this.agentCache.has(agentId)) {
      return this.agentCache.get(agentId);
    }

    const pkgDir = join(AGENTS_PACKAGES_DIR, agentIdToPackageDir(agentId));
    const agentTs = join(pkgDir, "src", "agent.ts");
    const agentJs = join(pkgDir, "dist", "agent.js");

    let module: any = null;

    if (existsSync(agentTs)) {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      module = require(agentTs);
    } else if (existsSync(agentJs)) {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      module = require(agentJs);
    }

    this.agentCache.set(agentId, module);
    return module;
  }
}

/**
 * MockAgentRunner - simula a execução de um agente.
 * Útil para dry-run, testes e quando nenhum agente real está disponível.
 * Gera deliverables baseados nos templates do agente (via agents-core metadata).
 */
export class MockAgentRunner implements IAgentRunner {
  private readonly delayMs: number;

  constructor(delayMs: number = 100) {
    this.delayMs = delayMs;
  }

  async runTask(agentId: AgentId, request: TaskRequest): Promise<TaskResponse> {
    const start = Date.now();
    await this.sleep(this.delayMs);

    // Gera um deliverable simulado baseado na ação e domínio
    const deliverable: Deliverable = {
      id: crypto.randomUUID?.() ?? `${request.taskId}-mock-${Date.now()}`,
      agentId: request.requesterId,
      type: request.action,
      name: `${request.action} - ${request.domain}`,
      content: this.generateMockContent(agentId, request),
      format: request.expectedOutput.format,
      status: "draft",
      version: "1.0.0",
      approvals: [],
      tags: ["mock", agentId, request.domain],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return {
      taskId: request.taskId,
      status: "completed",
      deliverables: [deliverable],
      executedBy: agentId,
      executionTimeMs: Date.now() - start,
    };
  }

  async isAgentAvailable(): Promise<boolean> {
    return true;
  }

  private generateMockContent(agentId: AgentId, request: TaskRequest): string {
    return `# Mock Deliverable\n\n**Agente:** ${agentId}\n**Domínio:** ${request.domain}\n**Ação:** ${request.action}\n\nEste é um deliverable simulado gerado pelo MockAgentRunner. Em execução real, este conteúdo seria produzido pelo agente ${agentId} com base na entrada:\n\n\`\`\`json\n${JSON.stringify(request.input, null, 2)}\n\`\`\``;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

/**
 * Factory para criar o AgentRunner adequado com base no ambiente
 */
export function createAgentRunner(
  mode: "shell" | "direct" | "mock" = "mock",
  cwd?: string
): IAgentRunner {
  switch (mode) {
    case "shell":
      return new ShellAgentRunner(cwd);
    case "direct":
      return new DirectAgentRunner();
    case "mock":
    default:
      return new MockAgentRunner();
  }
}
