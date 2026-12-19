# Product Strategy: {{projectId}}

**Visão:** {{vision}}
**Missão:** {{mission}}
**Mercado-Alvo:** {{targetMarket}}
**Proposta de Valor:** {{valueProposition}}

---

## Objetivos de Negócio

{{#each businessGoals}}
- {{this}}
{{/each}}

---

## Métricas de Sucesso

{{#each successMetrics}}
- {{this}}
{{/each}}

---

## Cenário Competitivo

{{#each competitiveLandscape}}
- {{this}}
{{/each}}

---

## Constraints

{{#each constraints}}
- {{this}}
{{/each}}

---

## Premissas

{{#each assumptions}}
- {{this}}
{{/each}}

---

## Estratégia Detalhada

{{#each strategy.strategicPillars}}
### {{pillar}}
{{description}}
{{/each}}

### Diferenciação Competitiva
{{strategy.differentiation}}

### Estratégia de Monetização
{{#each strategy.monetizationStrategy}}
- {{this}}
{{/each}}

### Go-to-Market
{{#each strategy.goToMarket}}
- {{this}}
{{/each}}

### Áreas de Investimento
{{#each strategy.investmentAreas}}
- {{this}}
{{/each}}

---

## Riscos Estratégicos

| Risco | Probabilidade | Impacto | Mitigação |
|-------|--------------|---------|-----------|
| | | | |

---

## Validação

- [ ] Aprovado por Leadership
- [ ] Alinhado com Tech Lead (viabilidade técnica)
- [ ] Alinhado com UX Designer (desejabilidade)
- [ ] Validado com stakeholders-chave
- [ ] Comunicado ao time

---

*Product Strategy gerado automaticamente pelo Product Manager Agent da Software Factory*
*Data: {{timestamp}}*