# Roteamento: {{routerName}}

**Projeto:** {{projectId}}
**Biblioteca:** {{library}}
**Modo:** {{mode}}
**Gerado em:** {{timestamp}}

---

## Rotas

{{#each routes}}
### {{name}}

- **Caminho:** {{path}}
- **Componente:** {{component}}
- **Lazy:** {{#if lazy}}Sim{{else}}Não{{/if}}
- **Pré-carregar:** {{#if preload}}Sim{{else}}Não{{/if}}
- **Guards:** {{#each guards}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

{{#if children}}
#### Rotas Filhas

{{#each children}}
- **{{name}}:** {{path}} → {{component}}
{{/each}}
{{/if}}

{{/each}}

---

## Navegação

- **Tipo:** {{navigation.type}}
- **History API:** {{#if navigation.historyApi}}Sim{{else}}Não{{/if}}

---

## Redirecionamentos

{{#each redirects}}
- **{{from}}** → **{{to}}** ({{#if permanent}}permanente{{else}}temporário{{/if}})
{{/each}}

---

## Não Encontrado

- **Componente:** {{notFound.component}}
- **Caminhos:** {{#each notFound.paths}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

---

{{routes.summary}}
