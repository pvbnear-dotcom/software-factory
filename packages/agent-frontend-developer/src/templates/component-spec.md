# Componente: {{componentName}}

**Projeto:** {{projectId}}
**Tipo:** {{type}}
**Framework:** {{framework}}
**Gerado em:** {{timestamp}}

---

## Descrição

{{component.description}}

---

## Props

{{#each props}}
### {{name}} {{#if required}}*{{/if}}

- **Tipo:** {{type}}
- **Obrigatório:** {{#if required}}Sim{{else}}Não{{/if}}
{{#if defaultValue}}- **Valor padrão:** {{defaultValue}}{{/if}}
- **Descrição:** {{description}}

{{/each}}

---

## Eventos

{{#each events}}
### {{name}}

- **Descrição:** {{description}}
- **Tipo do payload:** {{payloadType}}

{{/each}}

---

## Estilização

- **Abordagem:** {{styling.approach}}
- **Escopo:** {{#if styling.scoped}}Sim{{else}}Não{{/if}}

---

## Acessibilidade

{{#each (objectValues accessibility.ariaLabels)}}
- **ARIA:** {{this}}

{{/each}}
- **Navegação por teclado:** {{#if accessibility.keyboardNav}}Sim{{else}}Não{{/if}}
- **Gerenciamento de foco:** {{#if accessibility.focusManagement}}Sim{{else}}Não{{/if}}

---

## Testes

- **Testes unitários:** {{#if testing.unitTests}}Sim{{else}}Não{{/if}}
- **Testes de snapshot:** {{#if testing.snapshotTests}}Sim{{else}}Não{{/if}}
- **Storybook:** {{#if testing.storybook}}Sim{{else}}Não{{/if}}

---

{{component.summary}}
