/**
 * Regras de domínio do DevOps Agent
 * Validações específicas para infrastructure, deployment, monitoring e incident-response
 */

import { Domain, Action } from "@software-factory/agents-core";

/**
 * Domínios permitidos pelo DevOps
 */
export const DEVOPS_ALLOWED_DOMAINS: Domain[] = [
  "infrastructure",
  "deployment",
  "monitoring",
  "incident-response",
];

/**
 * Ações explicitamente proibidas (travas HARD)
 */
export const DEVOPS_FORBIDDEN_ACTIONS: Action[] = [
  "write-code",
  "implement-api",
  "implement-ui",
  "implement-business-logic",
  "define-database-schema",
  "define-api-contracts",
  "design-visual",
  "define-colors",
  "define-typography",
  "create-wireframes",
  "user-research",
  "define-personas",
  "write-ux-copy",
  "create-mockups",
  "define-design-tokens",
  "write-adr",
  "define-coding-standards",
  "prioritize-backlog",
  "manage-stakeholders",
  "define-kpis",
  "plan-roadmap",
  "write-tests",
];

/**
 * Verifica se um domínio é permitido para este agente
 */
export function isDomainAllowed(domain: Domain): boolean {
  return DEVOPS_ALLOWED_DOMAINS.includes(domain);
}

/**
 * Verifica se uma ação é proibida (trava HARD)
 */
export function isActionForbidden(action: Action): boolean {
  return DEVOPS_FORBIDDEN_ACTIONS.includes(action);
}

/**
 * Retorna o agente de redirecionamento suave para um gatilho, se houver
 */
export const DEVOPS_SOFT_REDIRECTS: Record<string, string> = {
  "product-decisions": "product-manager",
  "ux-design": "ux-designer",
  "architecture-decisions": "tech-lead",
  "tech-stack-selection": "tech-lead",
  "code-standards": "tech-lead",
  "testing-strategy": "tech-lead",
  "security-requirements": "security",
  "threat-modeling": "security",
  "vulnerability-assessment": "security",
  "compliance-audit": "security",
  "database-design": "backend-developer",
  "api-design": "backend-developer",
};

export function getSoftRedirect(trigger: string): string | undefined {
  return DEVOPS_SOFT_REDIRECTS[trigger];
}
