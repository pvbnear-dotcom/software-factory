# Especificação de Design - {{projectId}}

**Projeto:** {{projectId}}
**Data:** {{timestamp}}
**Versão:** 1.0.0
**Status:** Draft

---

## Visão Geral

Este documento especifica o design de interface para as telas do projeto, servindo como referência para implementação e validação.

### Telas no Escopo
{{#each screens}}
- **{{this}}** - [Breve descrição]
{{/each}}

### Design System Base
- **Referência:** {{designSystem || "Design System Factory v1.0"}}
- **Tokens:** [Link para design-tokens.json]
- **Componentes:** [Link para Storybook]

---

## Especificações por Tela

{{#each specifications}}
### {{screenName}}

#### Layout Geral
```
[Wireframe ASCII ou descrição estrutural]
```

#### Componentes Utilizados
| Componente | Variante | Estado | Props Específicas |
|------------|----------|--------|-------------------|
{{#each components}}
| {{name}} | {{variant}} | {{state}} | {{props}} |
{{/each}}

#### Design Tokens Aplicados

**Cores:**
| Elemento | Token | Valor |
|----------|-------|-------|
{{#each tokens.colors}}
| {{element}} | {{token}} | {{value}} |
{{/each}}

**Tipografia:**
| Elemento | Token | Valor |
|----------|-------|-------|
{{#each tokens.typography}}
| {{element}} | {{token}} | {{value}} |
{{/each}}

**Espaçamento:**
| Elemento | Token | Valor |
|----------|-------|-------|
{{#each tokens.spacing}}
| {{element}} | {{token}} | {{value}} |
{{/each}}

**Border Radius:**
| Elemento | Token | Valor |
|----------|-------|-------|
{{#each tokens.borderRadius}}
| {{element}} | {{token}} | {{value}} |
{{/each}}

**Sombras:**
| Elemento | Token | Valor |
|----------|-------|-------|
{{#each tokens.shadows}}
| {{element}} | {{token}} | {{value}} |
{{/each}}

#### Estados da Tela
| Estado | Descrição | Diferenças Visuais |
|--------|-----------|-------------------|
| Default | [Principal] | - |
| Loading | [Skeleton/Spinner] | [Detalhes] |
| Empty | [Ilustração + CTA] | [Detalhes] |
| Error | [Mensagem + Ação] | [Detalhes] |
| Success | [Confirmação] | [Detalhes] |

#### Responsividade
| Breakpoint | Mudanças de Layout |
|------------|-------------------|
| < 640px (sm) | [Mudanças] |
| 640-768px (md) | [Mudanças] |
| 768-1024px (lg) | [Mudanças] |
| 1024-1280px (xl) | [Mudanças] |
| > 1280px (2xl) | [Mudanças] |

#### Acessibilidade
- **Heading Structure:** h1 → h2 → h3
- **Landmarks:** main, nav, aside, footer
- **Focus Order:** [Sequência lógica]
- **ARIA:** [Atributos necessários]
- **Contraste:** Validado AA
- **Keyboard:** [Interações teclado]

#### Interações e Micro-animações
| Elemento | Trigger | Animação | Duração | Easing |
|----------|---------|----------|---------|--------|
{{#each interactions}}
| {{element}} | {{trigger}} | {{animation}} | {{duration}} | {{easing}} |
{{/each}}

#### Assets Necessários
| Asset | Formato | Tamanho | Contexto |
|-------|---------|---------|----------|
{{#each assets}}
| {{name}} | {{format}} | {{size}} | {{context}} |
{{/each}}

---
{{/each}}

---

## Fluxos de Navegação

### Fluxo Principal
```mermaid
flowchart TD
    A[{{specifications[0]?.screenName || "Tela Inicial"}}] --> B[{{specifications[1]?.screenName || "Próxima Tela"}}]
    B --> C[{{specifications[2]?.screenName || "Tela Final"}}]
```

### Deep Links / Rotas
| Rota | Tela | Parâmetros | Permissão |
|------|------|------------|-----------|
{{#each routes}}
| {{path}} | {{screen}} | {{params}} | {{permission}} |
{{/each}}

---

## Design Tokens Referenciados (Resumo)

### Cores Principais
```json
{
  "brand": {
    "primary": "{{tokens.color.brand.primary}}",
    "secondary": "{{tokens.color.brand.secondary}}"
  },
  "semantic": {
    "success": "{{tokens.color.semantic.success}}",
    "warning": "{{tokens.color.semantic.warning}}",
    "error": "{{tokens.color.semantic.error}}",
    "info": "{{tokens.color.semantic.info}}"
  }
}
```

### Tipografia Base
```json
{
  "base": "{{tokens.typography.fontSize.base}}",
  "heading": {
    "h1": "{{tokens.typography.fontSize['4xl']}}",
    "h2": "{{tokens.typography.fontSize['3xl']}}",
    "h3": "{{tokens.typography.fontSize['2xl']}}"
  }
}
```

### Espaçamento Base
```json
{
  "unit": "{{tokens.spacing.4}}",
  "section": "{{tokens.spacing.8}}",
  "component": "{{tokens.spacing.4}}",
  "element": "{{tokens.spacing.2}}"
}
```

---

## Checklist de Implementação

### Por Componente
| Componente | Spec Pronta | Tokens Aplicados | Estados | A11y | Responsive | Testes |
|------------|-------------|------------------|---------|------|------------|--------|
{{#each componentChecklist}}
| {{name}} | {{spec}} | {{tokens}} | {{states}} | {{a11y}} | {{responsive}} | {{tests}} |
{{/each}}

### Por Tela
| Tela | Layout | Tokens | Estados | A11y | Responsive | Performance |
|------|--------|--------|---------|------|------------|-------------|
{{#each screenChecklist}}
| {{name}} | {{layout}} | {{tokens}} | {{states}} | {{a11y}} | {{responsive}} | {{performance}} |
{{/each}}

---

## Validação

### Critérios de Aceite
- [ ] Todas as telas implementadas conforme spec
- [ ] Design tokens usados (zero hardcoded values)
- [ ] Todos os estados funcionais
- [ ] Acessibilidade WCAG 2.1 AA
- [ ] Responsividade em todos breakpoints
- [ ] Performance visual (CLS < 0.1)
- [ ] Cross-browser (Chrome, Firefox, Safari, Edge)
- [ ] Storybook documentado

### Ferramentas de Validação
- **Visual Regression:** Chromatic / Percy
- **Acessibilidade:** jest-axe, Lighthouse
- **Tokens:** style-dictionary validation
- **Design Review:** Figma vs Storybook side-by-side

---

## Handoff

### Para Desenvolvimento
- **Storybook:** [Link para componentes]
- **Figma:** [Link para frames específicos]
- **Tokens:** [Link para design-tokens.json]
- **Prototype:** [Link para prototype interativo]

### Para QA
- **Cenários de Teste:** [Link para test cases]
- **Dados de Teste:** [Link para mock data]
- **Ambiente:** [Staging URL]

### Para Stakeholders
- **Demo Video:** [Link Loom/Video]
- **Walkthrough Agendado:** [Data/Hora]

---

## Controle de Versão

| Versão | Data | Autor | Mudanças | Aprovado Por |
|--------|------|-------|----------|--------------|
| 1.0.0 | {{timestamp}} | UX Designer | Criação inicial | - |

---

*Especificação gerada automaticamente pelo UX Designer Agent da Software Factory*
*Single Source of Truth: Figma [link] + Design Tokens [link]*