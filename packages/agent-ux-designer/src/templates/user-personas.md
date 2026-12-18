# User Personas - {{projectId}}

**Projeto:** {{projectId}}
**Data:** {{timestamp}}
**Versão:** 1.0.0
**Status:** Draft
**Baseado em:** {{researchReference || "UX Research Report"}}

---

## Visão Geral

Este documento define as personas primárias e secundárias para o produto, baseadas em pesquisa qualitativa e quantitativa.

### Metodologia
- **Entrevistas:** {{interviewCount || "N/A"}} usuários
- **Surveys:** {{surveyCount || "N/A"}} respostas
- **Analytics:** {{analyticsPeriod || "N/A"}} de dados
- **Stakeholder Workshops:** {{workshopCount || "N/A"}}

---

## Personas Primárias

{{#each personas}}
### {{name}} (Primária)

> "{{quote}}"

#### Demografia
| Atributo | Detalhe |
|----------|---------|
| **Idade** | {{age}} |
| **Ocupação** | {{occupation}} |
| **Empresa/Tamanho** | {{company}} |
| **Localização** | {{location}} |
| **Tecnologia** | {{techSavviness || "Intermediário"}} |
| **Dispositivos** | {{devices || "Desktop, Mobile"}} |

#### Contexto de Uso
- **Frequência:** {{frequency || "Diária"}}
- **Horário típico:** {{typicalTime || "Horário comercial"}}
- **Ambiente:** {{environment || "Escritório / Home Office"}}
- **Objetivo principal:** {{primaryGoal}}
- **Maior frustração:** {{biggestFrustration}}

#### Comportamentos
{{#each behaviors}}
- {{this}}
{{/each}}

#### Necessidades
{{#each needs}}
- **{{category}}:** {{description}}
{{/each}}

#### Dores (Pain Points)
{{#each painPoints}}
- **{{area}}:** {{description}} (Severidade: {{severity}})
{{/each}}

#### Jornada Atual
```mermaid
journey
    title Jornada da {{name}}
    section Descoberta
      Busca solução: 3: {{name}}
      Avalia opções: 4: {{name}}
    section Onboarding
      Cadastro: 3: {{name}}
      Primeiro uso: 5: {{name}}
    section Uso Contínuo
      Tarefa rotina: 4: {{name}}
      Problema: 2: {{name}}
      Suporte: 3: {{name}}
```

#### Critérios de Sucesso
| Métrica | Atual | Target |
|---------|-------|--------|
| {{metric1}} | {{current1}} | {{target1}} |
| {{metric2}} | {{current2}} | {{target2}} |

#### Cenários de Uso (Use Cases)
| Cenário | Frequência | Prioridade | Complexidade |
|---------|------------|------------|--------------|
| {{scenario1}} | {{freq1}} | {{pri1}} | {{complex1}} |
| {{scenario2}} | {{freq2}} | {{pri2}} | {{complex2}} |

---
{{/each}}

---

## Personas Secundárias

{{#each secondaryPersonas}}
### {{name}} (Secundária)

> "{{quote}}"

#### Perfil Rápido
- **Role:** {{role}}
- **Objetivo:** {{goal}}
- **Frequência:** {{frequency}}
- **Necessidade chave:** {{keyNeed}}
- **Dor principal:** {{mainPain}}

#### Diferenças da Primária
{{differences}}

---
{{/each}}

---

## Anti-Personas (Quem NÃO é nosso usuário)

| Anti-Persona | Por que não | Como evitar atrair |
|--------------|-------------|-------------------|
| {{anti1.name}} | {{anti1.reason}} | {{anti1.avoid}} |
| {{anti2.name}} | {{anti2.reason}} | {{anti2.avoid}} |

---

## Mapa de Empatia Consolidado

### {{personas[0].name}}
| Pensa e Sente | Ouve | Vê | Fala e Faz |
|---------------|------|-----|------------|
| {{empathy1.thinks}} | {{empathy1.hears}} | {{empathy1.sees}} | {{empathy1.says}} |

### {{personas[1].name}}
| Pensa e Sente | Ouve | Vê | Fala e Faz |
|---------------|------|-----|------------|
| {{empathy2.thinks}} | {{empathy2.hears}} | {{empathy2.sees}} | {{empathy2.says}} |

---

## Jobs to be Done (JTBD)

| Job | Persona | Contexto | Resultado Esperado | Prioridade |
|-----|---------|----------|-------------------|------------|
| {{jtbd1.job}} | {{jtbd1.persona}} | {{jtbd1.context}} | {{jtbd1.outcome}} | {{jtbd1.priority}} |
| {{jtbd2.job}} | {{jtbd2.persona}} | {{jtbd2.context}} | {{jtbd2.outcome}} | {{jtbd2.priority}} |

---

## Validação

### Hipóteses Testadas
| Hipótese | Método | Resultado | Confiança |
|----------|--------|-----------|-----------|
| {{hypothesis1}} | {{method1}} | {{result1}} | {{confidence1}} |
| {{hypothesis2}} | {{method2}} | {{result2}} | {{confidence2}} |

### Próximas Validações
- [ ] Usability testing com 5 usuários por persona
- [ ] A/B test de onboarding personalizado por persona
- [ ] Survey NPS segmentado por persona

---

## Referências

- [UX Research Report](ux-research-report-{{projectId}}.md)
- [User Flows](user-flow-{{projectId}}.md)
- [Journey Maps](journey-map-{{projectId}}.md)
- [Raw Data]({{rawDataLink || "N/A"}})

---

*Personas geradas automaticamente pelo UX Designer Agent da Software Factory*
*Revisar a cada release major ou mudança significativa de mercado*
*Próxima revisão: {{nextReview || "Em 6 meses"}}*