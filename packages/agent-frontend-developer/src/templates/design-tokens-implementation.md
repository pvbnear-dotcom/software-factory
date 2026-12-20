# Design Tokens: {{tokensetName}}

**Projeto:** {{projectId}}
**Fonte:** {{source}}
**Formato de saída:** {{outputFormat}}
**Gerado em:** {{timestamp}}

---

## Categorias de Tokens

{{#each categories}}
### {{name}}

{{#each tokens}}
- **{{name}}** (`{{type}}`): `{{value}}`
  {{description}}
{{/each}}

{{/each}}

---

## Temas

- **Teming habilitado:** {{#if theming.enabled}}Sim{{else}}Não{{/if}}
- **Temas:** {{#each theming.themes}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
- **Estratégia:** {{theming.strategy}}

---

{{tokens.summary}}
