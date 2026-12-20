# Formulário: {{formName}}

**Projeto:** {{projectId}}
**Propósito:** {{purpose}}
**Biblioteca:** {{library}}
**Gerado em:** {{timestamp}}

---

## Validação

- **Biblioteca:** {{validation.library}}
- **Schema:** {{validation.schema}}

---

## Campos

{{#each fields}}
### {{name}} {{#if required}}*{{/if}}

- **Tipo:** {{type}}
- **Rótulo:** {{label}}
- **Obrigatório:** {{#if required}}Sim{{else}}Não{{/if}}
{{#if placeholder}}- **Placeholder:** {{placeholder}}{{/if}}
{{#if options}}- **Opções:**
{{#each options}}
  - {{label}} ({{value}})
{{/each}}
{{/if}}
- **Regras de validação:** {{#each validationRules}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
- **Dependências:** {{#each dependencies}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

{{/each}}

---

## Submissão

- **Método:** {{submission.method}}
- **Endpoint:** {{submission.endpoint}}
- **Handler de sucesso:** {{submission.successHandler}}
- **Handler de erro:** {{submission.errorHandler}}

---

## Layout

- **Colunas:** {{layout.columns}}
- **Agrupamento:** {{#each layout.grouping}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
- **Responsivo:** {{#if layout.responsive}}Sim{{else}}Não{{/if}}

---

{{form.summary}}
