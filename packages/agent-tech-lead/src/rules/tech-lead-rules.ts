/**
 * Regras de domínio do Tech Lead Agent
 * Validações específicas para system-architecture, tech-stack-selection,
 * code-standards, adr, performance-engineering, security-engineering,
 * testing-strategy, ci-cd, technical-debt
 */

import { Domain, Action } from "@software-factory/agents-core";

/**
 * Domínios permitidos pelo Tech Lead
 */
export const TECH_LEAD_ALLOWED_DOMAINS: Domain[] = [
  "system-architecture",
  "tech-stack-selection",
  "code-standards",
  "adr",
  "performance-engineering",
  "security-engineering",
  "testing-strategy",
  "ci-cd",
  "technical-debt",
];

/**
 * Ações explicitamente proibidas (travas HARD)
 */
export const TECH_LEAD_FORBIDDEN_ACTIONS: Action[] = [
  "design-visual",
  "define-colors",
  "define-typography",
  "create-wireframes",
  "user-research",
  "define-personas",
  "prioritize-backlog",
  "manage-stakeholders",
  "write-ux-copy",
  "create-mockups",
  "define-design-tokens",
  "write-implementation-code",
];

/**
 * Verifica se um domínio é permitido para este agente
 */
export function isDomainAllowed(domain: Domain): boolean {
  return TECH_LEAD_ALLOWED_DOMAINS.includes(domain);
}

/**
 * Verifica se uma ação é proibida (trava HARD)
 */
export function isActionForbidden(action: Action): boolean {
  return TECH_LEAD_FORBIDDEN_ACTIONS.includes(action);
}

/**
 * Retorna o agente de redirecionamento suave para um gatilho, se houver
 */
export const TECH_LEAD_SOFT_REDIRECTS: Record<string, string> = {
  "ux-research": "ux-designer",
  "ui-design": "ux-designer",
  "design-system-visual": "ux-designer",
  "accessibility-design": "ux-designer",
  "user-personas": "ux-designer",
  "wireframes": "ux-designer",
  "product-prioritization": "product-manager",
  "stakeholder-management": "product-manager",
  "requirements-gathering": "product-manager",
  "roadmap-planning": "product-manager",
};

export function getSoftRedirect(trigger: string): string | undefined {
  return TECH_LEAD_SOFT_REDIRECTS[trigger];
}
