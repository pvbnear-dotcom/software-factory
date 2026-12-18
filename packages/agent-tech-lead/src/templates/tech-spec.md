# Especificação Técnica: {{featureName}}

**Projeto:** {{projectId}}
**Data:** {{timestamp}}
**Versão:** 1.0.0
**Status:** Draft
**Autor:** Tech Lead Agent

---

## Visão Geral

### Funcionalidade
**{{featureName}}** - {{description}}

### Objetivos
{{#each requirements}}
- {{this}}
{{/each}}

### Fora de Escopo
- [Itens explicitamente NÃO incluídos nesta spec]

---

## Contexto Arquitetural

### Bounded Context
[Qual bounded context esta feature pertence]

### Dependências
| Componente | Tipo | Versão | Notas |
|------------|------|--------|-------|
{{#each integrations}}
| {{this}} | Internal/External | | |
{{/each}}

### Eventos de Domínio
| Evento | Publicado Por | Consumido Por | Payload |
|--------|---------------|---------------|---------|
{{#each spec.events}}
| {{name}} | {{publisher}} | {{consumers}} | {{payload}} |
{{/each}}

---

## Design da API

### Endpoints REST

| Método | Caminho | Descrição | Auth | Rate Limit |
|--------|---------|-----------|------|------------|
{{#each spec.api.endpoints}}
| {{method}} | {{path}} | {{description}} | {{auth}} | {{rateLimit}} |
{{/each}}

### Schemas de Request/Response

#### {{spec.api.schemas.requestName || "CreateRequest"}}
```json
{{spec.api.schemas.request}}
```

#### {{spec.api.schemas.responseName || "Response"}}
```json
{{spec.api.schemas.response}}
```

### Códigos de Erro
| Código | HTTP Status | Mensagem | Quando |
|--------|-------------|----------|--------|
| `VALIDATION_ERROR` | 400 | Dados inválidos | Schema validation falhou |
| `UNAUTHORIZED` | 401 | Não autenticado | Token ausente/inválido |
| `FORBIDDEN` | 403 | Sem permissão | RBAC/ABAC negou |
| `NOT_FOUND` | 404 | Recurso não encontrado | ID inexistente |
| `CONFLICT` | 409 | Conflito | Violação unique/optimistic lock |
| `RATE_LIMITED` | 429 | Muitas requisições | Excedeu quota |
| `INTERNAL_ERROR` | 500 | Erro interno | Bug não tratado |

---

## Modelo de Dados

### Entidades Principais
{{#each spec.data.models}}
#### {{name}}
```prisma
model {{name}} {
{{#each fields}}
  {{name}} {{type}} {{attributes}}
{{/each}}
}
```
{{/each}}

### Migrações
```sql
-- Migration: {{spec.data.migrations[0] || "create_feature_tables"}}
{{spec.data.migrationsSql || "-- SQL aqui"}}
```

### Índices e Constraints
| Tabela | Índice/Constraint | Colunas | Tipo |
|--------|-------------------|---------|------|
{{#each spec.data.indexes}}
| {{table}} | {{name}} | {{columns}} | {{type}} |
{{/each}}

---

## Lógica de Negócio

### Serviços de Domínio
| Serviço | Responsabilidade | Métodos Principais |
|---------|------------------|-------------------|
{{#each spec.businessLogic.services}}
| {{name}} | {{responsibility}} | {{methods}} |
{{/each}}

### Regras de Negócio
{{#each spec.businessLogic.rules}}
- **{{id}}:** {{description}}
  - *Validação:* {{validation}}
  - *Erro:* {{errorCode}}
{{/each}}

### Fluxos Principais

#### Fluxo: {{spec.businessLogic.flows[0]?.name || "Principal"}}
```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Service
    participant DB
    participant EventBus
    
    Client->>API: POST /resource
    API->>Service: execute(command)
    Service->>DB: persist(aggregate)
    Service->>EventBus: publish(event)
    API-->>Client: 201 Created
```

---

## Requisitos Não-Funcionais

### Performance
| Métrica | Target | Medição |
|---------|--------|---------|
| Latência P99 | {{spec.nonFunctionalRequirements.latencyP99 || "< 200ms"}} | APM |
| Throughput | {{spec.nonFunctionalRequirements.throughput || "1000 req/s"}} | Load test |
| Disponibilidade | {{spec.nonFunctionalRequirements.availability || "99.9%"}} | SLO |

### Segurança
- [ ] Autenticação obrigatória
- [ ] Autorização (RBAC/ABAC) por endpoint
- [ ] Validação de entrada (Zod schemas)
- [ ] Rate limiting
- [ ] Audit logging para ações sensíveis
- [ ] Criptografia em trânsito (TLS 1.3)
- [ ] Criptografia em repouso (dados sensíveis)

### Observabilidade
- **Logs:** Structured JSON com correlation ID
- **Métricas:** RED (Rate, Errors, Duration) + Business KPIs
- **Traces:** OpenTelemetry (inbound + outbound)
- **Alertas:** P1 (page), P2 (ticket), P3 (log)

---

## Infraestrutura

### Recursos Necessários
| Recurso | Tipo | Configuração | Estimativa Custo |
|---------|------|--------------|------------------|
{{#each spec.infrastructure.resources}}
| {{name}} | {{type}} | {{config}} | {{cost}} |
{{/each}}

### Escalabilidade
- **Horizontal:** HPA baseado em CPU > 70% / RPS > 1000/pod
- **Vertical:** Não aplicável (stateless)
- **Database:** Read replicas para queries pesadas
- **Cache:** Redis Cluster, TTL 5min-1h conforme dado

### Deployment
- **Estratégia:** Canary (10% → 50% → 100%)
- **Feature Flag:** `feature.{{featureName.toLowerCase().replace(/\s+/g, "-")}}`
- **Rollback:** Automático se error rate > 5% ou latency P99 > 2x baseline
- **Tempo estimado:** < 10 min (incluindo health checks)

---

## Testes

### Cobertura Alvo
| Tipo | Target | Ferramenta |
|------|--------|------------|
| Unit | {{spec.testing.unit || "80%"}} | Vitest |
| Integration | {{spec.testing.integration || "70%"}} | Testcontainers + Supertest |
| E2E | {{spec.testing.e2e || "Critical paths"}} | Playwright |
| Contract | {{spec.testing.contract || "All endpoints"}} | Pact |

### Cenários de Teste

#### Unitários
- [ ] {{spec.businessLogic.services[0]?.name || "Service"}} - validações de entrada
- [ ] {{spec.businessLogic.services[0]?.name || "Service"}} - regras de negócio
- [ ] Repository - queries customizadas

#### Integração
- [ ] POST /resource - sucesso com dados válidos
- [ ] POST /resource - falha validação (400)
- [ ] POST /resource - falha autorização (403)
- [ ] GET /resource/:id - sucesso
- [ ] GET /resource/:id - não encontrado (404)
- [ ] Event publishing - evento correto publicado

#### E2E (Critical Path)
- [ ] Fluxo completo: Create → Read → Update → Delete
- [ ] Permissões: Owner pode, Member não pode delete

---

## Segurança - Threat Model (Resumo)

| Ameaça (STRIDE) | Mitigação | Residual |
|-----------------|-----------|----------|
| Spoofing | JWT RS256 + mTLS | Baixo |
| Tampering | Input validation + HMAC | Baixo |
| Repudiation | Audit logs imutáveis | Baixo |
| Info Disclosure | TLS 1.3 + Field encryption | Baixo |
| DoS | Rate limiting + WAF | Médio |
| Elevation | RBAC + Least privilege | Baixo |

---

## Rollout Plan

### Fases
| Fase | Ambiente | Critério de Saída | Responsável |
|------|----------|-------------------|-------------|
| 1. Dev | Local/Dev | Unit + Integration pass | Dev |
| 2. Staging | Staging | E2E + Contract pass | QA |
| 3. Canary 10% | Production | Error rate < 0.1%, Latency OK | Tech Lead |
| 4. Canary 50% | Production | Business metrics OK | PM + Tech Lead |
| 5. 100% | Production | Stable 24h | Tech Lead |

### Rollback Triggers
- Error rate > 1% (5 min window)
- Latency P99 > 500ms (5 min window)
- Business metric drop > 10%
- Critical bug reportado

---

## Documentação Relacionada

- [ADR: {{spec.relatedAdrs[0] || "N/A"}}](../adr/)
- [Architecture Overview](../architecture-overview.md)
- [Coding Standards](../coding-standards.md)
- [Testing Strategy](../testing-strategy.md)

---

## Checklist de Pronto para Desenvolvimento

- [ ] Spec revisada e aprovada por Tech Lead
- [ ] ADRs referenciados aprovados
- [ ] Schemas de API validados (OpenAPI/Zod)
- [ ] Modelo de dados revisado (DB review)
- [ ] Threat model completado
- [ ] Test plan aprovado por QA
- [ ] Feature flag criada
- [ ] Runbook de rollback documentado
- [ ] Métricas de sucesso definidas com PM

---

*Tech Spec gerada automaticamente pelo Tech Lead Agent da Software Factory*
*Próxima revisão: Antes do início do desenvolvimento*