# Relatório de Auditoria de Acessibilidade

**Projeto:** {{projectId}}
**Tipo:** {{auditType}}
**Alvo:** {{target}}
**Data:** {{timestamp}}
**Score Geral:** {{score}}/100

---

## Resumo Executivo

Esta auditoria avalia a conformidade do **{{target}}** com os critérios **{{auditType}}** especificados.

### Classificação de Severidade
- 🔴 **Crítico** - Bloqueia acesso, violação WCAG A
- 🟠 **Alto** - Dificulta significativamente, violação WCAG AA
- 🟡 **Médio** - Problema de usabilidade, melhoria recomendada
- 🟢 **Baixo** - Melhoria incremental, nice to have

---

## Critérios Avaliados

{{#each criteria}}
### {{this}}
- **Status:** [pass/fail/partial]
- **Detalhes:** [Descrição da conformidade]
{{/each}}

---

## Achados Detalhados

{{#each findings}}
### {{criterion}}
**Status:** {{status}} | **Severidade:** [baseado no status]

**Detalhes:** {{details}}

**Recomendação:** [Ação corretiva específica]

**Referência WCAG:** [Critério específico, ex: 1.4.3 Contraste Mínimo]
{{/each}}

---

## Análise por Categoria

### 1. Perceptível
- [ ] Textos alternativos para imagens
- [ ] Legendas e transcrições para mídia
- [ ] Conteúdo adaptável (não perde estrutura)
- [ ] Contraste suficiente (4.5:1 texto, 3:1 UI)

### 2. Operável
- [ ] Navegação por teclado completa
- [ ] Tempo suficiente para leitura/interação
- [ ] Sem conteúdo que cause convulsões
- [ ] Navegação clara (headings, landmarks, skip links)
- [ ] Múltiplas formas de navegação

### 3. Compreensível
- [ ] Idioma da página definido
- [ ] Comportamento previsível
- [ ] Ajuda para prevenção/correção de erros
- [ ] Labels e instruções claras

### 4. Robusto
- [ ] HTML válido e semântico
- [ ] ARIA usado corretamente (ou HTML nativo)
- [ ] Compatível com tecnologias assistivas atuais/futuras

---

## Testes Realizados

### Automatizados
- [ ] axe-core / jest-axe
- [ ] Lighthouse Accessibility
- [ ] WAVE (WebAIM)
- [ ] Color contrast analyzers

### Manuais
- [ ] Navegação apenas teclado (Tab, Shift+Tab, Enter, Space, Esc, Arrow keys)
- [ ] Leitor de tela (NVDA/JAWS/VoiceOver)
- [ ] Zoom 200% (texto redimensionável)
- [ ] Modo alto contraste do SO
- [ ] Redução de movimento (prefers-reduced-motion)

### Dispositivos/Ambientes
- [ ] Desktop: Chrome, Firefox, Safari, Edge
- [ ] Mobile: iOS Safari, Android Chrome
- [ ] Leitores: NVDA (Windows), VoiceOver (Mac/iOS), TalkBack (Android)

---

## Priorização de Correções

### Sprint Atual (Crítico/Alto)
| Item | Critério | Esforço | Responsável |
|------|----------|---------|-------------|
| 1 | | | |
| 2 | | | |

### Próximas Sprints (Médio)
| Item | Critério | Esforço | Responsável |
|------|----------|---------|-------------|
| 1 | | | |

### Backlog (Baixo)
| Item | Critério | Esforço | Responsável |
|------|----------|---------|-------------|
| 1 | | | |

---

## Evidências

### Capturas de Tela
[Anexar screenshots dos principais achados]

### Logs de Ferramentas
[Anexar outputs do axe, Lighthouse, etc.]

### Gravações
[Links para gravações de testes com leitor de tela]

---

## Próximos Passos

1. **Imediato:** Corrigir itens Críticos/Alto
2. **Curto prazo:** Implementar correções Médias
3. **Contínuo:** Integrar testes a11y no CI/CD
4. **Processo:** Adicionar checklist a11y no Definition of Done
5. **Treino:** Capacitar equipe em acessibilidade

---

## Aprovação

| Papel | Nome | Assinatura | Data |
|-------|------|------------|------|
| UX Designer | | | |
| Tech Lead | | | |
| Product Owner | | | |

---

*Auditoria gerada automaticamente pelo UX Designer Agent da Software Factory*
*Baseada em WCAG 2.1 Level AA + heurísticas de usabilidade*