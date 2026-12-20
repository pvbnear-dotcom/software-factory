# Registro de Colaboração - Frontend Developer

**Projeto:** {{projectId}}
**Gerado em:** {{timestamp}}

---

## Resumo

{{#if collaboration}}
{{collaboration.summary}}
{{else}}
Registro de colaboração entre o Frontend Developer e outros agentes do ecossistema.
{{/if}}

---

## Participantes

- Frontend Developer (agente emissor)
- {{#each collaborators}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

{{/if}}
