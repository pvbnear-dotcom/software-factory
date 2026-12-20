# Integração com API: {{integrationName}}

**Projeto:** {{projectId}}
**URL base:** {{baseUrl}}
**Protocolo:** {{protocol}}
**Cliente:** {{client}}
**Gerado em:** {{timestamp}}

---

## Autenticação

- **Tipo:** {{authentication.type}}
- **Header:** {{authentication.header}}
- **Armazenamento:** {{authentication.storage}}

---

## Endpoints

{{#each endpoints}}
### {{name}}

- **Método:** {{method}}
- **Caminho:** {{path}}
- **Timeout:** {{timeout}}
- **Tentativas:** {{retries}}
- **Cache:** {{#if cache.enabled}}Sim (TTL: {{cache.ttl}}, Estratégia: {{cache.strategy}}){{else}}Não{{/if}}
- **Schema de requisição:** {{requestSchema}}
- **Schema de resposta:** {{responseSchema}}

{{/each}}

---

## Tratamento de Erros

- **Global:** {{#if errorHandling.global}}Sim{{else}}Não{{/if}}
- **Tentar novamente em:** {{#each errorHandling.retryOn}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
- **Fallback:** {{errorHandling.fallback}}

---

## Estados de Carregamento

- **Estados:** {{#each loading.states}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
- **Skeletons:** {{#if loading.skeletons}}Sim{{else}}Não{{/if}}
- **Otimista:** {{#if loading.optimistic}}Sim{{else}}Não{{/if}}

---

{{integration.summary}}
