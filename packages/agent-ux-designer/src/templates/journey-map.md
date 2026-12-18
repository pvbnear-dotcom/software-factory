# Journey Map - {{projectId}}

**Projeto:** {{projectId}}
**Persona Principal:** {{details.primaryPersona || "Product Manager Paula"}}
**Data:** {{timestamp}}
**Versão:** 1.0.0

---

## Visão Geral

Este Journey Map ilustra a experiência end-to-end da **{{details.primaryPersona || "Persona Principal"}}** ao interagir com o produto, desde a descoberta até a advocacia.

### Persona

| Atributo | Detalhe |
|----------|---------|
| **Nome** | {{details.primaryPersona || "Product Manager Paula"}} |
| **Role** | Product Manager em startup B2B SaaS (50-200 pessoas) |
| **Objetivo** | Organizar roadmap, alinhar stakeholders, entregar valor |
| **Dores** | Ferramentas fragmentadas, falta de visibilidade, comunicação ruidosa |
| **Tecnologia** | Confortável com ferramentas modernas, usa Mac, mobile heavy |
| **Contexto** | Trabalho híbrido, reuniões frequentes, decisões rápidas |

---

## Fases da Jornada

```mermaid
journey
    title Jornada da Paula - Product Manager
    section Descoberta
      Busca solução: 3: Paula
      Compara opções: 4: Paula
      Teste gratuito: 5: Paula
    section Onboarding
      Cadastro: 4: Paula
      Configuração inicial: 3: Paula
      Primeiro projeto: 5: Paula
    section Adoção
      Uso diário: 5: Paula
      Convida equipe: 4: Paula
      Integra ferramentas: 3: Paula
    section Retenção
      Valor percebido: 5: Paula
      Renova assinatura: 4: Paula
      Recomenda: 5: Paula
```

---

## Detalhamento por Fase

### 1. DESCOBERTA 🔍

**Objetivo:** Encontrar ferramenta que resolva dor de roadmap fragmentado

| Etapa | Atividade | Pensamentos | Sentimentos | Touchpoints | Oportunidades |
|-------|-----------|-------------|-------------|-------------|---------------|
| 1.1 | Busca no Google "roadmap tool for PMs" | "Preciso de algo visual, não planilha" | 😐 Neutro | Google, Capterra, G2 | SEO content, comparison pages |
| 1.2 | Vê anúncio no LinkedIn | "Parece focado em PMs, não genérico" | 🙂 Interessado | LinkedIn Ads | Targeted ads para PMs |
| 1.3 | Acessa site, vê demo video | "Gostei da drag-and-drop, clean UI" | 😊 Positivo | Landing page, YouTube | Video demo proeminente |
| 1.4 | Compara 3 ferramentas | "Essa tem integração Jira nativa" | 🤔 Avaliando | Comparison blog, reviews | Comparison table honesta |
| 1.5 | Inicia trial 14 dias | "Vou testar com meu time real" | 😃 Otimista | CTA "Start Free Trial" | Frictionless signup |

**KPIs:** CTR ads, bounce rate landing, trial start rate
**Metas:** Trial start > 15% dos visitantes qualificados

---

### 2. ONBOARDING 🚀

**Objetivo:** Configurar workspace e criar primeiro roadmap valioso

| Etapa | Atividade | Pensamentos | Sentimentos | Touchpoints | Oportunidades |
|-------|-----------|-------------|-------------|-------------|---------------|
| 2.1 | Cadastro (email/SSO) | "SSO com Google seria ideal" | 😐 Neutro | Auth page | SSO Google/GitHub/Slack |
| 2.2 | Wizard: Nome workspace | "Nome da empresa ou squad?" | 🙂 Claro | Wizard step 1 | Sugestão baseada no email |
| 2.3 | Wizard: Integrações | "Jira e Slack são obrigatórios" | 😃 Empolgado | Wizard step 2 | Auto-detect integrações |
| 2.4 | Wizard: Convida time | "Vou chamar meu Tech Lead" | 🙂 Social | Wizard step 3 | Bulk invite via CSV |
| 2.5 | Cria primeiro roadmap | "Template 'Quarterly Planning'?" | 🤔 Inseguro | Empty state + templates | Templates por metodologia |
| 2.6 | Adiciona primeiras iniciativas | "Drag-drop funciona bem!" | 😊 Satisfeito | Roadmap view | Keyboard shortcuts |
| 2.7 | Compartilha com stakeholder | "Link público ou convite?" | 🙂 Compartilhando | Share modal | View-only links com expiry |

**KPIs:** Time-to-first-value, onboarding completion, template usage
**Metas:** TTFV < 10 min, completion > 80%

---

### 3. ADOÇÃO 📈

**Objetivo:** Integrar na rotina diária da equipe

#### 3.1 Semana 1: Exploração
| Atividade | Frequência | Dor/Prazer | Melhoria |
|-----------|------------|------------|----------|
| Cria/edita roadmap | Diário | 😊 Prazer | - |
| Reunião planning com tool | 2-3x/semana | 😐 Neutro | Modo apresentação |
| Atualiza status tickets | Diário | 😟 Dor | Sync bidirecional Jira |
| Convida mais pessoas | 1x | 🙂 Social | - |

#### 3.2 Semana 2-4: Rotina
| Atividade | Frequência | Dor/Prazer | Melhoria |
|-----------|------------|------------|----------|
| Standup com roadmap aberto | Diário | 😊 Prazer | View otimizada mobile |
| Review semanal stakeholders | 1x/semana | 😟 Dor (prep manual) | Auto-generate slides |
| Ajusta prioridades | 2-3x/semana | 🙂 Controle | Bulk edit |
| Responde comentários | Diário | 😐 Neutro | Notificações inteligentes |

#### 3.3 Mês 2+: Poder
| Atividade | Frequência | Dor/Prazer | Melhoria |
|-----------|------------|------------|----------|
| Roadmap planning trimestral | 1x/trimestre | 😟 Dor (complexo) | Wizard planning |
| Dependency mapping | Contínuo | 😟 Dor (manual) | Auto-suggest deps |
| Capacity planning | Mensal | 😟 Dor (fora da tool) | Integration com Jira/GitHub |
| Reporting executivo | Mensal | 😟 Dor (manual) | One-click reports |

**KPIs:** DAU/MAU, feature adoption, NPS, support tickets
**Metas:** DAU/MAU > 60%, NPS > 50

---

### 4. RETENÇÃO 🔄

**Objetivo:** Renovação e expansão

| Etapa | Atividade | Pensamentos | Sentimentos | Touchpoints | Oportunidades |
|-------|-----------|-------------|-------------|-------------|---------------|
| 4.1 | Recebe email renovação (30 dias) | "Vale a pena? Time usa?" | 🤔 Avaliando | Email, in-app banner | Usage report automático |
| 4.2 | Analisa usage report | "80% do time ativo, ROI claro" | 😊 Confiante | Dashboard admin | ROI calculator |
| 4.3 | Renova (self-serve ou sales) | "Fácil renovar, sem friction" | 😃 Aliviado | Billing portal | Auto-renew default |
| 4.4 | Expande plano (mais seats) | "Time cresceu, precisamos mais" | 😃 Crescimento | Upgrade flow | Volume discounts |
| 4.5 | Indica para peers | "Melhor tool que usei" | 😍 Advocacia | Referral program, review sites | Referral rewards |

**KPIs:** Renewal rate, expansion revenue, referral rate, NPS
**Metas:** Renewal > 90%, expansion > 20%, referral > 10%

---

## Mapa de Empatia por Fase

| Fase | O que PENSA | O que SENTE | O que FALA | O que FAZ |
|------|-------------|-------------|------------|-----------|
| Descoberta | "Será que resolve minha dor?" | Curiosa, cética | "Vou testar" | Busca, compara, trial |
| Onboarding | "É fácil configurar?" | Ansiosa → aliviada | "Convidei o time" | Configura, cria, compartilha |
| Adoção | "Isso economiza tempo?" | Frustrada → empoderada | "Olha como ficou bom" | Usa diário, ensina time |
| Retenção | "Vale o investimento?" | Confiante → leal | "Recomendo pra todos" | Renova, expande, indica |

---

## Momentos da Verdade (Moment of Truth)

| Momento | Fase | Crítico? | Se Falhar | Se Sucessar |
|---------|------|----------|-----------|-------------|
| Primeiro roadmap criado | Onboarding | 🔴 SIM | Abandona trial | Hook - vê valor imediato |
| Primeira sync Jira | Adoção | 🔴 SIM | Perde confiança | Automação = magia |
| Stakeholder vê roadmap | Adoção | 🟠 ALTO | "Planilha era melhor" | "Uau, que clareza" |
| Renovação | Retenção | 🔴 SIM | Churn | Renovação + expansão |

---

## Ideias de Melhoria por Fase

### Descoberta
- [ ] Interactive demo no site (sem cadastro)
- [ ] Calculator de ROI na landing
- [ ] Case studies por indústria/tamanho

### Onboarding
- [ ] "Import from Jira/Excel" no wizard
- [ ] Video walkthrough contextual (Loom-style)
- [ ] Checklist de setup com progress

### Adoção
- [ ] "Modo Apresentação" fullscreen para reviews
- [ ] Slack bot: "/roadmap status" → post no canal
- [ ] Weekly digest email automático para stakeholders

### Retenção
- [ ] Quarterly Business Review template
- [ ] Health score no admin dashboard
- [ ] Customer success check-in automático (low usage)

---

## Métricas Norte (North Star Metrics)

| Métrica | Definição | Target |
|---------|-----------|--------|
| **Weekly Active Teams** | Teams com ≥3 membros ativos/semana | > 10k |
| **Roadmaps Shared Externally** | Roadmaps com link público/stakeholder | > 50% |
| **Jira Sync Success Rate** | Tickets sincronizados sem erro/semana | > 99% |
| **Time to Roadmap** | Trial start → primeiro roadmap compartilhado | < 15 min |

---

## Referências

- [User Flows](user-flow-{{projectId}}.md)
- [Personas Detalhadas](user-personas-{{projectId}}.json)
- [Wireframes](wireframes-{{projectId}}.md)
- [Jobs to be Done](jobs-to-be-done-{{projectId}}.md)

---

*Journey Map gerado automaticamente pelo UX Designer Agent da Software Factory*
*Baseado em pesquisa qualitativa + dados quantitativos de produto*