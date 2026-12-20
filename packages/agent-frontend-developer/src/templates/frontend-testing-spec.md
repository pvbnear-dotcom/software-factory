# Testes Frontend: {{specName}}

**Projeto:** {{projectId}}
**Framework:** {{framework}}
**Testing Library:** {{testingLibrary}}
**Gerado em:** {{timestamp}}

---

## Testes E2E

- **Habilitado:** {{#if e2e.enabled}}Sim{{else}}Não{{/if}}
- **Ferramenta:** {{e2e.tool}}
- **Navegadores:** {{#each e2e.browsers}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

---

## Testes Unitários

- **Limiar de cobertura:** {{unit.coverageThreshold}}%
- **Estratégia de mock:** {{unit.mockStrategy}}
- **Teste por componente:** {{#if unit.testPerComponent}}Sim{{else}}Não{{/if}}

---

## Testes de Integração

- **Habilitado:** {{#if integration.enabled}}Sim{{else}}Não{{/if}}
- **Cenários:** {{#each integration.scenarios}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
- **Mock de API:** {{#if integration.apiMocking}}Sim{{else}}Não{{/if}}

---

## Snapshot

- **Habilitado:** {{#if snapshot.enabled}}Sim{{else}}Não{{/if}}
- **Estratégia de atualização:** {{snapshot.updateStrategy}}

---

## Acessibilidade

- **axe:** {{#if accessibility.axe}}Sim{{else}}Não{{/if}}
- **Nível WCAG:** {{accessibility.wcagLevel}}

---

## Performance

- **Lighthouse:** {{#if performance.lighthouse}}Sim{{else}}Não{{/if}}
- **Tamanho do bundle:** {{#if performance.bundleSize}}Sim{{else}}Não{{/if}}

---

{{testing.summary}}
