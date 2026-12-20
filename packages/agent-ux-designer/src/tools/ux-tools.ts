/**
 * Ferramentas especializadas do UX Designer Agent
 * Utilitários para geração de specs de design, validação de acessibilidade
 * e mapeamento de design tokens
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
 * Valida se uma ação é suportada pelo UX Designer em um domínio
 */
export function isActionSupportedInDomain(
  action: Action,
  domain: Domain
): boolean {
  const supported: Record<string, Action[]> = {
    "ux-research": [
      "research",
      "analyze",
      "audit",
      "collaborate",
    ],
    "ui-design": [
      "design",
      "wireframe",
      "prototype",
      "specify",
      "audit",
      "collaborate",
    ],
    "design-system": [
      "specify",
      "create-design-tokens",
      "define-component-spec",
      "audit",
      "collaborate",
    ],
    "accessibility": [
      "audit",
      "validate",
      "specify",
      "collaborate",
    ],
    "usability-testing": [
      "analyze",
      "audit",
      "specify",
      "collaborate",
    ],
    "design-tokens": [
      "create-design-tokens",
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
    "research:ux-research": "ux-research-report",
    "analyze:ux-research": "ux-research-report",
    "design:ui-design": "design-spec",
    "wireframe:ui-design": "wireframes",
    "prototype:ui-design": "prototype-spec",
    "create-design-tokens:design-tokens": "design-tokens-doc",
    "define-component-spec:design-system": "component-spec",
    "specify:design-system": "design-system-spec",
    "specify:user-flow": "user-flow",
    "specify:journey-map": "journey-map",
    "specify:heuristic-evaluation": "heuristic-evaluation",
    "audit:accessibility": "accessibility-audit",
    "audit:usability-testing": "heuristic-evaluation",
    "validate:accessibility": "validation-report",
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
 * Verifica se um domínio é de descoberta (discovery phase)
 */
export function isDiscoveryDomain(domain: Domain): boolean {
  return ["ux-research", "ui-design"].includes(domain);
}

/**
 * Calcula o score de acessibilidade com base nos critérios WCAG
 */
export function calculateAccessibilityScore(
  criteria: Array<{ criterion: string; passed: boolean }>
): number {
  if (criteria.length === 0) return 0;
  const passed = criteria.filter((c) => c.passed).length;
  return Math.round((passed / criteria.length) * 100);
}
