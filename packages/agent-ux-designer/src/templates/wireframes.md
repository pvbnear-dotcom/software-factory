# Wireframes - {{projectId}}

**Projeto:** {{projectId}}
**Fidelidade:** {{fidelity}}
**Data:** {{timestamp}}
**Anotações:** {{#if annotations}}Sim{{else}}Não{{/if}}

---

## Visão Geral

Este documento descreve os wireframes para os fluxos principais do projeto. Wireframes de **{{fidelity}} fidelidade** focam em estrutura, hierarquia e fluxo - não em design visual final.

### Fluxos Cobertos
{{#each flows}}
- {{this}}
{{/each}}

---

## Convenções

| Símbolo | Significado |
|---------|-------------|
| `[ ]` | Container/Seção |
| `{ }` | Componente interativo |
| `< >` | Link/Navegação |
| `# #` | Título/Heading |
| `| |` | Input/Campo |
| `🔘` | Botão primário |
| `⭘` | Botão secundário |
| `☐` | Checkbox |
| `⭘` | Radio button |
| `▼` | Dropdown/Select |
| `📷` | Imagem/Placeholder |
| `📝` | Texto/Parágrafo |
| `📋` | Lista/Tabela |

---

## Wireframes por Fluxo

{{#each wireframes}}
### {{this}}

```
[Wireframe description placeholder]
```
{{/each}}

---

## Fluxo Detalhado: Exemplo

### Tela 1: Landing Page
```
[Header]
  [Logo]                    [Nav: Home | Features | Pricing | Login] [🔘 Get Started]

[Hero Section]
  # Título Principal do Produto
  📝 Subtítulo explicando a proposta de valor em uma frase clara.
  [🔘 Começar Grátis]  [⭘ Ver Demo]

[Features Grid]
  [Card 1]  [Card 2]  [Card 3]
  📷        📷        📷
  # Feature 1   # Feature 2   # Feature 3
  📝 Desc       📝 Desc       📝 Desc
  [⭘ Saiba mais] [⭘ Saiba mais] [⭘ Saiba mais]

[Social Proof]
  # Confiado por 10.000+ empresas
  [Logos de empresas]

[Footer]
  [Links: Produto | Empresa | Recursos | Legal]
  [Social: Twitter | GitHub | LinkedIn]
  📝 © 2026 Company. All rights reserved.
```

### Tela 2: Dashboard
```
[Header]
  [Logo]  [Search]  [Notifications 🔔]  [User Menu ▼]

[Sidebar]
  [📊 Dashboard]
  [📁 Projetos]
  [👥 Equipe]
  [⚙️ Configurações]

[Main Content]
  # Dashboard
  📝 Visão geral dos seus projetos e métricas

  [Stats Row]
  [Card: Total Projetos: 12]  [Card: Ativos: 8]  [Card: Concluídos: 4]  [Card: Membros: 24]

  [Projects Table]
  | Nome | Status | Progresso | Última Atualização | Ações |
  |------|--------|-----------|-------------------|-------|
  | Projeto Alpha | 🟢 Ativo | ████████░░ 80% | 2h atrás | [⋮] |
  | Projeto Beta | 🟡 Em revisão | ██████░░░░ 60% | 1 dia | [⋮] |
  | Projeto Gamma | 🔴 Pausado | ████░░░░░░ 40% | 3 dias | [⋮] |

  [🔘 Novo Projeto]
```

---

## Estados de Tela

### Loading
```
[Skeleton Loaders]
  [░░░░░░░░░░]  # Título
  [░░░░░░░░]    📝 Texto
  [░░░░░░] [░░░░░░]  [🔘] [⭘]
```

### Empty State
```
[Centered Container]
  📷 [Ilustração vazia]
  # Nenhum projeto ainda
  📝 Comece criando seu primeiro projeto
  [🔘 Criar Projeto]
```

### Error State
```
[Alert Container - color.semantic.error]
  ⚠️ Algo deu errado
  📝 Não foi possível carregar os dados. Tente novamente.
  [🔘 Tentar Novamente]  [⭘ Contatar Suporte]
```

---

## Navegação e Fluxo

### User Flow: Criação de Projeto
```
Landing → [🔘 Get Started] → Auth (Login/Signup) → Onboarding → Dashboard → [🔘 Novo Projeto] → Wizard (3 steps) → Project Created → Project View
```

### Navegação Global
- **Header:** Logo + Nav principal + User actions
- **Sidebar:** Navegação contextual (Dashboard)
- **Breadcrumbs:** Em páginas profundas (> 2 níveis)
- **Tabs:** Em seções com sub-visões

---

## Responsividade

### Mobile (< 768px)
- Sidebar → Hamburger menu / Bottom sheet
- Grid 1 coluna
- Tabs → Scroll horizontal ou accordion
- Tables → Cards empilhados

### Tablet (768px - 1024px)
- Sidebar colapsível
- Grid 2 colunas
- Tables com scroll horizontal

### Desktop (> 1024px)
- Sidebar fixa
- Grid 3-4 colunas
- Tables completas

---

## Anotações (se habilitado)

{{#if annotations}}
### Tela 1 - Landing
1. **Hero CTA:** Botão primário deve ter foco automático no load
2. **Features:** Cards iguais altura (CSS Grid auto-rows)
3. **Footer:** Links legais obrigatórios por compliance

### Tela 2 - Dashboard
1. **Stats:** Atualização em tempo real via WebSocket
2. **Table:** Sortable, filterable, paginated (server-side)
3. **Empty:** Ilustração anima sutilmente (respecta prefers-reduced-motion)
{{/if}}

---

## Handoff para Design/Dev

### Assets Necessários
- [ ] Ilustrações empty states (SVG)
- [ ] Ícones customizados (SVG, 24x24px)
- [ ] Logos parceiros (SVG, monocromático)
- [ ] Favicons / PWA icons

### Especificações Técnicas
- **Grid:** 12 colunas, gap 24px (spacing.6)
- **Container max-width:** 1280px (breakpoint.xl)
- **Breakpoints:** Conforme design tokens
- **Z-index:** Conforme design tokens

### Acessibilidade
- [ ] Skip link "Pular para conteúdo principal"
- [ ] Headings hierárquicos (h1 → h2 → h3)
- [ ] Labels em todos inputs
- [ ] Focus visible em todos interativos
- [ ] ARIA labels onde necessário
- [ ] Contraste validado

---

## Próximos Passos

1. **Review** com stakeholders
2. **Validação** de usabilidade (5 usuários)
3. **Iteração** baseada em feedback
4. **Handoff** para UI Design (high-fidelity mockups)
5. **Especificação** de componentes para Dev

---

*Wireframes gerados automaticamente pelo UX Designer Agent da Software Factory*
*Para high-fidelity mockups, consulte Figma: [link]*