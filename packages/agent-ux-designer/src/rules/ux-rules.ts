/**
 * Regras de domínio do UX Designer Agent
 * Validações específicas para ux-research, ui-design, design-system,
 * accessibility, usability-testing e design-tokens
 */

import { Domain, Action } from "@software-factory/agents-core";

/**
 * Domínios permitidos pelo UX Designer
 */
export const UX_ALLOWED_DOMAINS: Domain[] = [
  "ux-research",
  "ui-design",
  "design-system",
  "accessibility",
  "usability-testing",
  "design-tokens",
];

/**
 * Ações explicitamente proibidas (travas HARD)
 */
export const UX_FORBIDDEN_ACTIONS: Action[] = [
  "write-code",
  "implement-api",
  "implement-ui",
  "configure-infrastructure",
  "manage-infrastructure",
  "define-database-schema",
  "define-api-contracts",
  "implement-business-logic",
  "write-adr",
  "define-coding-standards",
  "configure-pipeline",
];

/**
 * Verifica se um domínio é permitido para este agente
 */
export function isDomainAllowed(domain: Domain): boolean {
  return UX_ALLOWED_DOMAINS.includes(domain);
}

/**
 * Verifica se uma ação é proibida (trava HARD)
 */
export function isActionForbidden(action: Action): boolean {
  return UX_FORBIDDEN_ACTIONS.includes(action);
}

/**
 * Retorna o agente de redirecionamento suave para um gatilho, se houver
 */
export const UX_SOFT_REDIRECTS: Record<string, string> = {
  "performance-frontend": "tech-lead",
  "technical-breakpoints": "tech-lead",
  "api-design": "tech-lead",
  "database-design": "tech-lead",
  "ci-cd-configuration": "tech-lead",
  "testing-strategy": "tech-lead",
  "security-headers": "tech-lead",
  "ux-design": "ux-designer",
  "ui-design": "ux-designer",
};

export function getSoftRedirect(trigger: string): string | undefined {
  return UX_SOFT_REDIRECTS[trigger];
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
 * Verifica se um domínio é de descoberta/design (não implementação)
 */
export function isDesignDomain(domain: Domain): boolean {
  return [
    "ux-research",
    "ui-design",
    "design-system",
    "accessibility",
    "usability-testing",
    "design-tokens",
  ].includes(domain);
}
