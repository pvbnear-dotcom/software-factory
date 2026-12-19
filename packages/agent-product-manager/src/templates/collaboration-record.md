# Collaboration Record: {{topic}} - {{projectId}}

**Tópico:** {{topic}}
**Agente Alvo:** {{targetAgent}}
**Data:** {{timestamp}}
**Autor:** Product Manager Agent

---

## Contexto da Colaboração

{{context}}

---

## Perguntas / Pontos de Alinhamento

{{#each questions}}
{{@index}}. {{this}}
{{/each}}

---

## Solução Proposta (se houver)

{{proposedSolution}}

---

## Registro da Colaboração

{{#each collaboration}}
- **Perguntas Feitas:** {{questionsAsked}}
- **Solução Proposta:** {{proposedSolution}}
- **Outcome:** {{outcome}}
- **Próximos Passos:**
{{#each nextSteps}}
  - {{this}}
{{/each}}
{{/each}}

---

## Decisões Tomadas

| Decisão | Racional | Decisor | Data |
|---------|----------|---------|------|
| | | | |

---

## Action Items

| Item | Responsável | Prazo | Status |
|------|-------------|-------|--------|
| | | | |

---

## Follow-up Necessário

- [ ] Aguardar resposta de {{targetAgent}}
- [ ] Agendar sync se necessário (complexidade alta)
- [ ] Documentar decisão no ADR/PRD se arquitetural
- [ ] Atualizar backlog/roadmap se impacto em escopo/timeline

---

*Collaboration Record gerado automaticamente pelo Product Manager Agent da Software Factory*
*Tópicos: technical-feasibility, ux-alignment, security-requirements, effort-estimation, release-planning*