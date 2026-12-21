/**
 * Ferramentas especializadas do QA Agent
 * Utilitários para pirâmide de testes, quality gates, análise de flakiness e defeitos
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
 * Calcula taxa de escape de defeitos (defect escape rate)
 * Escape Rate = (Defeitos que chegaram à produção / Total de defeitos) * 100
 */
export function calculateDefectEscapeRate({
  totalDefects,
  escapedDefects,
}: {
  totalDefects: number;
  escapedDefects: number;
}): number {
  if (totalDefects === 0) {
    return 0;
  }
  return Math.round((escapedDefects / totalDefects) * 100 * 100) / 100;
}

/**
 * Calcula taxa de flakiness
 * Flakiness Rate = (Testes flaky / Total de testes) * 100
 */
export function calculateFlakinessRate({
  totalTests,
  flakyTests,
}: {
  totalTests: number;
  flakyTests: number;
}): number {
  if (totalTests === 0) {
    return 0;
  }
  return Math.round((flakyTests / totalTests) * 100 * 100) / 100;
}

/**
 * Valida se uma ação é suportada pelo QA em um domínio
 */
export function isActionSupportedInDomain(
  action: Action,
  domain: Domain
): boolean {
  const supported: Record<string, Action[]> = {
    "test-planning": [
      "architect",
      "specify",
      "design",
      "analyze",
      "review",
      "validate",
      "collaborate",
    ],
    "test-automation": [
      "specify",
      "design",
      "analyze",
      "review",
      "audit",
      "collaborate",
    ],
    "quality-gates": [
      "specify",
      "analyze",
      "validate",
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
    "architect:test-planning": "test-strategy",
    "specify:test-planning": "test-plan",
    "design:test-planning": "test-cases",
    "specify:test-automation": "test-automation-plan",
    "specify:quality-gates": "quality-gates-config",
    "analyze:test-automation": "test-coverage-report",
    "analyze:quality-gates": "defect-analysis",
    "analyze:test-planning": "flakiness-report",
    "review:test-planning": "test-plan-review",
    "review:test-automation": "test-implementation-audit",
    "validate:quality-gates": "quality-gates-validation",
    "audit:test-automation": "test-code-audit",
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
 * Verifica se um domínio é de qualidade/testes
 */
export function isQualityDomain(domain: Domain): boolean {
  return ["test-planning", "test-automation", "quality-gates"].includes(domain);
}
