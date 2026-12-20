# Revisão de Design de Componente: {{componentName}}

**Projeto:** {{projectId}}
**Revisor:** {{reviewer}}
**Fonte do design:** {{designSource}}
**ID da revisão:** {{reviewId}}
**Gerado em:** {{timestamp}}

---

## Fidelidade

- **Layout:** {{#if fidelity.layout}}Sim{{else}}Não{{/if}}
- **Cores:** {{#if fidelity.colors}}Sim{{else}}Não{{/if}}
- **Tipografia:** {{#if fidelity.typography}}Sim{{else}}Não{{/if}}
- **Espaçamento:** {{#if fidelity.spacing}}Sim{{else}}Não{{/if}}
- **Componentes:** {{#if fidelity.components}}Sim{{else}}Não{{/if}}

---

## Problemas Encontrados

{{#each issues}}
### {{id}} - {{severity}}

**Categoria:** {{category}}
**Descrição:** {{description}}
**Referência Figma:** {{figmaReference}}
**Recomendação:** {{recommendation}}

{{/each}}

---

## Conformidade

- **Design System:** {{#if compliance.designSystem}}Sim{{else}}Não{{/if}}
- **Responsivo:** {{#if compliance.responsive}}Sim{{else}}Não{{/if}}
- **Acessível:** {{#if compliance.accessibility}}Sim{{else}}Não{{/if}}

---

## Recomendações

{{#each recommendations}}- {{this}}
{{/each}}

---

{{review.summary}}
