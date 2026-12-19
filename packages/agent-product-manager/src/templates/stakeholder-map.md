# Stakeholder Map & Communication Plan: {{projectId}}

**Data:** {{timestamp}}
**Autor:** Product Manager Agent
**Domínio:** Stakeholder Management

---

## Matriz de Influência vs Interesse

{{#each map.byInfluenceInterest}}
| Quadrante | Count | Ação |
|-----------|-------|------|
| **High Influence / High Interest** (Key Players) | {{"high-high"}} | **Manage Closely** - Engajar ativamente, decisões conjuntas |
| High Influence / Medium Interest | {{"high-medium"}} | **Keep Satisfied** - Consultar decisões-chave, informar regularmente |
| High Influence / Low Interest | {{"high-low"}} | **Monitor** - Informar marcos principais, evitar ruído |
| Medium Influence / High Interest | {{"medium-high"}} | **Keep Informed** - Updates regulares, buscar input |
| Medium Influence / Medium Interest | {{"medium-medium"}} | **Consult** - Input em áreas de expertise |
| Medium Influence / Low Interest | {{"medium-low"}} | **Monitor** - Informar mudanças relevantes |
| Low Influence / High Interest | {{"low-high"}} | **Inform** - Newsletter, demos, canais abertos |
| Low Influence / Medium Interest | {{"low-medium"}} | **Inform** - Updates periódicos |
| Low Influence / Low Interest | {{"low-low"}} | **Monitor** - Apenas se impacto direto |
{{/each}}

**Total Stakeholders:** {{map.totalStakeholders}}

---

## Stakeholders Detalhados

{{#each stakeholders}}
### {{name}} ({{role}})
**Departamento:** {{department}}
**Influência:** {{influence}} | **Interesse:** {{interest}}
**Quadrado:** {{influence}}-{{interest}} → **{{#if (eq influence "high")}}{{#if (eq interest "high")}}Manage Closely{{else}}{{#if (eq interest "medium")}}Keep Satisfied{{else}}Monitor{{/if}}{{/if}}{{else}}{{#if (eq influence "medium")}}{{#if (eq interest "high")}}Keep Informed{{else}}{{#if (eq interest "medium")}}Consult{{else}}Monitor{{/if}}{{/if}}{{else}}{{#if (eq interest "high")}}Inform{{else}}{{#if (eq interest "medium")}}Inform{{else}}Monitor{{/if}}{{/if}}{{/if}}**

**Expectativas:**
{{#each expectations}}
- {{this}}
{{/each}}

**Necessidades de Comunicação:** {{communicationNeeds}}
**Canal Preferido:** {{preferredChannel}}
**Cadência:** {{cadence}}
**Autoridade de Decisão:** {{decisionAuthority}}

---
{{/each}}

---

## Matriz RACI

| Atividade | Responsible (R) | Accountable (A) | Consulted (C) | Informed (I) |
|-----------|-----------------|-----------------|---------------|--------------|
{{#each raciMatrix}}
| {{activity}} | {{#each responsible}}{{this}}{{#unless @last}}, {{/unless}}{{/each}} | {{accountable}} | {{#each consulted}}{{this}}{{#unless @last}}, {{/unless}}{{/each}} | {{#each informed}}{{this}}{{#unless @last}}, {{/unless}}{{/each}} |
{{/each}}

---

## Plano de Comunicação

| Audiência | Mensagem-Chave | Canal | Frequência | Owner | Métrica de Sucesso |
|-----------|----------------|-------|------------|-------|-------------------|
{{#each communicationPlan}}
| {{audience}} | {{message}} | {{channel}} | {{frequency}} | {{owner}} | [Definir: open rate, feedback score, attendance] |
{{/each}}

---

## Cadência de Reuniões

| Reunião | Frequência | Participantes | Duração | Owner | Pauta Padrão |
|---------|------------|---------------|---------|-------|--------------|
| Sprint Review | Sprint | Product Team + Stakeholders Key Players | 60min | PM | Demo, métricas, feedback |
| Stakeholder Sync | Quinzenal | Key Players (High/High) | 30min | PM | Status, decisões, blockers |
| Leadership Review | Mensal | Leadership + PM + Tech Lead | 60min | PM | OKRs, roadmap, riscos, budget |
| All-Hands / Demo | Trimestral | Toda empresa | 45min | PM | Vision, progresso, celebrações |
| Executive Summary | Trimestral | C-Level + Board | 30min | PM | KPIs, strategic initiatives |

---

## Escalation Path

| Nível | Trigger | Responsável | SLA | Comunicação |
|-------|---------|-------------|-----|-------------|
| 1 - Team | Blocker técnico, scope creep | PM + Tech Lead | 24h | Slack + Sync |
| 2 - Leadership | Trade-off estratégico, budget | PM + Director/VP | 48h | Email + Meeting |
| 3 - Executive | Mudança de direção, risco crítico | PM + CPO/CTO | 1 semana | Formal + Board |

---

## Gestão de Conflitos

| Cenário | Abordagem | Decisor Final |
|---------|-----------|---------------|
| Priorização conflitante | RICE scoring + Business case | PM (com input Tech Lead) |
| Scope vs Timeline | Negociação baseada em value/effort | PM + Tech Lead + Stakeholder |
| Technical vs UX | Validação com usuários + feasibility | PM media, Tech Lead/UX decidem |
| Recursos limitados | Portfolio prioritization | Leadership |

---

## Stakeholder Onboarding (Novos)

1. **Kickoff 1:1** - Context, vision, expectations (30min)
2. **Access Setup** - Dashboards, docs, Slack channels
3. **RACI Review** - Clarificar papel no projeto
4. **Cadence Agreement** - Alinhar frequência/formato comunicação
5. **First Sync** - Participar da próxima reunião recorrente

---

## Auditor Periódico (Trimestral)

- [ ] Matriz influência/interesse ainda válida?
- [ ] Novos stakeholders identificados?
- [ ] RACI atualizado para novas atividades?
- [ ] Plano de comunicação efetivo? (medir engagement)
- [ ] Escalation path testado?
- [ ] Feedback de stakeholders coletado (NPS interno)?

---

*Stakeholder Map gerado automaticamente pelo Product Manager Agent da Software Factory*
*Baseado em Mendelow's Matrix + RACI + Communication Plan best practices*