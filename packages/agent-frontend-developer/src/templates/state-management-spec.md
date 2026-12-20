# Gerenciamento de Estado: {{storeName}}

**Projeto:** {{projectId}}
**Biblioteca:** {{library}}
**Gerado em:** {{timestamp}}

---

## Slices

{{#each slices}}
### {{name}}

- **Persistir:** {{#if persist}}Sim{{else}}Não{{/if}}
- **Seletores:** {{#each selectors}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

#### Estado

{{#each (objectValues ../state)}}
- {{this}}
{{/each}}

#### Ações

{{#each actions}}
- **{{name}}** ({{#if async}}assíncrona{{else}}síncrona{{/if}}): {{#each params}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
{{/each}}

{{/each}}

---

## Persistência

- **Habilitada:** {{#if persistence.enabled}}Sim{{else}}Não{{/if}}
- **Estratégia:** {{persistence.strategy}}
- **Chave:** {{persistence.key}}

---

## Configuração

- **DevTools:** {{#if devtools}}Sim{{else}}Não{{/if}}
- **Middleware:** {{#each middleware}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

---

{{state.summary}}
