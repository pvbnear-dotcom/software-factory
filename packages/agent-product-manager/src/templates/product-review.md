# Product Review: {{reviewType}} - {{projectId}}

**Tipo:** {{reviewType}}
**Target:** {{target}}
**Data:** {{timestamp}}
**Reviewer:** Product Manager Agent
**Notas do Reviewer:** {{reviewerNotes}}

---

## Critérios de Avaliação

{{#each review.criteria}}
### {{criterion}}
**Status:** {{status}}
**Comentários:** {{comments}}

---
{{/each}}

---

## Decisão Geral

**Resultado:** {{review.overallDecision}}

### Justificativa
[Explicação da decisão baseada nos critérios avaliados]

---

## Action Items

| Item | Prioridade | Responsável | Prazo | Status |
|------|------------|-------------|-------|--------|
| | | | | |

---

## Próximos Passos

{{#if (eq review.overallDecision "approved")}}
- [ ] Prosseguir para próxima fase
- [ ] Comunicar aprovação aos stakeholders
{{/if}}
{{#if (eq review.overallDecision "conditional-approval")}}
- [ ] Resolver condições listadas acima
- [ ] Agendar re-review após correções
{{/if}}
{{#if (eq review.overallDecision "rejected")}}
- [ ] Documentar motivos da rejeição
- [ ] Alinhar com requester sobre próximos passos
- [ ] Atualizar backlog/roadmap conforme necessário
{{/if}}

---

*Product Review gerado automaticamente pelo Product Manager Agent da Software Factory*