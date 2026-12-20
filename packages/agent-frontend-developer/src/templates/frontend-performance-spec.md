# Performance Frontend: {{specName}}

**Projeto:** {{projectId}}
**Gerado em:** {{timestamp}}

---

## Core Web Vitals

- **LCP:** {{coreWebVitals.lcp}}ms
- **CLS:** {{coreWebVitals.cls}}
- **FID:** {{coreWebVitals.fid}}ms
- **INP:** {{coreWebVitals.inp}}ms

---

## Bundle

- **Tamanho máximo:** {{bundle.maxSize}}
- **Code splitting:** {{#if bundle.codeSplitting}}Sim{{else}}Não{{/if}}
- **Lazy loading:** {{#if bundle.lazyLoading}}Sim{{else}}Não{{/if}}
- **Tree shaking:** {{#if bundle.treeShaking}}Sim{{else}}Não{{/if}}

---

## Imagens

- **Otimização:** {{#if images.optimization}}Sim{{else}}Não{{/if}}
- **Formatos:** {{#each images.formats}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
- **Lazy loading:** {{#if images.lazyLoading}}Sim{{else}}Não{{/if}}
- **Responsivas:** {{#if images.responsive}}Sim{{else}}Não{{/if}}

---

## Fontes

- **Estratégia:** {{fonts.strategy}}
- **Preload:** {{#if fonts.preload}}Sim{{else}}Não{{/if}}
- **Font swap:** {{#if fonts.swap}}Sim{{else}}Não{{/if}}

---

## Cache

- **Estratégia:** {{caching.strategy}}
- **TTL:** {{caching.ttl}}
- **Pré-cache:** {{#each caching.precache}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}

---

## Monitoramento

- **Habilitado:** {{#if monitoring.enabled}}Sim{{else}}Não{{/if}}
- **Provedor:** {{monitoring.provider}}
- **Limiares:** {{#each (objectValues monitoring.thresholds)}}{{this}} {{/each}}

---

{{performance.summary}}
