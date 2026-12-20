# Página: {{pageName}}

**Projeto:** {{projectId}}
**Rota:** {{route}}
**Layout:** {{layout}}
**Gerado em:** {{timestamp}}

---

## Descrição

{{page.description}}

---

## Seções

{{#each sections}}
### {{name}} (ordem {{order}})

- **Componente:** {{component}}
{{#if props}}
- **Props:**
{{#each (objectValues props)}}
  - {{this}}
{{/each}}
{{/if}}

{{/each}}

---

## Requisitos de Dados

- **Buscas:** {{#each dataRequirements.fetches}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
- **Mutações:** {{#each dataRequirements.mutations}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
- **Assinaturas:** {{#each dataRequirements.subscriptions}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

---

## Permissões

- **Roles:** {{#each permissions.roles}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
- **Condições:** {{#each permissions.conditions}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

---

## SEO

- **Título:** {{seo.title}}
- **Descrição:** {{seo.description}}
- **Palavras-chave:** {{#each seo.keywords}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
- **Open Graph:** {{#if seo.openGraph}}Sim{{else}}Não{{/if}}

---

## Responsividade

- **Breakpoints:** {{#each responsive.breakpoints}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
- **Mobile-first:** {{#if responsive.mobileFirst}}Sim{{else}}Não{{/if}}

---

{{page.summary}}
