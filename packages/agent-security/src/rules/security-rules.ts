/**
 * Regras de domínio do Security Agent
 * Validações específicas para threat-modeling, vulnerability-assessment e compliance
 */

import { Domain, Action } from "@software-factory/agents-core";

/**
 * Domínios permitidos pelo Security
 */
export const SECURITY_ALLOWED_DOMAINS: Domain[] = [
  "threat-modeling",
  "vulnerability-assessment",
  "compliance",
];

/**
 * Ações explicitamente proibidas (travas HARD)
 */
export const SECURITY_FORBIDDEN_ACTIONS: Action[] = [
  "write-code",
  "implement-api",
  "implement-ui",
  "implement-business-logic",
  "configure-infrastructure",
  "manage-infrastructure",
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
  "prioritize-backlog",
  "manage-stakeholders",
  "define-kpis",
  "plan-roadmap",
  "write-adr",
  "define-coding-standards",
  "define-stack",
  "define-testing-strategy",
  "configure-pipeline",
  "write-tests",
];

/**
 * Verifica se um domínio é permitido para este agente
 */
export function isDomainAllowed(domain: Domain): boolean {
  return SECURITY_ALLOWED_DOMAINS.includes(domain);
}

/**
 * Verifica se uma ação é proibida (trava HARD)
 */
export function isActionForbidden(action: Action): boolean {
  return SECURITY_FORBIDDEN_ACTIONS.includes(action);
}

/**
 * Retorna o agente de redirecionamento suave para um gatilho, se houver
 */
export const SECURITY_SOFT_REDIRECTS: Record<string, string> = {
  "architecture-decisions": "tech-lead",
  "tech-stack-selection": "tech-lead",
  "code-standards": "tech-lead",
  "testing-strategy": "tech-lead",
  "ci-cd-configuration": "devops",
  "deployment-strategy": "devops",
  "infrastructure-provisioning": "devops",
  "product-decisions": "product-manager",
  "backlog-prioritization": "product-manager",
  "ux-design": "ux-designer",
  "user-research": "ux-designer",
  "test-planning": "qa",
  "test-automation": "qa",
  "quality-gates": "qa",
  "backend-implementation": "backend-developer",
  "frontend-implementation": "frontend-developer",
};

export function getSoftRedirect(trigger: string): string | undefined {
  return SECURITY_SOFT_REDIRECTS[trigger];
}
