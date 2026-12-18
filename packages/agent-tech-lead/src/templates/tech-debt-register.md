# Technical Debt Register - {{projectId}}

**Projeto:** {{projectId}}
**Data:** {{timestamp}}
**Versão:** 1.0.0
**Status:** Draft

---

## Visão Geral

Este registro documenta todas as dívidas técnicas conhecidas, sua prioridade, impacto e plano de pagamento.

### Princípios
1. **Visibilidade** - Toda dívida conhecida está aqui
2. **Priorização** - Baseada em impacto × esforço × risco
3. **Ownership** - Cada item tem dono e data de revisão
4. **Pagamento Contínuo** - Alocar % de capacidade por sprint

---

## Classificação de Dívida

| Tipo | Descrição | Exemplos |
|------|-----------|----------|
| **Architecture** | Decisões arquiteturais que limitam evolução | Monolith vs microservices, coupling excessivo |
| **Code Quality** | Código difícil de manter/estender | God classes, duplicação, complexidade ciclomática |
| **Testing** | Cobertura insuficiente ou testes frágeis | Cobertura < 70%, testes flaky, sem E2E |
| **Documentation** | Docs ausentes, desatualizadas ou incorretas | ADRs faltando, API docs desatualizadas |
| **Infrastructure** | Configurações subótimas ou manuais | Sem IaC, deploy manual, scaling manual |
| **Security** | Vulnerabilidades conhecidas ou configurações inseguras | Dependencies outdated, secrets em código |
| **Performance** | Gargalos conhecidos não resolvidos | Queries N+1, bundle size grande, sem cache |
| **Dependencies** | Versões antigas, não mantidas | Node 16, React 17, libs deprecated |

---

## Registro de Dívidas

### 🔴 Crítico (Pagar Já - Próximas 2 Sprints)

| ID | Título | Tipo | Descrição | Impacto | Esforço | Risco | Dono | Prazo | Status |
|----|--------|------|-----------|---------|---------|-------|------|-------|--------|
| TD-001 | | | | | | | | | |
| TD-002 | | | | | | | | | |

### 🟠 Alto (Próximas 4 Sprints)

| ID | Título | Tipo | Descrição | Impacto | Esforço | Risco | Dono | Prazo | Status |
|----|--------|------|-----------|---------|---------|-------|------|-------|--------|
| TD-003 | | | | | | | | | |
| TD-004 | | | | | | | | | |

### 🟡 Médio (Próximos 3 Meses)

| ID | Título | Tipo | Descrição | Impacto | Esforço | Risco | Dono | Prazo | Status |
|----|--------|------|-----------|---------|---------|-------|------|-------|--------|
| TD-005 | | | | | | | | | |
| TD-006 | | | | | | | | | |

### 🟢 Baixo (Backlog - Revisar Trimestralmente)

| ID | Título | Tipo | Descrição | Impacto | Esforço | Risco | Dono | Prazo | Status |
|----|--------|------|-----------|---------|---------|-------|------|-------|--------|
| TD-007 | | | | | | | | | |
| TD-008 | | | | | | | | | |

---

## Métricas de Dívida Técnica

### Health Score (0-100)
| Métrica | Atual | Target | Tendência |
|---------|-------|--------|-----------|
| **Code Quality** (SonarQube) | | ≥ 80 | |
| **Test Coverage** | | ≥ 80% | |
| **Duplication** | | < 3% | |
| **Complexity** | | < 10 (avg) | |
| **Security Vulns** | | 0 Critical/High | |
| **Dependency Freshness** | | < 30 dias | |
| **Documentation Coverage** | | ≥ 90% | |

### Capacidade de Pagamento
- **Capacidade por sprint:** {{capacity || "20%"}} (configurável)
- **Dívida nova por sprint:** {{newDebt || "~5 items"}}
- **Dívida paga por sprint:** {{paidDebt || "~3 items"}}
- **Saldo líquido:** {{netDebt || "+2 items/sprint"}}

---

## Plano de Pagamento por Sprint

### Sprint Atual
| Item | Esforço Estimado | Responsável | Status |
|------|------------------|-------------|--------|
| | | | |

### Próximas Sprints
| Sprint | Itens Planejados | Capacidade Alocada |
|--------|------------------|-------------------|
| Sprint N+1 | | |
| Sprint N+2 | | |
| Sprint N+3 | | |

---

## Processo de Gestão

### Adicionar Nova Dívida
1. Criar issue com label `tech-debt`
2. Preencher template com todos campos
3. Tech Lead revisa e prioriza
4. Adicionar ao registro com ID sequencial

### Revisão Semanal (Tech Lead)
- [ ] Novas dívidas adicionadas?
- [ ] Prioridades ainda válidas?
- [ ] Itens "Crítico" têm plano de ação?
- [ ] Capacidade de pagamento realista?

### Revisão Trimestral (Time Todo)
- [ ] Health score melhorou/piorou?
- [ ] Top 5 dívidas ainda são as mesmas?
- [ ] Estratégia de pagamento funcionando?
- [ ] Ajustar % capacidade se necessário?

---

## Exemplos de Entradas

### TD-001: Migration to TypeScript Strict Mode
| Campo | Valor |
|-------|-------|
| **Tipo** | Code Quality |
| **Descrição** | 40% do codebase ainda usa `any`, `strict: false` em tsconfig legado |
| **Impacto** | Bugs em produção, dificulta refatoração, onboarding lento |
| **Esforço** | 13 pontos (3 devs × 1 sprint) |
| **Risco** | Alto - quebra builds se ativado sem preparação |
| **Dono** | Tech Lead + 2 devs |
| **Prazo** | Sprint 15-16 |
| **Plano** | 1. Habilitar strict em novo código 2. Migrar módulo por módulo 3. CI gate |

### TD-002: Missing Integration Tests for Payment Flow
| Campo | Valor |
|-------|-------|
| **Tipo** | Testing |
| **Descrição** | Fluxo crítico de pagamento só tem unit tests, sem integração com gateway real |
| **Impacto** | Risco de regressão em produção, rollback manual necessário |
| **Esforço** | 8 pontos (2 devs × 1 sprint) |
| **Risco** | Crítico - pagamentos são core business |
| **Dono** | Backend Lead + QA |
| **Prazo** | Sprint 14 |
| **Plano** | 1. Setup Testcontainers para gateway sandbox 2. Cobrir happy path + 3 error paths 3. Add to CI |

### TD-003: Manual Database Migrations
| Campo | Valor |
|-------|-------|
| **Tipo** | Infrastructure |
| **Descrição** | Migrations rodadas manualmente em produção, sem rollback automatizado |
| **Impacto** | Deploy arriscado, downtime não planejado, erro humano |
| **Esforço** | 5 pontos (1 dev × 3 dias) |
| **Risco** | Alto |
| **Dono** | DevOps |
| **Prazo** | Sprint 13 |
| **Plano** | 1. Integrar Prisma Migrate no CI/CD 2. Add rollback scripts 3. Blue-green deploy para DB |

---

## Ferramentas de Apoio

- **SonarQube** - Code quality metrics
- **Dependabot/Renovate** - Dependency freshness
- **CodeQL/Trivy** - Security vulnerabilities
- **Bundle Analyzer** - Bundle size tracking
- **Custom Scripts** - Architecture fitness functions

---

*Registro gerado automaticamente pelo Tech Lead Agent da Software Factory*
*Revisão obrigatória: Toda sprint planning + Trimestral completa*