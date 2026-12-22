/**
 * @software-factory/agent-orchestrator - Orquestrador de agentes da Software Factory
 *
 * Orquestra a execução automática de agentes especializados seguindo o fluxo
 * padrão de entrega (Product Manager → UX → Tech Lead → Paralelo → Validação → Entrega),
 * respeitando travas de competência e persistindo contexto e auditoria.
 */

export { Orchestrator, runOrchestration } from "./orchestrator";
export type {
  OrchestratorConfig,
  OrchestrationRequest,
  OrchestrationSummary,
  OrchestrationProject,
  StepExecutionResult,
  FlowStep,
  FlowStepDefinition,
} from "./types";
export { DefaultFlow } from "./flows/default-flow";
export { BaseFlow } from "./flows/base-flow";
export { IAgentRunner, createAgentRunner, ShellAgentRunner, DirectAgentRunner, MockAgentRunner } from "./agent-runner";
export { ProjectStore, resultToAuditEntry } from "./context-store";
export { FileAuditLogger } from "./audit-logger";
export { RuleBasedIntentParser, LLMIntentParser, createOrchestrationRequest } from "./intent-parser";
export type { IntentAnalysis, LLMIntentAnalysis } from "./intent-parser";
export { ILLMClient, LLMClientOptions, LLMMessage, AnthropicLLMClient, OpenAILLMClient, createLLMClient } from "./llm-client";
