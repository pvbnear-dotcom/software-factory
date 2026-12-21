/**
 * Regras de domínio do Product Manager Agent
 * Validações específicas para product-strategy, requirements-engineering,
 * backlog-management, stakeholder-management, metrics-kpis, roadmap-planning
 */

import { Domain, Action } from "@software-factory/agents-core";

/**
 * Domínios permitidos pelo Product Manager
 */
export const PRODUCT_MANAGER_ALLOWED_DOMAINS: Domain[] = [
  "product-strategy",
  "requirements-engineering",
  "backlog-management",
  "stakeholder-management",
  "metrics-kpis",
  "roadmap-planning",
];

/**
 * Ações explicitamente proibidas (travas HARD)
 */
export const PRODUCT_MANAGER_FORBIDDEN_ACTIONS: Action[] = [
  "write-code",
  "implement-api",
  "implement-ui",
  "configure-infrastructure",
  "define-database-schema",
  "define-api-contracts",
  "implement-business-logic",
  "manage-infrastructure",
  "write-adr",
  "define-coding-standards",
  "configure-pipeline",
  "design-visual",
  "define-colors",
  "define-typography",
  "create-wireframes",
  "user-research",
  "define-personas",
  "write-ux-copy",
  "create-mockups",
  "define-design-tokens",
  "write-tests",
  "refactor",
  "architect",
  "define-stack",
  "model-threats",
];

/**
 * Verifica se um domínio é permitido para este agente
 */
export function isDomainAllowed(domain: Domain): boolean {
  return PRODUCT_MANAGER_ALLOWED_DOMAINS.includes(domain);
}

/**
 * Verifica se uma ação é proibida (trava HARD)
 */
export function isActionForbidden(action: Action): boolean {
  return PRODUCT_MANAGER_FORBIDDEN_ACTIONS.includes(action);
}

/**
 * Retorna o agente de redirecionamento suave para um gatilho, se houver
 */
export const PRODUCT_MANAGER_SOFT_REDIRECTS: Record<string, string> = {
  "technical-feasibility": "tech-lead",
  "ux-design": "ux-designer",
  "effort-estimation": "tech-lead",
  "infrastructure-costs": "devops",
  "security-requirements": "security",
  "api-design": "tech-lead",
  "database-design": "tech-lead",
  "testing-strategy": "tech-lead",
  "ci-cd-configuration": "devops",
  "deployment-strategy": "devops",
  "monitoring-setup": "devops",
  "incident-response": "devops",
  "vulnerability-assessment": "security",
  "threat-modeling": "security",
  "compliance-audit": "security",
};

export function getSoftRedirect(trigger: string): string | undefined {
  return PRODUCT_MANAGER_SOFT_REDIRECTS[trigger];
}
