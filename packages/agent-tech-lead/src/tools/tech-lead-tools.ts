/**
 * Ferramentas especializadas do Tech Lead Agent
 * Utilitários para geração de ADRs, tech specs, pipelines CI/CD,
 * threat models, coding standards e registros de dívida técnica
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
 * Valida se uma ação é suportada pelo Tech Lead em um domínio
 */
export function isActionSupportedInDomain(
  action: Action,
  domain: Domain
): boolean {
  const supported: Record<string, Action[]> = {
    "system-architecture": [
      "architect",
      "analyze",
      "review",
      "audit",
      "collaborate",
    ],
    "tech-stack-selection": [
      "define-stack",
      "analyze",
      "review",
      "collaborate",
    ],
    "code-standards": [
      "define-coding-standards",
      "review",
      "audit",
      "collaborate",
    ],
    "adr": [
      "write-adr",
      "review",
      "audit",
      "collaborate",
    ],
    "performance-engineering": [
      "analyze",
      "validate",
      "audit",
      "collaborate",
    ],
    "security-engineering": [
      "model-threats",
      "validate",
      "audit",
      "collaborate",
    ],
    "testing-strategy": [
      "define-testing-strategy",
      "review",
      "audit",
      "collaborate",
    ],
    "ci-cd": [
      "configure-pipeline",
      "review",
      "audit",
      "collaborate",
    ],
    "technical-debt": [
      "analyze",
      "audit",
      "review",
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
    "architect:system-architecture": "architecture-overview",
    "write-adr:adr": "adr",
    "specify:system-architecture": "tech-spec",
    "define-coding-standards:code-standards": "coding-standards",
    "define-testing-strategy:testing-strategy": "testing-strategy",
    "configure-pipeline:ci-cd": "ci-cd-pipeline",
    "model-threats:security-engineering": "security-threat-model",
    "analyze:technical-debt": "tech-debt-register",
    "review-rfc:design-system": "rfc-template",
    "review:*": "technical-review",
    "validate:*": "technical-validation",
    "audit:*": "technical-audit",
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
 * Verifica se um domínio é de engenharia/arquitetura
 */
export function isEngineeringDomain(domain: Domain): boolean {
  return [
    "system-architecture",
    "tech-stack-selection",
    "code-standards",
    "adr",
    "performance-engineering",
    "security-engineering",
    "testing-strategy",
    "ci-cd",
    "technical-debt",
  ].includes(domain);
}
