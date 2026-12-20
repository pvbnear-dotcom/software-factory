# Layout: {{layoutName}}

**Projeto:** {{projectId}}
**Tipo:** {{type}}
**Gerado em:** {{timestamp}}

---

## Breakpoints

{{#each breakpoints}}
### {{name}}

- **Largura mínima:** {{minWidth}}px{{#if maxWidth}} - Máxima: {{maxWidth}}px{{/if}}
- **Colunas:** {{columns}}
- **Gutter:** {{gutter}}

{{/each}}

---

## Sistema de Grid

- **Colunas:** {{gridSystem.columns}}
- **Gutter:** {{gridSystem.gutter}}
- **Margem:** {{gridSystem.margin}}

---

## Componentes de Layout

{{#each components}}
### {{name}}

- **Posição:** {{position}}
- **Span:** {{span}} coluna(s)
- **Visível em:** {{#each visibleOn}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

{{/each}}

---

## Navegação

- **Tipo:** {{navigation.type}}
- **Fixa:** {{#if navigation.sticky}}Sim{{else}}Não{{/if}}
- **Itens:** {{#each navigation.items}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

---

## Rodapé

- **Habilitado:** {{#if footer.enabled}}Sim{{else}}Não{{/if}}
- **Fixo:** {{#if footer.sticky}}Sim{{else}}Não{{/if}}
- **Conteúdo:** {{#each footer.content}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

---

{{layout.summary}}
