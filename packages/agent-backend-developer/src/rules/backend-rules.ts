/**
 * Regras de domínio do Backend Developer Agent
 * Validações específicas para backend-development, api-development e database-design
 */

import { Domain, Action } from "@software-factory/agents-core";

/**
 * Domínios permitidos pelo Backend Developer
 */
export const BACKEND_ALLOWED_DOMAINS: Domain[] = [
  "backend-development",
  "api-development",
  "database-design",
];

/**
 * Ações explicitamente proibidas (travas HARD)
 */
export const BACKEND_FORBIDDEN_ACTIONS: Action[] = [
  "implement-ui",
  "configure-infrastructure",
  "manage-infrastructure",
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
  "configure-pipeline",
  "model-threats",
  "define-testing-strategy",
];

/**
 * Verifica se um domínio é permitido para este agente
 */
export function isDomainAllowed(domain: Domain): boolean {
  return BACKEND_ALLOWED_DOMAINS.includes(domain);
}

/**
 * Verifica se uma ação é proibida (trava HARD)
 */
export function isActionForbidden(action: Action): boolean {
  return BACKEND_FORBIDDEN_ACTIONS.includes(action);
}

/**
 * Retorna o agente de redirecionamento suave para um gatilho, se houver
 */
export const BACKEND_SOFT_REDIRECTS: Record<string, string> = {
  "architecture-decisions": "tech-lead",
  "tech-stack-selection": "tech-lead",
  "code-standards": "tech-lead",
  "ci-cd-configuration": "devops",
  "deployment-strategy": "devops",
  "monitoring-setup": "devops",
  "incident-response": "devops",
  "security-requirements": "security",
  "threat-modeling": "security",
  "vulnerability-assessment": "security",
  "compliance-audit": "security",
  "ux-design": "ux-designer",
  "user-research": "ux-designer",
  "product-prioritization": "product-manager",
  "requirements-gathering": "product-manager",
  "testing-strategy": "qa",
  "test-automation": "qa",
  "quality-gates": "qa",
  "frontend-implementation": "frontend-developer",
  "ui-design": "ux-designer",
};

export function getSoftRedirect(trigger: string): string | undefined {
  return BACKEND_SOFT_REDIRECTS[trigger];
}
