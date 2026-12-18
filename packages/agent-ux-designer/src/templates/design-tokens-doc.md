# Design Tokens - Documentação

**Projeto:** {{projectId}}
**Versão:** 1.0.0
**Data:** {{timestamp}}
**Formato:** JSON + CSS Variables + TypeScript

---

## Visão Geral

Este documento descreve os design tokens do projeto **{{projectId}}**. Tokens são as decisões de design atomizadas em valores reutilizáveis, independentes de plataforma.

### Princípios
- **Single Source of Truth** - Tokens são a única fonte de valores de design
- **Platform Agnostic** - Convertidos para CSS, iOS, Android, Web
- **Semantic Naming** - Nomes descrevem propósito, não valor
- **Versioned** - SemVer com changelog

---

## Estrutura de Tokens

```
tokens/
├── color/
│   ├── brand.json
│   ├── neutral.json
│   └── semantic.json
├── typography/
│   ├── fontFamily.json
│   ├── fontSize.json
│   ├── fontWeight.json
│   └── lineHeight.json
├── spacing.json
├── borderRadius.json
├── shadows.json
├── motion/
│   ├── duration.json
│   └── easing.json
├── breakpoints.json
└── zIndex.json
```

---

## Cores

### Brand Colors
```json
{{tokens.color.brand}}
```

### Neutral Colors
```json
{{tokens.color.neutral}}
```

### Semantic Colors
```json
{{tokens.color.semantic}}
```

### Uso em CSS
```css
:root {
  --color-brand-primary: {{tokens.color.brand.primary}};
  --color-brand-secondary: {{tokens.color.brand.secondary}};
  --color-semantic-success: {{tokens.color.semantic.success}};
  /* ... */
}
```

### Uso em TypeScript
```typescript
import { tokens } from '@design-system/tokens';

const primaryColor = tokens.color.brand.primary;
// Type-safe: tokens.color.brand.primary
```

---

## Tipografia

### Font Families
```json
{{tokens.typography.fontFamily}}
```

### Font Sizes
```json
{{tokens.typography.fontSize}}
```

### Font Weights
```json
{{tokens.typography.fontWeight}}
```

### Line Heights
```json
{{tokens.typography.lineHeight}}
```

### CSS Variables
```css
:root {
  --font-family-sans: {{tokens.typography.fontFamily.sans.join(",")}};
  --font-family-mono: {{tokens.typography.fontFamily.mono.join(",")}};

  --font-size-xs: {{tokens.typography.fontSize.xs}};
  --font-size-sm: {{tokens.typography.fontSize.sm}};
  --font-size-base: {{tokens.typography.fontSize.base}};
  --font-size-lg: {{tokens.typography.fontSize.lg}};
  --font-size-xl: {{tokens.typography.fontSize.xl}};
  --font-size-2xl: {{tokens.typography.fontSize["2xl"]}};
  --font-size-3xl: {{tokens.typography.fontSize["3xl"]}};
  --font-size-4xl: {{tokens.typography.fontSize["4xl"]}};

  --font-weight-normal: {{tokens.typography.fontWeight.normal}};
  --font-weight-medium: {{tokens.typography.fontWeight.medium}};
  --font-weight-semibold: {{tokens.typography.fontWeight.semibold}};
  --font-weight-bold: {{tokens.typography.fontWeight.bold}};

  --line-height-tight: {{tokens.typography.lineHeight.tight}};
  --line-height-normal: {{tokens.typography.lineHeight.normal}};
  --line-height-relaxed: {{tokens.typography.lineHeight.relaxed}};
}
```

---

## Espaçamento

```json
{{tokens.spacing}}
```

### CSS Variables
```css
:root {
  --spacing-0: {{tokens.spacing.0}};
  --spacing-1: {{tokens.spacing.1}};
  --spacing-2: {{tokens.spacing.2}};
  --spacing-3: {{tokens.spacing.3}};
  --spacing-4: {{tokens.spacing.4}};
  --spacing-5: {{tokens.spacing.5}};
  --spacing-6: {{tokens.spacing.6}};
  --spacing-8: {{tokens.spacing.8}};
  --spacing-10: {{tokens.spacing.10}};
  --spacing-12: {{tokens.spacing.12}};
  --spacing-16: {{tokens.spacing.16}};
  --spacing-20: {{tokens.spacing.20}};
  --spacing-24: {{tokens.spacing.24}};
}
```

### Uso com Tailwind (se aplicável)
```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      spacing: {
        // Mapeamento direto dos tokens
      }
    }
  }
}
```

---

## Border Radius

```json
{{tokens.borderRadius}}
```

---

## Sombras

```json
{{tokens.shadows}}
```

---

## Motion

### Duration
```json
{{tokens.motion.duration}}
```

### Easing
```json
{{tokens.motion.easing}}
```

---

## Breakpoints

```json
{{tokens.breakpoints}}
```

### Media Queries CSS
```css
@media (min-width: {{tokens.breakpoints.sm}}) { /* sm */ }
@media (min-width: {{tokens.breakpoints.md}}) { /* md */ }
@media (min-width: {{tokens.breakpoints.lg}}) { /* lg */ }
@media (min-width: {{tokens.breakpoints.xl}}) { /* xl */ }
@media (min-width: {{tokens.breakpoints["2xl"]}}) { /* 2xl */ }
```

---

## Z-Index

```json
{{tokens.zIndex}}
```

---

## Acessibilidade dos Tokens

### Contraste Validado
Todos os pares de cores semânticas atendem WCAG 2.1 AA:
- ✅ `color.semantic.success` on `color.neutral.0` - 4.5:1+
- ✅ `color.semantic.warning` on `color.neutral.0` - 4.5:1+
- ✅ `color.semantic.error` on `color.neutral.0` - 4.5:1+
- ✅ `color.semantic.info` on `color.neutral.0` - 4.5:1+

### Focus Indicators
- `color.brand.primary` usado para focus rings
- Espessura mínima 2px
- Offset mínimo 2px

---

## Pipeline de Build

### Style Dictionary Config
```javascript
// style-dictionary.config.js
module.exports = {
  source: ['tokens/**/*.json'],
  platforms: {
    css: {
      transformGroup: 'css',
      buildPath: 'dist/css/',
      files: [{
        destination: 'variables.css',
        format: 'css/variables'
      }]
    },
    ts: {
      transformGroup: 'js',
      buildPath: 'dist/ts/',
      files: [{
        destination: 'tokens.ts',
        format: 'typescript/module-flat'
      }]
    },
    json: {
      transformGroup: 'js',
      buildPath: 'dist/json/',
      files: [{
        destination: 'tokens.json',
        format: 'json/flat'
      }]
    }
  }
};
```

### Comandos
```bash
# Build todos os formatos
npm run tokens:build

# Watch mode
npm run tokens:watch

# Validar tokens
npm run tokens:validate
```

---

## Versionamento e Migração

### SemVer
- **PATCH:** Novos tokens, ajustes menores de valor
- **MINOR:** Novas categorias, tokens deprecated (com aviso)
- **MAJOR:** Remoção de tokens, mudança de estrutura, breaking changes

### Deprecation
```json
{
  "tokenName": {
    "value": "old-value",
    "deprecated": true,
    "replacement": "new.token.name",
    "removalVersion": "2.0.0"
  }
}
```

### Changelog Template
```markdown
## [1.1.0] - 2026-XX-XX
### Added
- Novos tokens: `color.brand.tertiary`, `motion.duration.instant`
### Deprecated
- `color.brand.accent` → use `color.brand.tertiary` (remoção em 2.0.0)
### Fixed
- Contraste de `color.semantic.warning` ajustado para 4.5:1
```

---

## Validação Automatizada

### CI Checks
- ✅ Todos tokens têm nome semântico
- ✅ Cores semânticas passam contraste WCAG AA
- ✅ Nenhum token órfão (não referenciado)
- ✅ TypeScript types gerados corretamente
- ✅ CSS variables válidas
- ✅ Snapshots visuais (Chromatic)

### Ferramentas
- **Style Dictionary** - Build multi-plataforma
- **Token Studio (Figma)** - Sync design ↔ code
- **Chromatic** - Visual regression
- **jest-axe** - A11y regression

---

## Referência Rápida - Tokens Mais Usados

| Categoria | Tokens Essenciais |
|-----------|-------------------|
| Cor | `brand.primary`, `semantic.error`, `neutral.900`, `neutral.0` |
| Tipografia | `fontSize.base`, `fontWeight.medium`, `lineHeight.normal` |
| Espaçamento | `spacing.2`, `spacing.4`, `spacing.6`, `spacing.8` |
| Border | `borderRadius.md`, `borderRadius.lg`, `borderRadius.full` |
| Sombra | `shadows.md`, `shadows.lg` |
| Motion | `duration.normal`, `easing.easeOut` |
| Breakpoint | `breakpoints.md`, `breakpoints.lg` |
| Z-Index | `zIndex.modal`, `zIndex.tooltip` |

---

*Documentação gerada automaticamente pelo UX Designer Agent da Software Factory*
*Tokens fonte: `design-tokens.json` (single source of truth)*