/**
 * Ferramentas especializadas do Frontend Developer Agent
 * Utilitários para geração de specs, validação de componentes e análise de implementação UI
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
 * Verifica se uma ação é suportada pelo Frontend Developer em um domínio
 */
export function isActionSupportedInDomain(
  action: Action,
  domain: Domain
): boolean {
  const supported: Record<string, Action[]> = {
    "frontend-development": [
      "architect",
      "specify",
      "design",
      "analyze",
      "audit",
      "read-code",
      "collaborate",
    ],
    "ui-implementation": [
      "architect",
      "specify",
      "design",
      "analyze",
      "review",
      "validate",
      "collaborate",
    ],
    "state-management": [
      "architect",
      "specify",
      "analyze",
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
    "architect:frontend-development": "component-spec",
    "architect:ui-implementation": "page-spec",
    "architect:state-management": "state-management-spec",
    "specify:frontend-development": "component-spec",
    "specify:ui-implementation": "layout-spec",
    "specify:state-management": "routing-spec",
    "design:frontend-development": "form-spec",
    "design:ui-implementation": "design-tokens-implementation",
    "review:ui-implementation:component-design": "component-design-review",
    "audit:frontend-development": "frontend-implementation-audit",
    "validate:frontend-development": "frontend-performance-spec",
    "validate:state-management": "form-spec",
    "collaborate:*": "collaboration-record",
  };
  const key = topic
    ? `${action}:${domain}:${topic}`
    : `${action}:${domain}`;
  return mapping[key] || null;
}

/**
 * Valida se um componente segue padrões de design system
 */
export function validateDesignSystemCompliance(
  componentName: string,
  usesDesignTokens: boolean,
  followsNaming: boolean,
  accessible: boolean
): ToolResult {
  const issues: string[] = [];
  if (!usesDesignTokens) issues.push(`${componentName}: não utiliza design tokens`);
  if (!followsNaming) issues.push(`${componentName}: não segue convenção de nomenclatura`);
  if (!accessible) issues.push(`${componentName}: não atende requisitos de acessibilidade`);
  return {
    success: issues.length === 0,
    data: { componentName, compliant: issues.length === 0, issues },
    error: issues.length > 0 ? issues.join("; ") : undefined,
  };
}
