# Especificação de Componente: {{componentName}}

**Projeto:** {{projectId}}
**Versão:** 1.0.0
**Data:** {{timestamp}}
**Status:** Draft

---

## Visão Geral

**Nome:** {{componentName}}
**Descrição:** {{description}}
**Categoria:** [Atom | Molecule | Organism | Template | Page]

---

## Anatomia

{{#each spec.anatomy}}
- **{{this}}** - [Descrição da parte]
{{/each}}

---

## Variantes

{{#each variants}}
### {{this}}
[Descrição visual e comportamental da variante]
{{/each}}

---

## Estados

{{#each states}}
### {{this}}
[Descrição visual e comportamental do estado]
{{/each}}

---

## Props / API

| Prop | Tipo | Padrão | Obrigatório | Descrição |
|------|------|--------|-------------|-----------|
{{#each props}}
| `{{@key}}` | {{type}} | {{default}} | {{required}} | {{description}} |
{{/each}}

---

## Acessibilidade

### Requisitos WCAG
{{#each accessibility}}
- {{this}}
{{/each}}

### ARIA
- **Role:** `{{spec.accessibility.role}}`
- **Atributos:** {{#each spec.accessibility.ariaAttributes}}`{{this}}`{{/each}}
- **Navegação:** {{spec.accessibility.keyboardNavigation}}

---

## Design Tokens Referenciados

### Cores
{{#each spec.designTokens.colors}}
- `{{this}}`
{{/each}}

### Espaçamento
{{#each spec.designTokens.spacing}}
- `{{this}}`
{{/each}}

### Tipografia
{{#each spec.designTokens.typography}}
- `{{this}}`
{{/each}}

### Border Radius
{{#each spec.designTokens.borderRadius}}
- `{{this}}`
{{/each}}

### Sombras
{{#each spec.designTokens.shadows}}
- `{{this}}`
{{/each}}

---

## Comportamento

### Interações
- [Descrever interações: click, hover, focus, keyboard, touch]

### Animações
- [Descrever transições e animações usando motion tokens]

### Responsividade
- **Mobile (< {{tokens.breakpoints.md}}):** [Comportamento]
- **Tablet ({{tokens.breakpoints.md}} - {{tokens.breakpoints.lg}}):** [Comportamento]
- **Desktop ({{tokens.breakpoints.lg}}+):** [Comportamento]

---

## Exemplos de Uso

### Básico
```tsx
import { {{componentName}} } from '@/design-system';

<{{componentName}} />
```

### Com Variantes
```tsx
<{{componentName}} variant="primary" size="lg" />
```

### Controlado
```tsx
<{{componentName}}
  value={value}
  onChange={setValue}
  error={errorMessage}
/>
```

---

## Testes Recomendados

### Unitários
- [ ] Renderiza sem erros
- [ ] Aplica classes corretas por variante/estado
- [ ] Props opcionais funcionam
- [ ] Eventos disparados corretamente

### Acessibilidade (jest-axe)
- [ ] Sem violações WCAG AA
- [ ] Focus management correto
- [ ] ARIA attributes presentes

### Visual (Chromatic/Storybook)
- [ ] Todas as variantes documentadas
- [ ] Todos os estados documentados
- [ ] Breakpoints testados
- [ ] Temas (light/dark) testados

---

## Checklist de Entrega

- [ ] Spec aprovada por UX Designer
- [ ] Spec aprovada por Tech Lead
- [ ] Implementação completa
- [ ] Testes passando
- [ ] Storybook documentado
- [ ] Changelog atualizado
- [ ] Migração documentada (se breaking)

---

## Histórico de Versões

| Versão | Data | Autor | Mudanças |
|--------|------|-------|----------|
| 1.0.0 | {{timestamp}} | UX Designer | Criação inicial |

---

*Especificação gerada automaticamente pelo UX Designer Agent da Software Factory*