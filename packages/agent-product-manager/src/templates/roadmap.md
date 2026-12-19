# Product Roadmap: {{projectId}}

**Visão:** {{vision}}
**Data:** {{timestamp}}
**Autor:** Product Manager Agent
**Horizonte:** {{quarters.length}} Trimestres

---

## Resumo Executivo

{{#each roadmap}}
- **Total de Trimestres:** {{totalQuarters}}
- **Total de Temas:** {{themesCount}}
- **Total de Epics:** {{totalEpics}}
- **Por Status:**
  - Planned: {{byStatus.planned}}
  - In Progress: {{byStatus["in-progress"]}}
  - Done: {{byStatus.done}}
  - At Risk: {{byStatus["at-risk"]}}
{{/each}}

---

## Premissas

{{#each assumptions}}
- {{this}}
{{/each}}

---

## Riscos do Roadmap

| Risco | Mitigação |
|-------|-----------|
{{#each risks}}
| {{risk}} | {{mitigation}} |
{{/each}}

---

## Roadmap por Trimestre

{{#each quarters}}
## {{quarter}}

### Objetivos (OKRs)
{{#each objectives}}
- {{this}}
{{/each}}

### Key Results
{{#each keyResults}}
- **{{objective}}:** {{metric}} → Target: {{target}}
{{/each}}

### Temas & Epics

{{#each themes}}
#### Tema: {{theme}}
{{description}}

| Epic ID | Epic | Descrição | Target Date | Status | Dependências | Owner |
|---------|------|-----------|-------------|--------|--------------|-------|
{{#each epics}}
| {{epicId}} | {{epicName}} | {{description}} | {{targetDate}} | {{status}} | {{#if dependencies}}{{#each dependencies}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}-{{/if}} | {{owner || "TBD"}} |
{{/each}}

---
{{/each}}
{{/each}}

---

## Visualização de Timeline (Gantt Simplificado)

```
{{#each quarters}}
{{quarter}}: {{#each themes}}{{#each epics}}[{{epicName}}: {{targetDate}} ({{status}})] {{/each}}{{/each}}
{{/each}}
```

---

## Dependências Cross-Trimestre

| Epic Origem | Epic Destino | Tipo | Trimestre Origem | Trimestre Destino |
|-------------|--------------|------|------------------|-------------------|
| | | Blocker/Enabler | | |

---

## Capacity Planning por Trimestre

| Trimestre | Capacidade (pessoa-sprints) | Epics Planejados | Esforço Estimado | Buffer |
|-----------|----------------------------|------------------|------------------|--------|
{{#each quarters}}
| {{quarter}} | [A definir] | {{themes.length}} tema(s), {{#each themes}}{{epics.length}}{{/each}} epics | [Soma dos epics] | 20% |
{{/each}}

---

## Checklist de Validação do Roadmap

- [ ] **Tech Lead** validou viabilidade técnica dos epics
- [ ] **UX Designer** confirmou capacidade de design para epics visuais
- [ ] **DevOps** validou infra necessária por trimestre
- [ ] **Security** identificou requisitos de compliance por epic
- [ ] **Stakeholders** aprovaram objetivos e key results
- [ ] **Orçamento** aprovado para capacity planning
- [ ] **Riscos** mapeados com mitigações claras
- [ ] **Dependências** externas identificadas e comunicadas

---

## Processo de Atualização

| Frequência | Responsável | Ação |
|------------|-------------|------|
| Semanal | Product Manager | Atualizar status de epics, identificar blockers |
| Quinzenal | Product Manager + Tech Lead | Revisar capacity, ajustar escopo se necessário |
| Trimestral | Leadership + PM + Tech Lead | Planning do próximo trimestre, retrospectiva |

---

*Roadmap gerado automaticamente pelo Product Manager Agent da Software Factory*
*Formato: Quarterly themes + Epics + OKRs - Atualizado a cada sprint review*