# Auditoria de Implementação Frontend

**Projeto:** {{projectId}}
**Auditor:** {{auditor}}
**ID da auditoria:** {{auditId}}
**Gerado em:** {{timestamp}}

---

## Escopo

{{#each scope}}- {{this}}
{{/each}}

---

## Resumo

- **Total de descobertas:** {{summary.totalFindings}}
- **Pontuação de qualidade:** {{summary.codeQualityScore}}/100
- **Pontuação Lighthouse:** {{summary.lighthouseScore}}/100
- **Tamanho do bundle:** {{summary.bundleSizeKb}} KB

### Por Severidade

{{#each (objectValues summary.bySeverity)}}{{this}} {{/each}}

### Por Categoria

{{#each (objectValues summary.byCategory)}}{{this}} {{/each}}

---

## Descobertas

{{#each findings}}
### {{id}} - {{severity}}

**Categoria:** {{category}}
**Componente:** {{component}}
**Arquivo:** {{file}}:{{line}}
**Descrição:** {{description}}
**Recomendação:** {{recommendation}}
**Referência:** {{reference}}
**Status:** {{status}}

{{/each}}

---

{{audit.summary}}
