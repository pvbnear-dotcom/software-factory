# Product Backlog: {{projectId}}

**Horizonte:** {{timeHorizon}}
**Capacidade Disponível:** {{capacity}} pessoa-sprints
**Data:** {{timestamp}}
**Autor:** Product Manager Agent
**Framework:** RICE (Reach × Impact × Confidence ÷ Effort)

---

## Resumo da Priorização

{{#each backlog}}
- **Total de Itens:** {{totalItems}}
- **Selecionados (dentro da capacidade):** {{selectedCount}}
- **Não Selecionados (backlog future):** {{notSelectedCount}}
- **Esforço Total Selecionado:** {{totalEffort}} pessoa-sprints
- **Utilização de Capacidade:** {{capacityUtilization}}
- **RICE Score Médio (selecionados):** {{averageRICE}}
{{/each}}

---

## Itens Priorizados (Selecionados)

| Prioridade | ID | Título | Tipo | Reach | Impact | Confidence | Effort | RICE Score | Esforço Acumulado | Status |
|------------|-----|--------|------|-------|--------|------------|--------|------------|-------------------|--------|
{{#each items}}
{{#if selected}}
| {{@index + 1}} | {{id}} | {{title}} | {{type}} | {{reach}} | {{impact}} | {{confidence}}% | {{effort}} | **{{riceScore}}** | {{cumulativeEffort}} | ✅ Selecionado |
{{/if}}
{{/each}}

---

## Próximos na Fila (Backlog Future)

| Rank | ID | Título | Tipo | RICE Score | Effort | Motivo Não Selecionado |
|------|-----|--------|------|------------|--------|------------------------|
{{#each items}}
{{#unless selected}}
| {{@index + 1}} | {{id}} | {{title}} | {{type}} | {{riceScore}} | {{effort}} | Capacidade excedida |
{{/unless}}
{{/each}}

---

## Detalhamento dos Itens Selecionados

{{#each items}}
{{#if selected}}
### {{id}}: {{title}} (RICE: {{riceScore}})

**Tipo:** {{type}}
**Descrição:** {{description}}

**Componentes RICE:**
- **Reach:** {{reach}} usuários/período
- **Impact:** {{impact}} (0.25=baixo, 1=médio, 3=alto)
- **Confidence:** {{confidence}}%
- **Effort:** {{effort}} pessoa-sprints

**Dependências:** {{#if dependencies}}{{#each dependencies}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}Nenhuma{{/if}}
**Tags:** {{#if tags}}{{#each tags}}`{{this}}`{{#unless @last}} {{/unless}}{{/each}}{{else}}-{{/if}}

---
{{/if}}
{{/each}}

---

## Metodologia RICE - Guia Rápido

### Como Calcular
```
RICE Score = (Reach × Impact × Confidence) / Effort
```

### Escalas

| Componente | Escala | Exemplos |
|------------|--------|----------|
| **Reach** | Número absoluto | Usuários impactados por mês/trimestre |
| **Impact** | 0.25 / 0.5 / 1 / 2 / 3 | 0.25=mínimo, 1=médio, 3=máximo |
| **Confidence** | 0% - 100% | 100%=dados reais, 80%=alta, 50%=média, <50%=baixa |
| **Effort** | Pessoa-sprints | Estimativa do time de engenharia |

### Dicas de Priorização
1. **Reach:** Use dados reais (analytics, pesquisas) sempre que possível
2. **Impact:** Seja conservador - 3 é para "game changers" apenas
3. **Confidence:** Baixa confiança = precisa de discovery/validação antes
4. **Effort:** Peça estimativa do Tech Lead/Eng Lead, não chute

---

## Próximos Passos

1. **Validação com Tech Lead** - Confirmar estimativas de effort
2. **Alinhamento com Stakeholders** - Revisar prioridades de negócio
3. **Sprint Planning** - Selecionar itens para próxima sprint
4. **Revisão Periódica** - Recalcular RICE a cada sprint/planejamento

---

*Backlog priorizado automaticamente pelo Product Manager Agent da Software Factory*
*Framework: RICE (Intercom/Sean Ellis) - Recalculado a cada ciclo de planejamento*