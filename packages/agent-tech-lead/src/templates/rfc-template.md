# RFC: {{title}}

**Projeto:** {{projectId}}
**Autor:** {{author}}
**Status:** {{status || "Draft"}}
**Data:** {{timestamp}}
**Número:** RFC-{{number || "XXX"}}

---

## Resumo

{{summary}}

---

## Motivação

### Problema
{{problem}}

### Por que agora?
{{urgency}}

### Consequências de não fazer
{{consequencesOfInaction}}

---

## Proposta

### Solução Proposta
{{proposedSolution}}

### Alternativas Consideradas
| Alternativa | Prós | Contras | Por que não |
|-------------|------|---------|-------------|
| {{alt1.name}} | {{alt1.pros}} | {{alt1.cons}} | {{alt1.reason}} |
| {{alt2.name}} | {{alt2.pros}} | {{alt2.cons}} | {{alt2.reason}} |
| {{alt3.name}} | {{alt3.pros}} | {{alt3.cons}} | {{alt3.reason}} |

---

## Design Detalhado

### Arquitetura
```mermaid
flowchart TB
    A[Component A] --> B[Component B]
    B --> C[Component C]
```

### APIs / Interfaces
```typescript
// Exemplo de interface
interface NewService {
  method(input: InputType): Promise<OutputType>;
}
```

### Modelo de Dados
```prisma
model NewEntity {
  id        String   @id @default(cuid())
  field     Type
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### Fluxos Principais
1. **Fluxo 1:** Descrição
2. **Fluxo 2:** Descrição

---

## Impactos

### Técnicos
| Área | Impacto | Mitigação |
|------|---------|-----------|
| Performance | | |
| Segurança | | |
| Escalabilidade | | |
| Observabilidade | | |
| Testabilidade | | |

### Operacionais
| Área | Impacto | Mitigação |
|------|---------|-----------|
| Deploy | | |
| Rollback | | |
| Monitoramento | | |
| Runbooks | | |

### Time
| Área | Impacto | Mitigação |
|------|---------|-----------|
| Onboarding | | |
| Produtividade | | |
| Cognitive Load | | |

---

## Plano de Implementação

### Fases
| Fase | Entregável | Esforço | Responsável | Dependências |
|------|------------|---------|-------------|--------------|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

### Feature Flags
- `feature.{{featureName}}` - Controla rollout gradual

### Migração de Dados
- [ ] Script de migração
- [ ] Rollback plan
- [ ] Validação pós-migração

---

## Testes

### Cobertura Necessária
- [ ] Unit tests (> 80%)
- [ ] Integration tests (critical paths)
- [ ] E2E tests (user journeys)
- [ ] Contract tests (APIs)
- [ ] Performance tests (benchmarks)
- [ ] Chaos engineering (se aplicável)

### Critérios de Aceite
1.
2.
3.

---

## Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação | Plano B |
|-------|---------------|---------|-----------|---------|
| | | | | |
| | | | | |

---

## Rollout Plan

### Ambientes
| Ambiente | Critério de Entrada | Critério de Saída | Rollback |
|----------|---------------------|-------------------|----------|
| Dev | | | Automático |
| Staging | | | Automático |
| Canary (10%) | | | Imediato |
| Canary (50%) | | | < 5 min |
| 100% | | | < 10 min |

### Monitoramento Pós-Deploy
- **Métricas:** Latency, Error Rate, Throughput, Business KPIs
- **Alertas:** P1 se error rate > 1%, latency P99 > 2x baseline
- **Dashboards:** Link para dashboard dedicado

---

## Documentação

### A Atualizar
- [ ] ADR correspondente
- [ ] Architecture Overview
- [ ] API Docs (OpenAPI)
- [ ] Runbooks
- [ ] Onboarding docs

### Nova Documentação
- [ ] Guia de uso da feature
- [ ] Troubleshooting guide

---

## Aprovações

| Papel | Nome | Aprovação | Data | Comentários |
|-------|------|-----------|------|-------------|
| Tech Lead | | ☐ Aprovo / ☐ Rejeito | | |
| Arquiteto (se aplicável) | | ☐ Aprovo / ☐ Rejeito | | |
| Security (se aplicável) | | ☐ Aprovo / ☐ Rejeito | | |
| Product Manager | | ☐ Aprovo / ☐ Rejeito | | |

---

## Referências

- [Issue relacionada]({{issueUrl}})
- [Design doc]({{designDocUrl}})
- [ADRs relacionados]({{adrUrls}})
- [Benchmarks/PoCs]({{pocUrls}})

---

## Histórico

| Versão | Data | Autor | Mudanças |
|--------|------|-------|----------|
| 0.1 | {{timestamp}} | {{author}} | Criação inicial |

---

*RFC Template gerado automaticamente pelo Tech Lead Agent da Software Factory*
*Baseado em: RFC process da Google, AWS, GitHub*