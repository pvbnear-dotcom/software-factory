# Acessibilidade: {{specName}}

**Projeto:** {{projectId}}
**Nível WCAG:** {{wcagLevel}}
**Gerado em:** {{timestamp}}

---

## HTML Semântico

- **Habilitado:** {{#if semanticHtml.enabled}}Sim{{else}}Não{{/if}}
- **Landmarks:** {{#each semanticHtml.landmarks}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
- **Estrutura de títulos:** {{#if semanticHtml.headingStructure}}Sim{{else}}Não{{/if}}

---

## ARIA

{{#each (objectValues aria.labels)}}
- **ARIA Label:** {{this}}
{{/each}}
{{#each (objectValues aria.descriptions)}}
- **ARIA Descrição:** {{this}}
{{/each}}
- **Regiões ao vivo:** {{#each aria.liveRegions}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

---

## Teclado

- **Navegação:** {{#if keyboard.navigation}}Sim{{else}}Não{{/if}}
- **Focus trap:** {{#if keyboard.focusTrap}}Sim{{else}}Não{{/if}}
- **Skip links:** {{#if keyboard.skipLinks}}Sim{{else}}Não{{/if}}
- **Ordem de foco:** {{#each keyboard.focusOrder}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

---

## Cor e Contraste

- **Razão de contraste:** {{color.contrastRatio}}:1
- **Seguro para daltônicos:** {{#if color.colorBlindSafe}}Sim{{else}}Não{{/if}}
- **Não apenas cor:** {{#if color.notColorOnly}}Sim{{else}}Não{{/if}}

---

## Foco

- **Indicador visível:** {{#if focus.visibleIndicator}}Sim{{else}}Não{{/if}}
- **Cor do indicador:** {{focus.indicatorColor}}
- **Largura:** {{focus.indicatorWidth}}px

---

## Leitor de Tela

- **Habilitado:** {{#if screenReader.enabled}}Sim{{else}}Não{{/if}}
- **Anúncios:** {{#each screenReader.announcements}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
- **Roles de landmark:** {{#each screenReader.landmarkRoles}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

---

## Testes

- **axe:** {{#if testing.axe}}Sim{{else}}Não{{/if}}
- **Lighthouse:** {{#if testing.lighthouse}}Sim{{else}}Não{{/if}}
- **Manual:** {{#if testing.manual}}Sim{{else}}Não{{/if}}
- **Usuários:** {{#if testing.users}}Sim{{else}}Não{{/if}}

---

{{accessibility.summary}}
