# Product Analysis: {{analysisType}} - {{projectId}}

**Tipo de Análise:** {{analysisType}}
**Áreas de Foco:** {{#each focusAreas}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
**Fontes de Dados:** {{#each dataSources}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
**Data:** {{timestamp}}
**Autor:** Product Manager Agent

---

## Resumo Executivo

[Visão geral dos principais achados e recomendações]

---

## Análise por Área

{{#each analysis.insights}}
### {{area}}

**Insight:** {{insight}}
**Recomendação:** {{recommendation}}
**Confiança:** {{confidence}}%

---
{{/each}}

---

## Dados de Suporte

| Fonte | Métrica | Valor | Interpretação |
|-------|---------|-------|---------------|
| | | | |

---

## Oportunidades Identificadas

| Oportunidade | Esforço Estimado | Impacto Potencial | Próximo Passo |
|--------------|------------------|-------------------|---------------|
| | | | |

---

## Riscos & Gaps

| Gap Identificado | Severidade | Ação Requerida | Owner |
|------------------|------------|----------------|-------|
| | | | |

---

## Decisões Requeridas

| Decisão | Contexto | Opções | Recomendação | Decisor | Prazo |
|---------|----------|--------|--------------|---------|-------|
| | | | | | |

---

## Próximos Passos

1. [ ] Validar insights com stakeholders
2. [ ] Priorizar oportunidades (RICE)
3. [ ] Atualizar backlog/roadmap conforme achados
4. [ ] Comunicar decisões necessárias

---

*Product Analysis gerado automaticamente pelo Product Manager Agent da Software Factory*