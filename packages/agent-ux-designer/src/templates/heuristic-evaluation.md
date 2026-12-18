# Avaliação Heurística - {{projectId}}

**Projeto:** {{projectId}}
**Alvo:** {{target}}
**Data:** {{timestamp}}
**Avaliador:** UX Designer Agent
**Heurísticas:** Nielsen's 10 Heuristics + Adicionais

---

## Resumo Executivo

### Score Geral: {{analysis.overallScore || "N/A"}}/100

| Heurística | Score | Status |
|------------|-------|--------|
| 1. Visibilidade do Status | {{analysis.h1 || "N/A"}}/10 | {{analysis.h1Status || "N/A"}} |
| 2. Correspondência Mundo Real | {{analysis.h2 || "N/A"}}/10 | {{analysis.h2Status || "N/A"}} |
| 3. Controle e Liberdade | {{analysis.h3 || "N/A"}}/10 | {{analysis.h3Status || "N/A"}} |
| 4. Consistência e Padrões | {{analysis.h4 || "N/A"}}/10 | {{analysis.h4Status || "N/A"}} |
| 5. Prevenção de Erros | {{analysis.h5 || "N/A"}}/10 | {{analysis.h5Status || "N/A"}} |
| 6. Reconhecimento vs Memória | {{analysis.h6 || "N/A"}}/10 | {{analysis.h6Status || "N/A"}} |
| 7. Flexibilidade e Eficiência | {{analysis.h7 || "N/A"}}/10 | {{analysis.h7Status || "N/A"}} |
| 8. Estética e Design Minimalista | {{analysis.h8 || "N/A"}}/10 | {{analysis.h8Status || "N/A"}} |
| 9. Ajuda a Reconhecer Erros | {{analysis.h9 || "N/A"}}/10 | {{analysis.h9Status || "N/A"}} |
| 10. Ajuda e Documentação | {{analysis.h10 || "N/A"}}/10 | {{analysis.h10Status || "N/A"}} |
| **11. Acessibilidade (Extra)** | {{analysis.h11 || "N/A"}}/10 | {{analysis.h11Status || "N/A"}} |
| **12. Mobile/Responsivo (Extra)** | {{analysis.h12 || "N/A"}}/10 | {{analysis.h12Status || "N/A"}} |

---

## Detalhamento por Heurística

### 1. Visibilidade do Status do Sistema
**Princípio:** O sistema deve sempre manter usuários informados sobre o que está acontecendo, através de feedback apropriado em tempo razoável.

**Achados:**
{{#each analysis.h1Findings}}
- **{{severity}}:** {{description}}
  - *Onde:* {{location}}
  - *Recomendação:* {{recommendation}}
{{/each}}

**Exemplos de Boas Práticas Encontradas:**
- [ ] Loading states em ações assíncronas
- [ ] Progress indicators em processos multi-etapa
- [ ] Confirmação visual após ações (toast, snackbar)
- [ ] Estados vazios informativos

**Gaps Críticos:**
- [ ] Sem feedback em ações de longa duração (>2s)
- [ ] Estados de erro não comunicam próximo passo
- [ ] Ausência de skeleton loading

---

### 2. Correspondência entre Sistema e Mundo Real
**Princípio:** O sistema deve falar a linguagem do usuário, com palavras, frases e conceitos familiares, seguindo convenções do mundo real.

**Achados:**
{{#each analysis.h2Findings}}
- **{{severity}}:** {{description}}
  - *Onde:* {{location}}
  - *Recomendação:* {{recommendation}}
{{/each}}

**Terminologia:**
| Termo Técnico | Termo do Usuário | Status |
|---------------|------------------|--------|
| "Entity" | "Item / Projeto / Tarefa" | ✅/❌ |
| "Persist" | "Salvar" | ✅/❌ |
| "Authenticate" | "Entrar / Logar" | ✅/❌ |

**Metáforas Visuais:**
- [ ] Ícones reconhecíveis (lixeira=excluir, lápis=editar)
- [ ] Padrões de layout esperados (nav esquerda, header topo)
- [ ] Cores semânticas (vermelho=erro/perigo, verde=sucesso)

---

### 3. Controle e Liberdade do Usuário
**Princípio:** Usuários frequentemente escolhem funções do sistema por engano e precisam de "saída de emergência" claramente marcada para deixar o estado indesejado.

**Achados:**
{{#each analysis.h3Findings}}
- **{{severity}}:** {{description}}
  - *Onde:* {{location}}
  - *Recomendação:* {{recommendation}}
{{/each}}

**Checklist:**
- [ ] Botão "Cancelar" em modais/formulários
- [ ] "Desfazer" (undo) após ações destrutivas
- [ ] Navegação "Voltar" funcional (browser back + app back)
- [ ] Fechar modais com ESC / click fora / X
- [ ] Editar/excluir itens criados
- [ ] Sair de fluxos multi-step a qualquer momento

---

### 4. Consistência e Padrões
**Princípio:** Usuários não devem ter que se perguntar se diferentes palavras, situações ou ações significam a mesma coisa.

**Achados:**
{{#each analysis.h4Findings}}
- **{{severity}}:** {{description}}
  - *Onde:* {{location}}
  - *Recomendação:* {{recommendation}}
{{/each}}

**Auditoria de Consistência:**

| Elemento | Variações Encontradas | Padrão Recomendado |
|----------|----------------------|-------------------|
| Botões primários | 3 estilos diferentes | 1 estilo, 3 tamanhos |
| Inputs | Border radius 4px, 6px, 8px | 6px (md) |
| Cores de erro | #dc2626, #ef4444, #b91c1c | #dc2626 (red.600) |
| Espaçamento cards | 16px, 20px, 24px | 24px (spacing.6) |
| Tipografia headings | 4 pesos diferentes | Semibold apenas |

**Design System Compliance:** {{analysis.designSystemCompliance || "N/A"}}%

---

### 5. Prevenção de Erros
**Princípio:** Melhor que boas mensagens de erro é um design cuidadoso que previne a ocorrência de erros.

**Achados:**
{{#each analysis.h5Findings}}
- **{{severity}}:** {{description}}
  - *Onde:* {{location}}
  - *Recomendação:* {{recommendation}}
{{/each}}

**Padrões de Prevenção:**
- [ ] Confirmação em ações destrutivas (delete, reset, publish)
- [ ] Validação inline (enquanto digita, não só no submit)
- [ ] Input masks para formatos (CPF, CEP, telefone, cartão)
- [ ] Autocomplete/suggestions para reduzir typos
- [ ] Defaults sensíveis (timezone, moeda, idioma)
- [ ] Limites claros (max chars, file size, qty)

---

### 6. Reconhecimento em Vez de Memória
**Princípio:** Minimize a carga de memória do usuário tornando elementos, ações e opções visíveis.

**Achados:**
{{#each analysis.h6Findings}}
- **{{severity}}:** {{description}}
  - *Onde:* {{location}}
  - *Recomendação:* {{recommendation}}
{{/each}}

**Checklist:**
- [ ] Breadcrumbs em navegação profunda (>2 níveis)
- [ ] Histórico recentes visível (últimos 5 itens)
- [ ] Tooltips em ícones sem label
- [ ] Preview de ações (hover em link mostra preview)
- [ ] Templates/presets para tarefas comuns
- [ ] Busca global (cmd+k) com resultados recentes

---

### 7. Flexibilidade e Eficiência de Uso
**Princípio:** Aceleradores (invisíveis para novatos) permitem que usuários experientes realizem tarefas mais rápido.

**Achados:**
{{#each analysis.h7Findings}}
- **{{severity}}:** {{description}}
  - *Onde:* {{location}}
  - *Recomendação:* {{recommendation}}
{{/each}}

**Aceleradores Implementados:**
| Atalho | Ação | Contexto |
|--------|------|----------|
| `Cmd/Ctrl + K` | Busca global | Global |
| `Cmd/Ctrl + N` | Novo item | List views |
| `Cmd/Ctrl + S` | Salvar | Forms |
| `Esc` | Fechar modal/cancelar | Modais |
| `Tab` / `Shift+Tab` | Navegação | Forms/tables |
| `/` | Comandos rápidos | Editor/empty state |

**Gaps:**
- [ ] Bulk actions (selecionar múltiplos + ação)
- [ ] Keyboard shortcuts discoverable (help modal)
- [ ] Power user settings (density, shortcuts custom)

---

### 8. Estética e Design Minimalista
**Princípio:** Diálogos não devem conter informação irrelevante ou raramente necessária.

**Achados:**
{{#each analysis.h8Findings}}
- **{{severity}}:** {{description}}
  - *Onde:* {{location}}
  - *Recomendação:* {{recommendation}}
{{/each}}

**Auditoria Visual:**
- [ ] Hierarquia visual clara (heading > body > caption)
- [ ] Whitespace adequado (não "apertado")
- [ ] Alinhamento consistente (grid 8px)
- [ ] Cores purposeful (não decorativas)
- [ ] Ícones com label ou tooltip (não apenas decorativos)
- [ ] Estados de hover/focus/active distintos

**Clutter Score:** {{analysis.clutterScore || "N/A"}}/10

---

### 9. Ajuda aos Usuários a Reconhecer, Diagnosticar e Recuperar Erros
**Princípio:** Mensagens de erro devem ser em linguagem simples, indicar precisamente o problema e sugerir solução construtiva.

**Achados:**
{{#each analysis.h9Findings}}
- **{{severity}}:** {{description}}
  - *Onde:* {{location}}
  - *Recomendação:* {{recommendation}}
{{/each}}

**Template de Mensagem de Erro:**
```
[O que aconteceu] + [Por que] + [Como resolver] + [Ação]

Exemplo: "Não foi possível salvar o projeto. 
O nome 'Projeto Alpha' já existe na equipe. 
Escolha outro nome ou edite o projeto existente. 
[Editar existente] [Escolher outro nome]"
```

**Validação Atual:**
- [ ] Erros inline (perto do campo)
- [ ] Linguagem não técnica
- [ ] Sugestão de correção
- [ ] Link para ajuda/documentação
- [ ] Não culpa o usuário ("Você errou" → "Ocorreu um problema")

---

### 10. Ajuda e Documentação
**Princípio:** Mesmo que o sistema seja usado sem documentação, pode ser necessário fornecer ajuda.

**Achados:**
{{#each analysis.h10Findings}}
- **{{severity}}:** {{description}}
  - *Onde:* {{location}}
  - *Recomendação:* {{recommendation}}
{{/each}}

**Recursos de Ajuda:**
| Recurso | Disponível? | Qualidade | Acessibilidade |
|---------|-------------|-----------|----------------|
| Help Center / Docs | ✅/❌ | 1-5 | ✅/❌ |
| Tooltips contextuais | ✅/❌ | 1-5 | ✅/❌ |
| Onboarding interativo | ✅/❌ | 1-5 | ✅/❌ |
| Video tutorials | ✅/❌ | 1-5 | ✅/❌ |
| Chat/Email support | ✅/❌ | 1-5 | ✅/❌ |
| Community forum | ✅/❌ | 1-5 | ✅/❌ |
| Shortcuts help (Cmd+?) | ✅/❌ | 1-5 | ✅/❌ |

---

### 11. Acessibilidade (Heurística Extra)
**Princípio:** O sistema deve ser utilizável por pessoas com deficiências.

**Achados:**
{{#each analysis.h11Findings}}
- **{{severity}}:** {{description}}
  - *Onde:* {{location}}
  - *Recomendação:* {{recommendation}}
{{/each}}

**WCAG 2.1 AA Checklist:**
- [ ] Contraste 4.5:1 (texto), 3:1 (UI)
- [ ] Navegação teclado completa
- [ ] Focus visible em todos interativos
- [ ] Labels em todos inputs
- [ ] ARIA landmarks (main, nav, aside)
- [ ] Heading hierarchy (h1-h6)
- [ ] Alt text em imagens informativas
- [ ] Form labels associados
- [ ] Error messages announced (aria-live)
- [ ] Skip link "Pular para conteúdo"

---

### 12. Mobile/Responsivo (Heurística Extra)
**Princípio:** Experiência equivalente em todos dispositivos.

**Achados:**
{{#each analysis.h12Findings}}
- **{{severity}}:** {{description}}
  - *Onde:* {{location}}
  - *Recomendação:* {{recommendation}}
{{/each}}

**Checklist Mobile:**
- [ ] Touch targets ≥ 44x44px
- [ ] Não horizontal scroll
- [ ] Texto legível sem zoom (16px base)
- [ ] Formulários otimizados (input types corretos)
- [ ] Gestos não essenciais (alternativa tap)
- [ ] Orientation support (portrait/landscape)
- [ ] Performance 3G/4G (lazy load, code splitting)

---

## Priorização de Correções

### Crítico (Fazer Agora)
| # | Heurística | Problema | Esforço | Impacto |
|---|------------|----------|---------|---------|
| 1 | | | | |
| 2 | | | | |

### Alto (Próxima Sprint)
| # | Heurística | Problema | Esforço | Impacto |
|---|------------|----------|---------|---------|
| 1 | | | | |

### Médio (Próximas 2-3 Sprints)
| # | Heurística | Problema | Esforço | Impacto |
|---|------------|----------|---------|---------|
| 1 | | | | |

### Baixo (Backlog)
| # | Heurística | Problema | Esforço | Impacto |
|---|------------|----------|---------|---------|
| 1 | | | | |

---

## Plano de Ação

| Ação | Responsável | Prazo | Validação |
|------|-------------|-------|-----------|
| | | | |
| | | | |

---

## Metodologia

- **Avaliadores:** 1 expert (UX Designer Agent) + opcional 2-4 usuários reais
- **Cenários:** 5 tarefas críticas end-to-end
- **Escala:** 0-4 (0=não é problema, 4=catástrofe de usabilidade)
- **Severidade:** Frequência × Impacto × Persistência

---

*Referência: Nielsen, J. (1994). "Heuristic Evaluation". Nielsen Norman Group.*
*Avaliação gerada automaticamente pelo UX Designer Agent da Software Factory*