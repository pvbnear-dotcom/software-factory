/**
 * Ferramentas especializadas do Backend Developer Agent
 * Utilitários para geração de specs, validação de contratos e análise de schemas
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
 * Valida se uma ação é suportada pelo Backend Developer em um domínio
 */
export function isActionSupportedInDomain(
  action: Action,
  domain: Domain
): boolean {
  const supported: Record<string, Action[]> = {
    "backend-development": [
      "architect",
      "specify",
      "design",
      "analyze",
      "audit",
      "read-code",
      "collaborate",
    ],
    "api-development": [
      "architect",
      "specify",
      "design",
      "analyze",
      "review",
      "validate",
      "collaborate",
    ],
    "database-design": [
      "architect",
      "specify",
      "analyze",
      "review",
      "validate",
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
    "architect:backend-development": "service-layer-spec",
    "architect:api-development": "api-specification",
    "architect:database-design": "database-schema",
    "specify:backend-development": "service-layer-spec",
    "specify:api-development": "api-contract",
    "specify:database-design": "migration-plan",
    "design:backend-development": "repository-layer-spec",
    "design:api-development": "dto-spec",
    "review:api-development:api-contract": "api-contract-review",
    "review:database-design:database-schema": "database-schema-review",
    "audit:backend-development": "backend-implementation-audit",
    "validate:database-design": "database-schema-review",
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
 * Verifica se um domínio é de desenvolvedor (implementation)
 */
export function isDeveloperDomain(domain: Domain): boolean {
  return [
    "backend-development",
    "frontend-development",
    "api-development",
    "database-design",
  ].includes(domain);
}
