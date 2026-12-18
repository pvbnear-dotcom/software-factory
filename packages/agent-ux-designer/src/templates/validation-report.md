# Relatório de Validação de Design - {{projectId}}

**Projeto:** {{projectId}}
**Referência de Design:** {{designReference}}
**Data:** {{timestamp}}
**Validador:** UX Designer Agent

---

## Resumo Executivo

### Status Geral: {{validation.overallStatus || "PENDING"}}

| Critério | Status | Score | Notas |
|----------|--------|-------|-------|
{{#each validation.criteria}}
| {{name}} | {{status}} | {{score}}/10 | {{notes}} |
{{/each}}

### Implementação Disponível: {{#if hasImplementation}}Sim{{else}}Não{{/if}}
{{#if hasImplementation}}
**Fonte:** {{implementationSource}}
**Comparação:** Design vs Código
{{/if}}

---

## Validação por Critério

{{#each validation.details}}
### {{criterion}}

**Status:** {{status}} | **Score:** {{score}}/10

**Especificação de Design:**
{{designSpec}}

**Implementação Atual:**
{{implementation}}

**Gaps Identificados:**
{{#each gaps}}
- **{{severity}}:** {{description}}
  - *Elemento:* {{element}}
  - *Esperado:* {{expected}}
  - *Atual:* {{actual}}
  - *Recomendação:* {{recommendation}}
{{/each}}

**Capturas de Tela:**
- Design: [link/figma frame]
- Implementação: [link/storybook/deploy]

---
{{/each}}

---

## Checklist de Fidelidade Visual

### Cores
- [ ] Primary colors match design tokens
- [ ] Semantic colors (success, warning, error, info) corretas
- [ ] Neutral scale consistente
- [ ] Dark mode (se aplicável) implementado
- [ ] Contraste WCAG AA validado

### Tipografia
- [ ] Font families corretas (sans, mono)
- [ ] Font sizes conforme scale (xs, sm, base, lg, xl, 2xl, 3xl, 4xl)
- [ ] Font weights (normal, medium, semibold, bold)
- [ ] Line heights (tight, normal, relaxed)
- [ ] Letter spacing (se definido)

### Espaçamento
- [ ] Spacing scale aplicada consistentemente
- [ ] Gap entre elementos (grid gap)
- [ ] Padding interno componentes
- [ ] Margin externo componentes

### Border Radius
- [ ] Radius tokens usados (none, sm, md, lg, xl, 2xl, full)
- [ ] Consistência entre componentes similares

### Sombras
- [ ] Shadow tokens (sm, md, lg, xl)
- [ ] Elevação consistente (cards, modals, dropdowns)

### Motion
- [ ] Durações (fast, normal, slow)
- [ ] Easings (easeIn, easeOut, easeInOut)
- [ ] Reduced motion respeitado

### Ícones
- [ ] Set de ícones consistente (stroke 2px, 24x24)
- [ ] Tamanhos corretos (16, 20, 24, 32)
- [ ] Estados (default, hover, focus, disabled)

---

## Validação de Comportamento

### Interações
| Interação | Design Spec | Implementado | Notas |
|-----------|-------------|--------------|-------|
| Hover button | Scale 1.02 + shadow | ✅/❌ | |
| Focus ring | 2px offset 2px brand | ✅/❌ | |
| Loading spinner | Centered, branded color | ✅/❌ | |
| Toast animation | Slide in/out + fade | ✅/❌ | |
| Modal backdrop | Blur + fade in | ✅/❌ | |
| Dropdown | Animate height + fade | ✅/❌ | |
| Tabs | Slide indicator | ✅/❌ | |
| Accordion | Chevron rotate + height | ✅/❌ | |

### Responsividade
| Breakpoint | Layout | Implementado | Notas |
|------------|--------|--------------|-------|
| < 640px (sm) | Stack, hamburger menu | ✅/❌ | |
| 640-768px (md) | 2-col grid, sidebar collapse | ✅/❌ | |
| 768-1024px (lg) | Full layout, sidebar | ✅/❌ | |
| 1024-1280px (xl) | Max-width container | ✅/❌ | |
| > 1280px (2xl) | Centered, max-width | ✅/❌ | |

### Estados de Componente
| Componente | Default | Hover | Focus | Active | Disabled | Loading | Error |
|------------|---------|-------|-------|--------|----------|---------|-------|
| Button | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ |
| Input | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ |
| Card | ✅/❌ | ✅/❌ | - | - | - | ✅/❌ | - |
| Modal | - | - | ✅/❌ | - | - | - | - |
| Toast | - | - | - | - | - | - | - |

---

## Acessibilidade (WCAG 2.1 AA)

| Critério | Status | Evidência |
|----------|--------|-----------|
| 1.1.1 Non-text Content | ✅/❌ | |
| 1.3.1 Info and Relationships | ✅/❌ | |
| 1.4.3 Contrast (Minimum) | ✅/❌ | |
| 1.4.4 Resize Text | ✅/❌ | |
| 2.1.1 Keyboard | ✅/❌ | |
| 2.1.2 No Keyboard Trap | ✅/❌ | |
| 2.4.3 Focus Order | ✅/❌ | |
| 2.4.7 Focus Visible | ✅/❌ | |
| 3.1.1 Language of Page | ✅/❌ | |
| 3.2.1 On Focus | ✅/❌ | |
| 3.2.2 On Input | ✅/❌ | |
| 3.3.1 Error Identification | ✅/❌ | |
| 3.3.2 Labels or Instructions | ✅/❌ | |
| 4.1.2 Name, Role, Value | ✅/❌ | |

---

## Performance Visual

| Métrica | Target | Atual | Status |
|---------|--------|-------|--------|
| CLS (Cumulative Layout Shift) | < 0.1 | | ✅/❌ |
| LCP (Largest Contentful Paint) | < 2.5s | | ✅/❌ |
| FID (First Input Delay) | < 100ms | | ✅/❌ |
| Image optimization | WebP/AVIF, sized | | ✅/❌ |
| Font loading | preload, subset | | ✅/❌ |
| CSS size | < 50KB gzipped | | ✅/❌ |

---

## Issues Priorizados

### 🔴 Crítico (Blocker para Release)
| # | Componente | Issue | Critério | Esforço |
|---|------------|-------|----------|---------|
| 1 | | | | |
| 2 | | | | |

### 🟠 Alto (Próxima Sprint)
| # | Componente | Issue | Critério | Esforço |
|---|------------|-------|----------|---------|
| 1 | | | | |

### 🟡 Médio (Backlog)
| # | Componente | Issue | Critério | Esforço |
|---|------------|-------|----------|---------|
| 1 | | | | |

---

## Aprovação

| Papel | Nome | Status | Assinatura | Data |
|-------|------|--------|------------|------|
| UX Designer | | ✅ Aprovado / ❌ Rejeitado / ⚠️ Condicional | | |
| Tech Lead | | ✅ Aprovado / ❌ Rejeitado / ⚠️ Condicional | | |

**Condições (se houver):**
1.
2.

---

## Próximos Passos

1. **Dev:** Corrigir issues Críticos/Alto
2. **UX:** Revalidar após correções
3. **QA:** Testar regressão visual (Chromatic)
4. **Docs:** Atualizar Storybook com componentes validados

---

*Relatório gerado automaticamente pelo UX Designer Agent da Software Factory*
*Para comparação visual side-by-side, consulte: [Figma vs Storybook link]*