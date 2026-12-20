/**
 * Regras de domínio do Frontend Developer Agent
 * Validações específicas para frontend-development, ui-implementation e state-management
 */

import { Domain, Action } from "@software-factory/agents-core";

/**
 * Domínios permitidos pelo Frontend Developer
 */
export const FRONTEND_ALLOWED_DOMAINS: Domain[] = [
  "frontend-development",
  "ui-implementation",
  "state-management",
];

/**
 * Ações explicitamente proibidas (travas HARD)
 */
export const FRONTEND_FORBIDDEN_ACTIONS: Action[] = [
  "implement-api",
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
  "configure-pipeline",
  "model-threats",
  "define-testing-strategy",
];

/**
 * Verifica se um domínio é permitido para este agente
 */
export function isDomainAllowed(domain: Domain): boolean {
  return FRONTEND_ALLOWED_DOMAINS.includes(domain);
}

/**
 * Verifica se uma ação é proibida (trava HARD)
 */
export function isActionForbidden(action: Action): boolean {
  return FRONTEND_FORBIDDEN_ACTIONS.includes(action);
}

/**
 * Retorna o agente de redirecionamento suave para um gatilho, se houver
 */
export const FRONTEND_SOFT_REDIRECTS: Record<string, string> = {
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
  "api-design": "backend-developer",
  "backend-implementation": "backend-developer",
  "database-design": "backend-developer",
  "ui-design": "ux-designer",
};
