# Build Config: {{buildName}}

**Projeto:** {{projectId}}
**Bundler:** {{bundler}}
**Gerado em:** {{timestamp}}

---

## Pontos de Entrada

{{#each entryPoints}}- {{this}}
{{/each}}

---

## Saída

- **Caminho:** {{output.path}}
- **Padrão de nome:** {{output.filenamePattern}}
- **Source maps:** {{#if output.sourcemaps}}Sim{{else}}Não{{/if}}
- **Minificação:** {{#if output.minify}}Sim{{else}}Não{{/if}}

---

## Plugins

{{#each plugins}}- {{this}}
{{/each}}

---

## Variáveis de Ambiente

{{#each (objectValues env.variables)}}
- {{this}}
{{/each}}
- **Validação:** {{#if env.validation}}Sim{{else}}Não{{/if}}

---

## Otimização

- **Code splitting:** {{#if optimization.codeSplitting}}Sim{{else}}Não{{/if}}
- **Tree shaking:** {{#if optimization.treeShaking}}Sim{{else}}Não{{/if}}
- **Compressão:** {{#if optimization.compression}}Sim{{else}}Não{{/if}}

### Chunking

{{#each (objectValues optimization.chunking)}}
- {{this}}
{{/each}}

---

## Servidor de Desenvolvimento

- **Porta:** {{devServer.port}}
- **Hot reload:** {{#if devServer.hotReload}}Sim{{else}}Não{{/if}}
- **Abrir navegador:** {{#if devServer.openBrowser}}Sim{{else}}Não{{/if}}

### Proxy

{{#each (objectValues devServer.proxy)}}
- {{this}}
{{/each}}

---

## Etapas de Build

{{#each buildSteps}}- {{this}}
{{/each}}

---

{{build.summary}}
