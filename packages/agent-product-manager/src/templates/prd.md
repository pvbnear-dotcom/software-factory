# PRD: {{productName}} v{{version}}

**Projeto:** {{projectId}}
**Data:** {{timestamp}}
**Status:** Draft
**Autor:** Product Manager Agent

---

## 1. Problem Statement

{{problemStatement}}

### Contexto do Problema
- **Quem sofre:** {{#each targetUsers}}- {{this}}{{/each}}
- **Dor atual:** [Descrição detalhada da dor]
- **Custo da inação:** [Impacto financeiro/operacional de não resolver]
- **Oportunidade:** [Tamanho do mercado, willingness to pay]

---

## 2. User Personas

{{#each userPersonas}}
### {{name}}
**Descrição:** {{description}}

**Objetivos:**
{{#each goals}}
- {{this}}
{{/each}}

**Pain Points:**
{{#each painPoints}}
- {{this}}
{{/each}}

---
{{/each}}

---

## 3. User Journeys

{{#each userJourneys}}
### {{name}}
{{#each steps}}
{{@index}}. {{this}}
{{/each}}

**Touchpoints:** {{#each touchpoints}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
---
{{/each}}

---

## 4. Requisitos Funcionais

### Resumo por Prioridade (MoSCoW)
{{#each prd.coverageByPriority}}
- **{{@key.toUpperCase()}}:** {{this}} requisitos
{{/each}}

### Detalhamento

{{#each functionalRequirements}}
#### {{id}}: {{title}} [{{priority.toUpperCase()}}]

**Descrição:** {{description}}

**Critérios de Aceite (Gherkin):**
{{#each acceptanceCriteria}}
- {{this}}
{{/each}}

**Dependências:** {{#if dependencies}}{{#each dependencies}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}Nenhuma{{/if}}

**Estimativa de Esforço:** {{effortEstimate || "A definir com Tech Lead"}}

**Tags:** {{#if tags}}{{#each tags}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}-{{/if}}

---
{{/each}}

---

## 5. Requisitos Não-Funcionais

{{#each nonFunctionalRequirements}}
### {{category | upper}}
**Requisito:** {{requirement}}
**Métrica:** {{metric}}
**Target:** {{target}}

---
{{/each}}

### Categorias Cobertas
{{#each prd.nfrCategories}}
- {{this}}
{{/each}}

---

## 6. Fora de Escopo (Out of Scope)

{{#each outOfScope}}
- {{this}}
{{/each}}

---

## 7. Constraints & Assumptions

### Constraints
{{#each constraints}}
- {{this}}
{{/each}}

### Premissas
{{#each assumptions}}
- {{this}}
{{/each}}

---

## 8. Riscos

| Risco | Probabilidade | Impacto | Mitigação |
|-------|--------------|---------|-----------|
{{#each risks}}
| {{risk}} | {{likelihood}} | {{impact}} | {{mitigation}} |
{{/each}}

---

## 9. Métricas de Sucesso

{{#each successMetrics}}
- {{this}}
{{/each}}

---

## 10. Timeline & Milestones

**Início:** {{timeline.startDate}}
**Target Release:** {{timeline.targetReleaseDate}}

| Milestone | Data | Status |
|-----------|------|--------|
{{#each timeline.milestones}}
| {{name}} | {{date}} | Planned |
{{/each}}

---

## 11. Aprovações Necessárias

- [ ] **Tech Lead** - Viabilidade técnica, arquitetura, estimativas
- [ ] **UX Designer** - Experiência do usuário, usabilidade, acessibilidade
- [ ] **Security** - Requisitos de segurança, compliance (se aplicável)
- [ ] **DevOps** - Infraestrutura, custos, deployment (se aplicável)
- [ ] **Stakeholders** - Alinhamento de negócio, orçamento, timeline

---

## 12. Apêndices

### A. Glossário
| Termo | Definição |
|-------|-----------|
| | |

### B. Referências
- [Link para research, dados, benchmarks]

### C. Changelog do PRD
| Versão | Data | Autor | Mudanças |
|--------|------|-------|----------|
| {{version}} | {{timestamp}} | Product Manager Agent | Criação inicial |

---

*PRD gerado automaticamente pelo Product Manager Agent da Software Factory*
*Formato: Comprehensive/Enterprise-grade seguindo padrão IEEE 830 adaptado*