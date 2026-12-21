/**
 * Regras de domínio do QA Agent
 * Validações específicas para test-planning, test-automation, quality-gates
 */

import { Domain, Action } from "@software-factory/agents-core";

/**
 * Domínios permitidos pelo QA
 */
export const QA_ALLOWED_DOMAINS: Domain[] = [
  "test-planning",
  "test-automation",
  "quality-gates",
];

/**
 * Ações explicitamente proibidas (travas HARD)
 */
export const QA_FORBIDDEN_ACTIONS: Action[] = [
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
  "prioritize-backlog",
  "manage-stakeholders",
  "define-kpis",
  "plan-roadmap",
  "define-stack",
  "model-threats",
];

/**
 * Verifica se um domínio é permitido para este agente
 */
export function isDomainAllowed(domain: Domain): boolean {
  return QA_ALLOWED_DOMAINS.includes(domain);
}

/**
 * Verifica se uma ação é proibida (trava HARD)
 */
export function isActionForbidden(action: Action): boolean {
  return QA_FORBIDDEN_ACTIONS.includes(action);
}

/**
 * Retorna o agente de redirecionamento suave para um gatilho, se houver
 */
export const QA_SOFT_REDIRECTS: Record<string, string> = {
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
  "database-design": "backend-developer",
  "api-design": "backend-developer",
  "backend-implementation": "backend-developer",
  "frontend-implementation": "frontend-developer",
};

export function getSoftRedirect(trigger: string): string | undefined {
  return QA_SOFT_REDIRECTS[trigger];
}
