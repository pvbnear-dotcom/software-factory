/**
 * Ferramentas especializadas do Product Manager Agent
 * Utilitários para priorização RICE, story mapping, definição de KPIs/OKRs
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
 * Calcula o score RICE para um item de backlog
 * RICE = (Reach * Impact * Confidence) / Effort
 */
export function calculateRICEScore({
  reach,
  impact,
  confidence,
  effort,
}: {
  reach: number;
  impact: number;
  confidence: number; // percentual 0-100
  effort: number;
}): number {
  if (effort <= 0) {
    return 0;
  }
  const confidenceDecimal = confidence / 100;
  const score = (reach * impact * confidenceDecimal) / effort;
  return Math.round(score * 100) / 100;
}

/**
 * Prioriza itens de backlog por score RICE decrescente,
 * respeitando a capacidade disponível
 */
export function prioritizeBacklogByRICE<T extends { effort: number }>(
  items: Array<T & { reach: number; impact: number; confidence: number }>,
  capacity: number
): Array<
  T & {
    reach: number;
    impact: number;
    confidence: number;
    effort: number;
    riceScore: number;
    selected: boolean;
    cumulativeEffort: number;
  }
> {
  const scored = items.map((item) => ({
    ...item,
    riceScore: calculateRICEScore(item),
  }));

  const sorted = [...scored].sort((a, b) => b.riceScore - a.riceScore);

  let cumulativeEffort = 0;
  return sorted.map((item) => {
    const canFit = cumulativeEffort + item.effort <= capacity;
    if (canFit) {
      cumulativeEffort += item.effort;
    }
    return { ...item, selected: canFit, cumulativeEffort };
  });
}

/**
 * Valida se uma ação é suportada pelo Product Manager em um domínio
 */
export function isActionSupportedInDomain(
  action: Action,
  domain: Domain
): boolean {
  const supported: Record<string, Action[]> = {
    "product-strategy": [
      "specify",
      "analyze",
      "review",
      "validate",
      "collaborate",
    ],
    "requirements-engineering": [
      "specify",
      "design",
      "review",
      "validate",
      "collaborate",
    ],
    "backlog-management": [
      "specify",
      "prioritize",
      "review",
      "validate",
      "collaborate",
    ],
    "stakeholder-management": [
      "specify",
      "review",
      "validate",
      "collaborate",
    ],
    "metrics-kpis": [
      "specify",
      "define-kpis",
      "review",
      "validate",
      "collaborate",
    ],
    "roadmap-planning": [
      "specify",
      "plan-roadmap",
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
    "specify:product-strategy": "product-strategy",
    "specify:requirements-engineering": "prd",
    "design:requirements-engineering": "user-stories",
    "prioritize:backlog-management": "backlog",
    "plan-roadmap:roadmap-planning": "roadmap",
    "define-kpis:metrics-kpis": "kpi-dashboard",
    "specify:stakeholder-management": "stakeholder-map",
    "specify:stakeholder-management:release": "release-notes",
    "review:*": "product-review",
    "validate:*": "product-validation",
    "analyze:*": "product-analysis",
    "collaborate:*": "collaboration-record",
  };
  const key = topic
    ? `${action}:${domain}:${topic}`
    : `${action}:${domain}`;
  return mapping[key] || mapping[`${action}:${domain}`] || mapping[`${action}:*`] || null;
}

/**
 * Extrai o nome do template a partir do tipo de deliverable
 */
export function templateFileName(template: string): string {
  return `${template}.md`;
}

/**
 * Verifica se um domínio é de produto/business
 */
export function isProductDomain(domain: Domain): boolean {
  return [
    "product-strategy",
    "requirements-engineering",
    "backlog-management",
    "stakeholder-management",
    "metrics-kpis",
    "roadmap-planning",
  ].includes(domain);
}
