# KPI Dashboard & OKRs: {{projectId}}

**Data:** {{timestamp}}
**Autor:** Product Manager Agent
**Autoridade:** PM define e aprova OKRs/KPIs

---

## North Star Metric

| Métrica | Definição | Valor Atual | Target | Frequência |
|---------|-----------|-------------|--------|------------|
| {{northStarMetric.name}} | {{northStarMetric.definition}} | {{northStarMetric.currentValue}} | {{northStarMetric.targetValue}} | Contínua |

**Por que esta é a North Star:** [Explicação da correlação com valor de negócio de longo prazo]

---

## OKRs (Objectives & Key Results)

{{#each objectives}}
## Objetivo: {{objective}}

*{{description}}*

### Key Results

| Key Result | Métrica | Atual | Target | Unidade | Frequência | Owner | Status |
|------------|---------|-------|--------|---------|------------|-------|--------|
{{#each keyResults}}
| {{keyResult}} | {{metric}} | {{currentValue}} | {{targetValue}} | {{unit}} | {{frequency}} | {{owner}} | 🟡 Tracking |
{{/each}}

---
{{/each}}

---

## Indicadores Antecedentes (Leading Indicators)

*Predizem performance futura - ação imediata possível*

| Indicador | Correlação com North Star | Medição | Frequência | Target | Atual | Status |
|-----------|---------------------------|---------|------------|--------|-------|--------|
{{#each leadingIndicators}}
| {{indicator}} | {{correlation}} | {{measurement}} | [Definir] | [Definir] | [Coletar] | 🟡 |
{{/each}}

---

## Indicadores Consequentes (Lagging Indicators)

*Confirmam resultados passados - validação de decisões*

| Indicador | Medição | Frequência | Último Valor | Tendência |
|-----------|---------|------------|--------------|-----------|
{{#each laggingIndicators}}
| {{indicator}} | {{measurement}} | [Definir] | [Coletar] | [Analisar] |
{{/each}}

---

## Métricas por Categoria

### Aquisição
| Métrica | Definição | Target | Atual | Fonte |
|---------|-----------|--------|-------|-------|
| CAC (Customer Acquisition Cost) | Custo total marketing+vendas / novos clientes | | | |
| Activation Rate | % usuários que completam onboarding | | | |
| Time to Value | Tempo até primeiro valor percebido | | | |

### Ativação & Engajamento
| Métrica | Definição | Target | Atual | Fonte |
|---------|-----------|--------|-------|-------|
| DAU/MAU Ratio | Daily/Monthly Active Users | | | |
| Feature Adoption Rate | % usuários usando feature X | | | |
| Session Duration | Tempo médio por sessão | | | |
| Core Action Completion | % usuários completando ação principal | | | |

### Retenção
| Métrica | Definição | Target | Atual | Fonte |
|---------|-----------|--------|-------|-------|
| Day 1/7/30 Retention | % usuários retornando | | | |
| Net Revenue Retention | Revenue retido + expansion / revenue inicial | | | |
| Churn Rate | % clientes cancelando | | | |
| Reactivation Rate | % churned users voltando | | | |

### Monetização
| Métrica | Definição | Target | Atual | Fonte |
|---------|-----------|--------|-------|-------|
| ARPU/ARPPU | Average Revenue Per User/Paying User | | | |
| LTV | Lifetime Value | | | |
| Conversion Rate | Free → Paid | | | |
| Expansion Revenue | Upsell + Cross-sell | | | |

### Qualidade & Saúde do Produto
| Métrica | Definição | Target | Atual | Fonte |
|---------|-----------|--------|-------|-------|
| NPS/CSAT | Net Promoter Score / Customer Satisfaction | | | |
| Support Ticket Volume | Tickets por 1k usuários | | | |
| Bug Escape Rate | Bugs em produção / total bugs | | | |
| Performance (p95 latency) | Latência 95º percentil | | | |
| Uptime | Disponibilidade do serviço | | | |

---

## Configuração do Dashboard

**Ferramentas:** {{#each dashboardConfig.tools}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
**Frequência de Atualização:** {{dashboardConfig.refreshFrequency}}
**Audiências:** {{#each dashboardConfig.audiences}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

### Views por Audiência

| Audiência | Métricas-Chave | Frequência de Review | Formato |
|-----------|----------------|----------------------|---------|
| Product Team | Leading indicators, feature adoption, bugs | Semanal | Dashboard tempo real |
| Leadership | OKRs, North Star, revenue, retention | Quinzenal | Relatório executivo |
| Board | OKRs high-level, financial metrics, strategic risks | Mensal/Trimestral | Board deck |

---

## Processo de Governança

| Atividade | Frequência | Responsável | Participantes | Output |
|-----------|------------|-------------|---------------|--------|
| Data Review | Semanal | PM | PM, Analytics, Eng Lead | Insights + action items |
| OKR Check-in | Quinzenal | PM | PM, Tech Lead, Stakeholders | Progress update, blockers |
| OKR Grading | Trimestral | PM + Leadership | Todos stakeholders | Score 0.0-1.0, learnings |
| KPI Audit | Mensal | PM + Analytics | PM, Data Engineer | Data quality, gaps |

---

## Health Check dos KPIs

{{#each kpis}}
- **Total Objectives:** {{totalObjectives}}
- **Total Key Results:** {{totalKeyResults}}
- **North Star Definida:** {{#if northStarDefined}}✅ Sim{{else}}❌ Não{{/if}}
- **Key Results por Frequência:**
  - Diária: {{byFrequency.daily}}
  - Semanal: {{byFrequency.weekly}}
  - Mensal: {{byFrequency.monthly}}
  - Trimestral: {{byFrequency.quarterly}}
{{/each}}

---

## Próximos Passos

1. [ ] Implementar instrumentação para métricas faltantes
2. [ ] Configurar dashboards nas ferramentas definidas
3. [ ] Definir baselines para todas as métricas
4. [ ] Estabelecer alertas para degradação de leading indicators
4. [ ] Agendar OKR check-ins recorrentes
5. [ ] Documentar definições de métricas (data dictionary)

---

*KPI Dashboard gerado automaticamente pelo Product Manager Agent da Software Factory*
*Autoridade: PM define e aprova OKRs/KPIs - Revisado trimestralmente*