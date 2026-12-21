/**
 * Ferramentas especializadas do DevOps Agent
 * Utilitários para geração de specs, validação de pipelines e análise de infraestrutura
 */

import { Domain, Action } from "@software-factory/agents-core";

/**
 * Resultado de uma operação de ferramenta
 */
export interface ToolResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Valida se uma ação é suportada pelo DevOps em um domínio
 */
export function isActionSupportedInDomain(
  action: Action,
  domain: Domain
): boolean {
  const supported: Record<string, Action[]> = {
    infrastructure: [
      "architect",
      "specify",
      "analyze",
      "review",
      "audit",
      "read-code",
      "collaborate",
    ],
    deployment: [
      "specify",
      "configure-pipeline",
      "review",
      "validate",
      "collaborate",
    ],
    monitoring: [
      "specify",
      "analyze",
      "validate",
      "collaborate",
    ],
    "incident-response": [
      "specify",
      "audit",
      "collaborate",
    ],
  };
  return (supported[domain] || []).includes(action);
}

/**
 * Mapeia ação + domínio para o template de deliverable correspondente
 */
export function deliverableTemplateFor(
  action: Action,
  domain: Domain,
  topic?: string
): string | null {
  const mapping: Record<string, string> = {
    "architect:infrastructure": "infrastructure-overview",
    "specify:infrastructure": "terraform-module",
    "specify:deployment": "ci-cd-pipeline",
    "specify:monitoring": "monitoring-stack",
    "specify:incident-response": "runbook",
    "configure-pipeline:deployment": "ci-cd-pipeline",
    "analyze:infrastructure": "cost-optimization-report",
    "analyze:monitoring": "monitoring-gaps-analysis",
    "review:deployment": "deployment-checklist",
    "review:infrastructure": "infrastructure-review",
    "validate:deployment": "deployment-readiness-validation",
    "validate:monitoring": "alerting-rules",
    "audit:infrastructure": "infrastructure-audit",
    "audit:incident-response": "incident-postmortem",
    "collaborate:*": "collaboration-record",
  };
  const key = topic
    ? `${action}:${domain}:${topic}`
    : `${action}:${domain}`;
  return mapping[key] || mapping[`${action}:${domain}`] || null;
}

/**
 * Extrai o nome do template a partir do tipo de deliverable
 */
export function templateFileName(template: string): string {
  return `${template}.md`;
}

/**
 * Verifica se um domínio é de infraestrutura/platform engineering
 */
export function isPlatformDomain(domain: Domain): boolean {
  return [
    "infrastructure",
    "deployment",
    "monitoring",
    "incident-response",
  ].includes(domain);
}
