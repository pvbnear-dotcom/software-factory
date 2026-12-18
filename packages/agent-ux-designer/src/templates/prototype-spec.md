# Especificação de Protótipo - {{projectId}}

**Projeto:** {{projectId}}
**Ferramenta:** {{tool || "Figma"}}
**Data:** {{timestamp}}
**Versão:** 1.0.0

---

## Visão Geral

Este documento especifica o protótipo interativo para validação de usabilidade e handoff para desenvolvimento.

### Objetivos do Protótipo
{{#each prototypeSpec.objectives}}
- {{this}}
{{/each}}

### Escopo
{{#each flows}}
- **{{this}}** - [Descrição do fluxo]
{{/each}}

---

## Estrutura do Protótipo

### Páginas/Telas
| # | Nome | Descrição | Fluxo | Status |
|---|------|-----------|-------|--------|
{{#each prototypeSpec.screens}}
| {{@index}} | {{name}} | {{description}} | {{flow}} | {{status}} |
{{/each}}

### Componentes Interativos
| Componente | Estados | Interações | Notas |
|------------|---------|------------|-------|
{{#each prototypeSpec.components}}
| {{name}} | {{states}} | {{interactions}} | {{notes}} |
{{/each}}

---

## Fluxos de Navegação

### Fluxo Principal: {{flows[0] || "Core Flow"}}
```mermaid
flowchart LR
    A[Tela 1: {{prototypeSpec.screens[0]?.name || "Landing"}}] --> B[Tela 2: {{prototypeSpec.screens[1]?.name || "Auth"}}]
    B --> C[Tela 3: {{prototypeSpec.screens[2]?.name || "Onboarding"}}]
    C --> D[Tela 4: {{prototypeSpec.screens[3]?.name || "Dashboard"}}]
    D --> E[Tela 5: {{prototypeSpec.screens[4]?.name || "Core Feature"}}]
    E --> F[Tela 6: {{prototypeSpec.screens[5]?.name || "Success"}}]
```

### Fluxos Alternativos
{{#each prototypeSpec.alternativeFlows}}
#### {{name}}
```mermaid
flowchart LR
    {{mermaid}}
```
{{/each}}

---

## Especificação de Interações

### Transições
| De | Para | Trigger | Animação | Duração | Easing |
|----|------|---------|----------|---------|--------|
{{#each prototypeSpec.transitions}}
| {{from}} | {{to}} | {{trigger}} | {{animation}} | {{duration}} | {{easing}} |
{{/each}}

### Micro-interações
| Elemento | Trigger | Feedback | Duração |
|----------|---------|----------|---------|
{{#each prototypeSpec.microInteractions}}
| {{element}} | {{trigger}} | {{feedback}} | {{duration}} |
{{/each}}

### Gestos Mobile (se aplicável)
| Gestos | Ação | Tela |
|--------|------|------|
| Swipe left | Delete/Archive | List items |
| Pull down | Refresh | Feed/List |
| Pinch | Zoom | Images/Maps |
| Long press | Context menu | Anywhere |

---

## Estados de Tela

### Por Tela
{{#each prototypeSpec.screenStates}}
#### {{screen}}
| Estado | Descrição | Visual |
|--------|-----------|--------|
{{#each states}}
| {{name}} | {{description}} | {{visual}} |
{{/each}}
{{/each}}

---

## Dados de Teste (Mock Data)

### Cenários de Teste
| Cenário | Dados | Resultado Esperado |
|---------|-------|-------------------|
| Usuário novo | Empty state | Onboarding flow |
| Usuário com dados | 10 projetos, 50 tasks | Dashboard populado |
| Usuário power | 100+ projetos, filtros | Performance test |
| Erro de rede | Offline/500 | Error states |
| Acessibilidade | Screen reader + keyboard | A11y validation |

### Dados por Entidade
```json
{
  "user": {
    "id": "usr_123",
    "name": "Paula Product Manager",
    "email": "paula@startup.io",
    "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=paula",
    "role": "admin",
    "preferences": { "theme": "system", "density": "comfortable" }
  },
  "projects": [
    { "id": "prj_1", "name": "Q1 Roadmap", "status": "active", "progress": 65, "items": 12 },
    { "id": "prj_2", "name": "Mobile App Redesign", "status": "planning", "progress": 10, "items": 8 }
  ],
  "items": [
    { "id": "itm_1", "title": "User Authentication", "type": "feature", "status": "done", "projectId": "prj_1" },
    { "id": "itm_2", "title": "Payment Integration", "type": "feature", "status": "in-progress", "projectId": "prj_1" }
  ]
}
```

---

## Validação de Usabilidade

### Tarefas de Teste
| # | Tarefa | Critério de Sucesso | Tempo Alvo |
|---|--------|---------------------|------------|
| 1 | Criar conta e workspace | Chega no dashboard | < 3 min |
| 2 | Criar primeiro roadmap | Roadmap visível com 3 itens | < 5 min |
| 3 | Convidar membro | Convite enviado | < 1 min |
| 4 | Filtrar por status | Lista filtrada corretamente | < 30 seg |
| 5 | Exportar roadmap PDF | Download inicia | < 10 seg |

### Métricas de Coleta
- **Task Success Rate** (binário: completou/não)
- **Time on Task** (segundos)
- **Error Count** (quantidade)
- **SUS Score** (pós-teste, 10 perguntas)
- **NPS** (pós-teste, 0-10)
- **Qualitative** (think-aloud, observações)

### Script de Teste
```
1. BOAS-VINDAS (2 min)
   - Apresentação, consentimento, gravação
   - "Não estamos testando você, estamos testando o protótipo"

2. TAREFAS (20 min)
   - Para cada tarefa: "Tente fazer X"
   - Observar: hesitações, erros, workarounds, comentários
   - Não ajudar a menos que trave completamente

3. PÓS-TESTE (5 min)
   - SUS questionnaire
   - NPS + "Por que essa nota?"
   - "O que mais gostou? O que mais frustrou?"
   - "Se tivesse varinha mágica, o que mudaria?"

4. ENCERRAMENTO (1 min)
   - Agradecimento, incentivo, próximos passos
```

---

## Handoff para Desenvolvimento

### Assets Entregues
- [ ] Figma file organizado (pages: Flows, Components, Styles, Assets)
- [ ] Design tokens exportados (JSON, CSS vars, TS types)
- [ ] Component specs (link para cada componente no Figma)
- [ ] Prototype link (com comentários de navegação)
- [ ] Icon set (SVG, 24x24, stroke 2px)
- [ ] Illustrations (SVG, otimizadas)
- [ ] Fonts (WOFF2, subset se possível)

### Anotações para Dev
| Componente | Nota Técnica | Prioridade |
|------------|--------------|------------|
| Button | Use design tokens para cores, não hardcoded | 🔴 Alta |
| Modal | Focus trap obrigatório, ESC para fechar | 🔴 Alta |
| Table | Virtualização para >100 rows | 🟠 Média |
| Form | Validação inline + submit, react-hook-form | 🔴 Alta |
| Toast | Portal no root, auto-dismiss 5s | 🟢 Baixa |

### Breakpoints Testados
- [ ] 375px (iPhone SE)
- [ ] 390px (iPhone 12/13/14)
- [ ] 768px (iPad)
- [ ] 1024px (Desktop small)
- [ ] 1440px (Desktop standard)
- [ ] 1920px (Desktop large)

### Acessibilidade Validada
- [ ] Navegação teclado completa
- [ ] Focus order lógico
- [ ] ARIA labels onde necessário
- [ ] Contraste AA em todos estados
- [ ] Screen reader testado (NVDA/VoiceOver)
- [ ] Reduced motion respeitado

---

## Controle de Versão

| Versão | Data | Autor | Mudanças | Link Figma |
|--------|------|-------|----------|------------|
| 1.0.0 | {{timestamp}} | UX Designer | Criação inicial | [link] |

---

## Próximos Passos

1. **Usability Testing** - Recrutar 5 usuários, executar script
2. **Iteração** - Corrigir issues críticos encontrados
3. **Design Review** - Apresentar para stakeholders
4. **Dev Handoff Meeting** - Walkthrough com Tech Lead + Devs
5. **Implementation Tracking** - Acompanhar fidelidade no Storybook

---

*Especificação gerada automaticamente pelo UX Designer Agent da Software Factory*
*Figma: [link do arquivo] | Prototype: [link do prototype]*