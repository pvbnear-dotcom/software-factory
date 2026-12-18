# ADR {{number}}: {{title}}

**Status:** {{status}}
**Data:** {{date}}
**Projeto:** {{projectId}}
**Autor:** Tech Lead Agent

---

## Contexto

{{context}}

### Fatores Relevantes
- **Técnicos:** [Stack atual, limitações, debt]
- **Negócio:** [Prazo, orçamento, prioridades]
- **Organizacionais:** [Skills do time, cultura, governança]
- **Riscos:** [Segurança, performance, manutenibilidade]

---

## Decisão

{{decision}}

### Detalhes da Implementação
- **Tecnologia:** [Escolha específica]
- **Padrões:** [Padrões a seguir]
- **Configuração:** [Configs relevantes]
- **Migração:** [Estratégia se aplicável]

---

## Consequências

### Positivas
{{#each consequences}}
- {{this}}
{{/each}}

### Negativas / Riscos
{{#each negativeConsequences}}
- {{this}}
{{/each}}

### Neutras / Trade-offs
{{#each tradeoffs}}
- {{this}}
{{/each}}

---

## Alternativas Consideradas

{{#each alternatives}}
### {{name}}

**Prós:**
{{#each pros}}
- {{this}}
{{/each}}

**Contras:**
{{#each cons}}
- {{this}}
{{/each}}

**Por que não escolhida:** {{rationale}}
{{/each}}

---

## ADRs Relacionados
{{#each relatedADRs}}
- ADR {{this}}
{{/each}}

---

## Plano de Implementação

| Etapa | Descrição | Responsável | Prazo | Status |
|-------|-----------|-------------|-------|--------|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

---

## Validação

- [ ] Revisado por Tech Lead
- [ ] Revisado por Arquiteto (se aplicável)
- [ ] Aprovado por Stakeholders técnicos
- [ ] Documentado no Changelog
- [ ] Comunicado ao time

---

## Revisão Futura

**Data prevista:** {{#if reviewDate}}{{reviewDate}}{{else}}6 meses{{/if}}
**Critérios de revisão:** [Mudança de requisitos, nova tecnologia, problemas em produção]

---

*ADR gerado automaticamente pelo Tech Lead Agent da Software Factory*
*Formato baseado em [Architecture Decision Records](https://adr.github.io/)*