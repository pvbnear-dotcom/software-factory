# User Flow - {{projectId}}

**Projeto:** {{projectId}}
**Data:** {{timestamp}}
**Versão:** 1.0.0

---

## Visão Geral

Este documento mapeia os fluxos de usuário principais do sistema, identificando pontos de decisão, ações do sistema e oportunidades de melhoria.

### Escopo
{{#each scope}}
- {{this}}
{{/each}}

---

## Fluxo Principal: {{details.primaryFlow || "Onboarding → Core Value"}}

### Diagrama (Mermaid)

```mermaid
flowchart TD
    A[Entrada: Landing Page] --> B{Autenticado?}
    B -->|Não| C[Login / Cadastro]
    B -->|Sim| D[Dashboard]
    C --> E{Sucesso?}
    E -->|Sim| F[Onboarding]
    E -->|Não| G[Erro → Retry]
    F --> H{Completo?}
    H -->|Sim| D
    H -->|Não| I[Pular Onboarding]
    I --> D
    D --> J[Ação Principal: {{details.coreAction || "Criar Projeto"}}]
    J --> K{Sucesso?}
    K -->|Sim| L[Sucesso → Empty State Preenchido]
    K -->|Não| M[Erro → Recuperação]
    L --> N[Engajamento Contínuo]
    M --> J
```

### Passos Detalhados

| Etapa | Tela | Ação do Usuário | Ação do Sistema | Decisão | Próxima Etapa |
|-------|------|-----------------|-----------------|---------|---------------|
| 1 | Landing | Clica "Começar" | Redirect auth | - | 2 |
| 2 | Auth | Preenche credentials | Valida, cria session | Sucesso/Falha | 3/2 |
| 3 | Onboarding | Preenche perfil | Salva preferências | Completa/Pula | 4 |
| 4 | Dashboard | Clica "Novo" | Abre wizard | - | 5 |
| 5 | Wizard Step 1 | Preenche básicos | Valida, salva draft | Válido/Inválido | 6/5 |
| 6 | Wizard Step 2 | Configura avançado | Salva draft | Válido/Inválido | 7/6 |
| 7 | Wizard Step 3 | Confirma | Cria recurso | Sucesso/Falha | 8/7 |
| 8 | Success | Visualiza | Mostra empty state preenchido | - | 9 |
| 9 | Core Feature | Usa feature | Processa ação | - | Loop |

---

## Fluxos Alternativos

### Fluxo: Recuperação de Senha
```mermaid
flowchart LR
    A[Login] --> B[Esqueci senha]
    B --> C[Informa email]
    C --> D{Email válido?}
    D -->|Sim| E[Envia link]
    D -->|Não| F[Erro inline]
    E --> G[Verifica email]
    G --> H[Clica link]
    H --> I[Nova senha]
    I --> J{Valida?}
    J -->|Sim| K[Sucesso → Login]
    J -->|Não| I
```

### Fluxo: Convite de Membro
```mermaid
flowchart LR
    A[Dashboard] --> B[Configurações → Equipe]
    B --> C[Convidar membro]
    C --> D[Preenche email + role]
    D --> E{Envia convite]
    E --> F[Email enviado]
    F --> G[Membro clica]
    G --> H[Aceita/Recusa]
    H -->|Aceita| I[Onboarding membro]
    H -->|Recusa| J[Notifica owner]
```

---

## Pontos de Dor Identificados

| Fluxo | Etapa | Problema | Impacto | Sugestão |
|-------|-------|----------|---------|----------|
| Onboarding | Step 2 | Muitos campos opcionais | Abandono 30% | Progressive disclosure |
| Wizard | Step 3 | Validação só no submit | Frustração | Validação inline |
| Dashboard | Empty state | CTA pouco visível | Baixa ativação | Destacar CTA principal |

---

## Métricas de Sucesso

| Métrica | Atual | Meta | Instrumentação |
|---------|-------|------|----------------|
| Taxa conclusão onboarding | 65% | 85% | Mixpanel/Amplitude |
| Time-to-value (primeiro projeto) | 12 min | 5 min | Custom event |
| Taxa ativação (7 dias) | 40% | 60% | Cohort analysis |
| Drop-off no wizard | Step 2: 25% | < 10% | Funnel analysis |

---

## Oportunidades de Melhoria

### Quick Wins (1-2 sprints)
1. **Validação inline** no wizard - reduz erros de submissão
2. **Progress indicator** visual no onboarding - aumenta conclusão
3. **Smart defaults** baseados em role/empresa - reduz campos

### Médio Prazo (1-2 meses)
1. **Onboarding personalizado** por persona - aumenta relevância
2. **Guided tour** interativo no primeiro acesso - reduz learning curve
3. **Empty states acionáveis** com templates - acelera time-to-value

### Longo Prazo (3+ meses)
1. **AI-assisted setup** - configuração automática baseada em objetivos
2. **Adaptive onboarding** - ajusta fluxo baseado em comportamento
3. **Predictive suggestions** - antecipa próximas ações

---

## Validação

### Testes de Usabilidade
- [ ] 5 usuários representantes por persona
- [ ] Tarefas: "Crie seu primeiro projeto", "Convide um colega"
- [ ] Métricas: tempo, erros, satisfação (SUS), completude

### A/B Tests Planejados
| Hipótese | Variável | Métrica | Duração |
|----------|----------|---------|---------|
| Progress bar aumenta conclusão | Onboarding com/sem progress | Completion rate | 2 semanas |
| Social proof no landing aumenta signup | Depoimentos vs features | Signup rate | 3 semanas |

---

## Referências

- [Wireframes](wireframes-{{projectId}}.md)
- [Design System Spec](design-system-spec-{{projectId}}.md)
- [Personas](user-personas-{{projectId}}.json)
- [JTBD](jobs-to-be-done-{{projectId}}.md)

---

*User Flow gerado automaticamente pelo UX Designer Agent da Software Factory*
*Para diagramas editáveis, consulte Figma: [link]*