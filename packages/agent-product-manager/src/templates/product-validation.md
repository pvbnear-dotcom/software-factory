# Product Validation: {{validationType}} - {{projectId}}

**Tipo de Validação:** {{validationType}}
**Target:** {{target}}
**Data:** {{timestamp}}
**Autor:** Product Manager Agent

---

## Critérios de Validação

{{#each validation.criteria}}
### {{criterion}}
**Threshold:** {{threshold}}
**Valor Atual:** {{actual}}
**Status:** {{status}}
{{#if (eq status "pass")}}✅ **PASS**{{else}}❌ **FAIL**{{/if}}

---
{{/each}}

---

## Resultado Geral

**Validação:** {{#if validation.passed}}✅ **APROVADA**{{else}}❌ **REPROVADA**{{/if}}

### Resumo
- **Total de Critérios:** {{validation.criteria.length}}
- **Aprovados:** {{#each validation.criteria}}{{#if (eq status "pass")}}1{{else}}0{{/if}}{{/each}}
- **Reprovados:** {{#each validation.criteria}}{{#if (eq status "fail")}}1{{else}}0{{/if}}{{/each}}
- **Taxa de Sucesso:** [Calcular]%

---

## Análise de Falhas (se houver)

{{#each validation.criteria}}
{{#if (eq status "fail")}}
### {{criterion}}
**Gap:** {{#if (ne threshold "N/A")}}Esperado: {{threshold}} | Atual: {{actual}}{{else}}Valor atual: {{actual}}{{/if}}
**Impacto:** [Descrever impacto no produto/usuário]
**Ação Corretiva:** [O que precisa ser feito]
**Owner:** [Quem resolve]
**Prazo:** [Quando]

---
{{/if}}
{{/each}}

---

## Próximos Passos

{{#if validation.passed}}
- [ ] Documentar aprovação
- [ ] Prosseguir para próxima fase
- [ ] Comunicar ao requester
{{else}}
- [ ] Criar action items para cada falha
- [ ] Alinhar com owners responsáveis
- [ ] Agendar re-validação após correções
- [ ] Atualizar stakeholders sobre status
{{/if}}

---

*Product Validation gerado automaticamente pelo Product Manager Agent da Software Factory*
*Tipos: prd-completeness, stories-invest, rice-consistency, roadmap-alignment, kpi-measurability*