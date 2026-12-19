# User Stories: {{projectId}}

**Data:** {{timestamp}}
**Autor:** Product Manager Agent
**Definição de Pronto (DoD):** {{#each definitionOfDone}}- {{this}}{{/each}}
**Definição de Ready (DoR):** {{#each definitionOfReady}}- {{this}}{{/each}}

---

## Resumo Executivo

{{#each stories}}
- **Total de Stories:** {{totalStories}}
- **Must Have:** {{byPriority.must}}
- **Should Have:** {{byPriority.should}}
- **Could Have:** {{byPriority.could}}
- **Won't Have:** {{byPriority.wont}}
{{/each}}

---

## Compliance INVEST

{{#each stories.investCompliance}}
### {{storyId}}
- **Independent:** {{#if independent}}✅{{else}}❌{{/if}}
- **Negotiable:** {{#if negotiable}}✅{{else}}❌{{/if}}
- **Valuable:** {{#if valuable}}✅{{else}}❌{{/if}}
- **Estimable:** {{#if estimable}}✅{{else}}❌{{/if}}
- **Small:** {{#if small}}✅{{else}}❌{{/if}}
- **Testable:** {{#if testable}}✅{{else}}❌{{/if}}
---
{{/each}}

---

## Epics & Stories Detalhadas

{{#each epics}}
## Epic: {{epicName}} ({{epicId}})

{{description}}

### Stories

{{#each stories}}
#### {{storyId}}: {{title}} [{{priority.toUpperCase()}}]

**Narrativa:** {{narrative}}

**Critérios de Aceite (Gherkin):**
{{#each acceptanceCriteria}}
- {{this}}
{{/each}}

**Story Points:** {{storyPoints || "A estimar"}}
**Dependências:** {{#if dependencies}}{{#each dependencies}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}Nenhuma{{/if}}
**Tags:** {{#if tags}}{{#each tags}}`{{this}}`{{#unless @last}} {{/unless}}{{/each}}{{else}}-{{/if}}

---
{{/each}}
{{/each}}

---

## Rastreabilidade

| Story ID | Epic | Requisito Funcional | Prioridade | Status |
|----------|------|---------------------|------------|--------|
{{#each epics}}
{{#each stories}}
| {{storyId}} | {{../epicName}} | [Link para RF] | {{priority}} | Backlog |
{{/each}}
{{/each}}

---

## Próximos Passos

1. **Refinement Session** - Validar INVEST com Tech Lead + UX Designer
2. **Estimativa** - Planning poker com time de desenvolvimento
3. **Priorização RICE** - Calcular scores para ordenação do backlog
4. **Sprint Planning** - Selecionar stories para próxima sprint

---

*User Stories geradas automaticamente pelo Product Manager Agent da Software Factory*
*Seguindo critérios INVEST (Independent, Negotiable, Valuable, Estimable, Small, Testable)*