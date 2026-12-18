# Especificação do Design System

**Projeto:** {{projectId}}
**Versão:** 1.0.0
**Data:** {{timestamp}}
**Status:** Draft

---

## Visão Geral

Este documento define as especificações do Design System para o projeto **{{projectId}}**. O objetivo é garantir consistência visual, acessibilidade e eficiência no desenvolvimento.

---

## Princípios de Design

1. **Consistência** - Padrões unificados em toda a aplicação
2. **Acessibilidade** - WCAG 2.1 AA como baseline
3. **Flexibilidade** - Tokens permitem temas e customização
4. **Performance** - CSS-in-JS otimizado, zero runtime overhead
5. **Developer Experience** - APIs intuitivas, TypeScript first

---

## Design Tokens

### Cores

#### Brand
| Token | Valor | Uso |
|-------|-------|-----|
| `color.brand.primary` | `{{tokens.color.brand.primary}}` | Ações primárias, links, marca |
| `color.brand.secondary` | `{{tokens.color.brand.secondary}}` | Ações secundárias, destaques |
| `color.brand.tertiary` | `{{tokens.color.brand.tertiary}}` | Ações terciárias, badges |

#### Neutros
| Token | Valor | Uso |
|-------|-------|-----|
| `color.neutral.0` - `color.neutral.950` | Escala completa | Texto, backgrounds, bordas |

#### Semânticas
| Token | Valor | Uso |
|-------|-------|-----|
| `color.semantic.success` | `{{tokens.color.semantic.success}}` | Sucesso, confirmações |
| `color.semantic.warning` | `{{tokens.color.semantic.warning}}` | Alertas, atenção |
| `color.semantic.error` | `{{tokens.color.semantic.error}}` | Erros, destrutivo |
| `color.semantic.info` | `{{tokens.color.semantic.info}}` | Informativo, ajuda |

---

### Tipografia

#### Famílias
- **Sans:** `{{tokens.typography.fontFamily.sans}}`
- **Mono:** `{{tokens.typography.fontFamily.mono}}`

#### Escala
| Token | Valor | Uso |
|-------|-------|-----|
| `typography.fontSize.xs` | `{{tokens.typography.fontSize.xs}}` | Labels, captions |
| `typography.fontSize.sm` | `{{tokens.typography.fontSize.sm}}` | Body small, inputs |
| `typography.fontSize.base` | `{{tokens.typography.fontSize.base}}` | Body padrão |
| `typography.fontSize.lg` | `{{tokens.typography.fontSize.lg}}` | Subtítulos |
| `typography.fontSize.xl` | `{{tokens.typography.fontSize.xl}}` | Títulos de seção |
| `typography.fontSize.2xl` | `{{tokens.typography.fontSize.2xl}}` | Títulos de página |
| `typography.fontSize.3xl` | `{{tokens.typography.fontSize.3xl}}` | Hero, display |
| `typography.fontSize.4xl` | `{{tokens.typography.fontSize.4xl}}` | Marketing, landing |

#### Pesos
| Token | Valor |
|-------|-------|
| `typography.fontWeight.normal` | `{{tokens.typography.fontWeight.normal}}` |
| `typography.fontWeight.medium` | `{{tokens.typography.fontWeight.medium}}` |
| `typography.fontWeight.semibold` | `{{tokens.typography.fontWeight.semibold}}` |
| `typography.fontWeight.bold` | `{{tokens.typography.fontWeight.bold}}` |

#### Alturas de Linha
| Token | Valor |
|-------|-------|
| `typography.lineHeight.tight` | `{{tokens.typography.lineHeight.tight}}` |
| `typography.lineHeight.normal` | `{{tokens.typography.lineHeight.normal}}` |
| `typography.lineHeight.relaxed` | `{{tokens.typography.lineHeight.relaxed}}` |

---

### Espaçamento

| Token | Valor | Uso |
|-------|-------|-----|
| `spacing.0` | `{{tokens.spacing.0}}` | Reset |
| `spacing.1` | `{{tokens.spacing.1}}` | Micro (4px) |
| `spacing.2` | `{{tokens.spacing.2}}` | Pequeno (8px) |
| `spacing.3` | `{{tokens.spacing.3}}` | Médio (12px) |
| `spacing.4` | `{{tokens.spacing.4}}` | Base (16px) |
| `spacing.5` | `{{tokens.spacing.5}}` | Grande (20px) |
| `spacing.6` | `{{tokens.spacing.6}}` | Extra grande (24px) |
| `spacing.8` | `{{tokens.spacing.8}}` | Seção (32px) |
| `spacing.10` | `{{tokens.spacing.10}}` | Layout (40px) |
| `spacing.12` | `{{tokens.spacing.12}}` | Hero (48px) |

---

### Border Radius

| Token | Valor |
|-------|-------|
| `borderRadius.none` | `{{tokens.borderRadius.none}}` |
| `borderRadius.sm` | `{{tokens.borderRadius.sm}}` |
| `borderRadius.md` | `{{tokens.borderRadius.md}}` |
| `borderRadius.lg` | `{{tokens.borderRadius.lg}}` |
| `borderRadius.xl` | `{{tokens.borderRadius.xl}}` |
| `borderRadius.2xl` | `{{tokens.borderRadius.2xl}}` |
| `borderRadius.full` | `{{tokens.borderRadius.full}}` |

---

### Sombras

| Token | Valor |
|-------|-------|
| `shadows.sm` | `{{tokens.shadows.sm}}` |
| `shadows.md` | `{{tokens.shadows.md}}` |
| `shadows.lg` | `{{tokens.shadows.lg}}` |
| `shadows.xl` | `{{tokens.shadows.xl}}` |

---

### Motion

#### Duração
| Token | Valor |
|-------|-------|
| `motion.duration.fast` | `{{tokens.motion.duration.fast}}` |
| `motion.duration.normal` | `{{tokens.motion.duration.normal}}` |
| `motion.duration.slow` | `{{tokens.motion.duration.slow}}` |

#### Easing
| Token | Valor |
|-------|-------|
| `motion.easing.easeIn` | `{{tokens.motion.easing.easeIn}}` |
| `motion.easing.easeOut` | `{{tokens.motion.easing.easeOut}}` |
| `motion.easing.easeInOut` | `{{tokens.motion.easing.easeInOut}}` |

---

### Breakpoints

| Token | Valor | Dispositivo |
|-------|-------|-------------|
| `breakpoints.sm` | `{{tokens.breakpoints.sm}}` | Mobile grande |
| `breakpoints.md` | `{{tokens.breakpoints.md}}` | Tablet |
| `breakpoints.lg` | `{{tokens.breakpoints.lg}}` | Desktop |
| `breakpoints.xl` | `{{tokens.breakpoints.xl}}` | Desktop grande |
| `breakpoints.2xl` | `{{tokens.breakpoints.2xl}}` | Ultra wide |

---

### Z-Index

| Token | Valor | Uso |
|-------|-------|-----|
| `zIndex.hide` | `{{tokens.zIndex.hide}}` | Escondido |
| `zIndex.base` | `{{tokens.zIndex.base}}` | Base |
| `zIndex.dropdown` | `{{tokens.zIndex.dropdown}}` | Dropdowns |
| `zIndex.sticky` | `{{tokens.zIndex.sticky}}` | Sticky headers |
| `zIndex.modal` | `{{tokens.zIndex.modal}}` | Modais |
| `zIndex.popover` | `{{tokens.zIndex.popover}}` | Popovers |
| `zIndex.tooltip` | `{{tokens.zIndex.tooltip}}` | Tooltips |

---

## Componentes Fundamentais

### Button
- **Variants:** primary, secondary, outline, ghost, destructive
- **Sizes:** sm, md, lg
- **States:** default, hover, focus, active, disabled, loading

### Input
- **Types:** text, email, password, number, search
- **Sizes:** sm, md, lg
- **States:** default, hover, focus, error, disabled, readonly

### Card
- **Variants:** elevated, outlined, filled
- **Sections:** header, content, footer

### Modal
- **Sizes:** sm, md, lg, xl, full
- **Behavior:** focus trap, escape to close, backdrop click

### Toast/Notification
- **Types:** success, error, warning, info
- **Positions:** top-right, top-left, bottom-right, bottom-left

---

## Acessibilidade

### Contraste Mínimo
- Texto normal: 4.5:1
- Texto grande (18px+): 3:1
- Elementos UI: 3:1

### Navegação por Teclado
- Tab order lógico
- Focus visível em todos os elementos interativos
- Skip links para conteúdo principal
- Escape para fechar modais/dropdowns

### Leitores de Tela
- ARIA labels em elementos sem texto visível
- Live regions para updates dinâmicos
- Heading hierarchy semântica (h1-h6)
- Landmarks (main, nav, aside, footer)

### Redução de Movimento
- Respeita `prefers-reduced-motion`
- Animações desabilitadas quando solicitado

---

## Implementação Técnica

### Stack Recomendada
- **Tokens:** Style Dictionary → JSON/TS/CSS variables
- **CSS:** CSS Modules ou Tailwind CSS com config customizada
- **Componentes:** React + TypeScript + Storybook
- **Testes:** Chromatic (visual), jest-axe (a11y), RTL (unit)

### Estrutura de Arquivos
```
design-system/
├── tokens/
│   ├── color.json
│   ├── typography.json
│   ├── spacing.json
│   └── ...
├── components/
│   ├── Button/
│   │   ├── Button.tsx
│   │   ├── Button.stories.tsx
│   │   ├── Button.test.tsx
│   │   └── index.ts
│   └── ...
├── hooks/
│   ├── useTokens.ts
│   └── useMediaQuery.ts
├── utils/
│   ├── cn.ts (classnames)
│   └── a11y.ts
└── index.ts
```

### Versionamento
- **SemVer** para design system
- Breaking changes apenas em MAJOR
- Deprecation warnings em MINOR
- Changelog obrigatório

---

## Governança

### Processo de Mudança
1. RFC aberto no repositório
2. Review por UX Designer + Tech Lead
3. Aprovação por ambos
4. Implementação com testes
5. Release seguindo SemVer

### Ownership
- **UX Designer:** Decisões visuais, tokens, especificações
- **Tech Lead:** Implementação técnica, arquitetura, performance
- **Shared:** Documentação, Storybook, migrações

---

## Apêndice

### Referências
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [Design Tokens Format](https://tr.designtokens.org/)
- [Style Dictionary](https://amzn.github.io/style-dictionary/)

---

*Especificação gerada automaticamente pelo UX Designer Agent da Software Factory*