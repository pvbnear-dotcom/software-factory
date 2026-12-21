/**
 * Ferramentas especializadas do Security Agent
 * Utilitários para geração de specs, validação de scans e análise de vulnerabilidades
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
 * Valida se uma ação é suportada pelo Security em um domínio
 */
export function isActionSupportedInDomain(
  action: Action,
  domain: Domain
): boolean {
  const supported: Record<string, Action[]> = {
    "threat-modeling": [
      "architect",
      "analyze",
      "collaborate",
    ],
    "vulnerability-assessment": [
      "analyze",
      "specify",
      "collaborate",
    ],
    compliance: [
      "analyze",
      "validate",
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
    "architect:threat-modeling": "threat-model",
    "analyze:threat-modeling": "threat-model",
    "analyze:vulnerability-assessment": "vulnerability-assessment-report",
    "analyze:compliance": "compliance-report",
    "validate:compliance": "compliance-report",
    "specify:vulnerability-assessment": "security-test-plan",
    "specify:compliance": "secrets-management-plan",
    "audit:*": "security-audit-report",
    "collaborate:*": "collaboration-record",
  };
  const key = topic
    ? `${action}:${domain}:${topic}`
    : `${action}:${domain}`;
  return mapping[key] || mapping[`${action}:${domain}`] || mapping[`${action}:*`] || null;
}

/**
 * Extrai o nome do template a partir do tipo de deliverable
 */
export function templateFileName(template: string): string {
  return `${template}.md`;
}

/**
 * Verifica se um domínio é de segurança
 */
export function isSecurityDomain(domain: Domain): boolean {
  return [
    "threat-modeling",
    "vulnerability-assessment",
    "compliance",
  ].includes(domain);
}
