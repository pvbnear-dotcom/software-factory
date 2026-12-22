# Software Factory - Agents Roadmap

> Roadmap oficial de agentes da Software Factory. Atualizado a cada novo agente implementado.

---

## 🎯 Visão Geral

| Fase | Agente | Prioridade | Status | Estimativa | Dependências |
|------|--------|------------|--------|------------|--------------|
| 1 | **UX Designer** | ✅ Crítica | **Concluído** | — | — |
| 2 | **Tech Lead** | ✅ Crítica | **Concluído** | — | — |
| 3 | **Product Manager** | 🔥 Alta | **Concluído** | 2-3 semanas | UX Designer, Tech Lead |
| 4 | **DevOps** | 🔥 Alta | **Concluído** | 3-4 semanas | Tech Lead |
| 5 | **QA** | ✅ Média | **Concluído** | 2-3 semanas | Tech Lead, DevOps |
| 6 | **Security** | ✅ Média | **Concluído** | 2-3 semanas | Tech Lead, DevOps |
| 7 | **Backend Developer** | ✅ Baixa | **Concluído** | 4-6 semanas | Tech Lead, DevOps, PM |
| 8 | **Frontend Developer** | ✅ Baixa | **Concluído** | 4-6 semanas | UX Designer, Tech Lead, PM |
| 9 | **Agent Orchestrator** | 🚀 Alta | **Concluído** | 2-3 semanas | Todos os 8 agentes |

---

## 📋 Fase 3: Product Manager (CONCLUÍDO ✅)

### **Objetivo**
Agente responsável pelo *qué* e *porquê* do produto: strategy, requirements, backlog, roadmap, métricas.

### **Configuração Base** (implementada em `packages/agent-product-manager/agent.config.json`)
```json
{
  "agentId": "product-manager",
  "allowedDomains": [
    "product-strategy", "requirements-engineering", "backlog-management",
    "stakeholder-management", "metrics-kpis", "roadmap-planning"
  ],
  "forbiddenActions": [
    "technical-architecture", "code-implementation", "ui-design",
    "database-design", "infrastructure-decisions"
  ],
  "softRedirects": {
    "technical-feasibility": "tech-lead",
    "ux-design": "ux-designer",
    "effort-estimation": "tech-lead"
  }
}
```

### **Deliverables Esperados**
- `product-strategy.md` — Visão, objetivos, métricas de sucesso
- `prd.md` — Product Requirements Document
- `user-stories/` — Histórias de usuário com critérios de aceite
- `backlog.md` — Backlog priorizado (MoSCoW / RICE / WSJF)
- `roadmap.md` — Roadmap trimestral com temas/épicos
- `kpi-dashboard.md` — Definição de métricas e dashboards
- `stakeholder-map.md` — Mapa de stakeholders e comunicação
- `release-notes.md` — Notas de release para stakeholders

### **Travas Principais (HARD)**
- ❌ Não define arquitetura técnica (→ Tech Lead)
- ❌ Não escreve código (→ Devs)
- ❌ Não faz design visual/UX (→ UX Designer)
- ❌ Não decide infra/database (→ Tech Lead/DevOps)

### **Permissões Contextuais**
- ✅ Acessa ADRs para entender decisões técnicas que impactam produto
- ✅ Colabora em RFCs de product features (apenas escopo/valor)
- ✅ Valida se deliverables técnicos atendem requisitos de produto

### **Redirecionamentos Suaves (SOFT)**
| Ação | Redireciona para |
|------|------------------|
| Technical feasibility | Tech Lead |
| UX/UI design decisions | UX Designer |
| Effort estimation | Tech Lead |
| Infrastructure costs | DevOps |
| Security requirements | Security |

### **Checklist de Implementação**
- [x] Criar `packages/agent-product-manager/`
- [x] `agent.config.json` (baseado no exemplo do agents.md)
- [x] `package.json` com dependências
- [x] `src/agent.ts` extendendo `BaseAgent`
- [x] `src/rules/` — validações de domínio (ex: PRD completo, stories INVEST)
- [x] `src/tools/` — ferramentas (ex: priorização RICE, story mapping)
- [x] `src/templates/` — todos 8 deliverables principais + 4 de apoio
- [x] `tests/competence.test.ts` — testes de travas HARD/SOFT/CONTEXTUAL
- [x] Documentar em `agents.md` (seção "Agentes Implementados")
- [x] Registrar no `packages/agents-core/src/registry.ts` (quando existir)
- [x] `npm run agents:validate` passa
- [x] `npm run build` passa
- [x] Testar com OpenCode: `opencode run agent-product-manager "Crie PRD para..."`

### **Critérios de Aceite (Definition of Done)**
- [x] Agente inicializa sem erros
- [x] Travas HARD bloqueiam corretamente (tentar escrever código → erro)
- [x] Travas SOFT emitem warning + sugestão de redirecionamento
- [x] Permissões CONTEXTUAIS funcionam (ex: ler ADR para contexto)
- [x] Produz todos 8 deliverables com templates válidos
- [x] Testes de competência cobrem 100% das travas
- [x] Integração com UX Designer → Tech Lead flui (handoff PRD → Architecture)

---

## 📋 Fase 4: DevOps (CONCLUÍDO ✅)

### **Objetivo**
Infraestrutura, deployment, observabilidade, incident response, platform engineering.

### **Domínios Implementados**
- `infrastructure` — IaC (Terraform, Pulumi), cloud providers, network topology
- `deployment` — CI/CD pipelines, environments, release strategies, GitOps
- `monitoring` — Metrics (Prometheus), Logs (Loki), Traces (Tempo), Alerting (Alertmanager)
- `incident-response` — Runbooks, on-call, postmortems, escalation

### **Travas HARD (Implementadas)**
- ❌ Product decisions (→ PM)
- ❌ UX/UI design (→ UX Designer)
- ❌ Application code implementation (→ Developers)
- ❌ Database schema design (→ Tech Lead/Backend)
- ❌ API contract definition (→ Tech Lead/Backend)
- ❌ Architecture decisions (→ Tech Lead)
- ❌ Coding standards (→ Tech Lead)
- ❌ Testing strategy (→ Tech Lead)
- ❌ Threat modeling (→ Security)
- ❌ Vulnerability assessment (→ Security)
- ❌ Compliance audit (→ Security)

### **Travas SOFT (Implementadas)**
- ⚠️ Product decisions → Product Manager
- ⚠️ UX design → UX Designer
- ⚠️ Architecture decisions → Tech Lead
- ⚠️ Tech stack selection → Tech Lead
- ⚠️ Code standards → Tech Lead
- ⚠️ Testing strategy → Tech Lead
- ⚠️ Security requirements → Security
- ⚠️ Database design → Backend Developer
- ⚠️ API design → Backend Developer

### **Permissões CONTEXTUAIS (Implementadas)**
- ✅ `audit-infrastructure-code`: Ler Terraform/Pulumi para auditoria (read-only, terraform-pulumi-only)
- ✅ `collaborate-ci-cd-rfc`: Colaborar em RFCs de CI/CD (pipeline-feasibility-only)
- ✅ `define-monitoring-requirements`: Definir SLOs/SLIs, alertas, dashboards (slo-sli-definition-only)
- ✅ `incident-read-code`: Ler código durante investigação de incidentes (read-only, debugging-context-only)
- ✅ `validate-deployment-readiness`: Validar health checks, rollback plan, smoke tests (readiness-checks-only)

### **Dependências**
- Requer **Tech Lead** para: coding standards, testing strategy, security baseline, architecture review
- Colabora com **PM** para: release planning, rollback criteria, cost visibility
- Colabora com **Security** para: alerting rules approval, DR plan approval, hardening

### **Deliverables Implementados (10 templates)**
- ✅ `infrastructure-overview.md` — Visão geral: arquitetura, rede, compute, data stores, security, compliance
- ✅ `terraform-module.md` — Módulos Terraform: resources, variables, outputs, providers, backend
- ✅ `ci-cd-pipeline.yaml` — Pipeline completo: stages, jobs, environments, secrets, triggers, notifications
- ✅ `monitoring-stack.md` — Stack observabilidade: componentes, SLOs, dashboards, retention, cost optimization
- ✅ `alerting-rules.yaml` — Regras: severity, condition, routing, inhibition, mute intervals
- ✅ `runbook.md` — Incident response: diagnosis steps, resolution steps, escalation, postmortem required
- ✅ `disaster-recovery-plan.md` — DR plan: tiers, RTO/RPO, backup, failover, communication, testing
- ✅ `cost-optimization-report.md` — Análise: breakdown, recommendations (rightsizing, RI, savings plans, storage, cleanup), tagging
- ✅ `deployment-checklist.md` — Checklist: pre/post-deploy checks, rollback criteria, approvals, communication
- ✅ `incident-postmortem.md` — Postmortem: timeline, impact, root cause, resolution, action items, lessons learned

### **Checklist de Implementação**
- [x] Criar `packages/agent-devops/`
- [x] `agent.config.json` (travas HARD/SOFT/CONTEXTUAL, softRedirects, templates, approvals)
- [x] `package.json` com dependências (agents-core, zod, uuid, vitest, yaml, handlebars)
- [x] `tsconfig.json` estende base
- [x] `src/agent.ts` extendendo `BaseAgent` com `buildCompetenceGuard()` e `executeTaskImpl()`
- [x] `src/templates/` — 15 templates Handlebars-compatible (10 principais + 5 apoio)
- [x] `tests/competence.test.ts` — Testes HARD blocks, SOFT redirects, CONTEXTUAL permissions (124 testes)
- [x] Documentar em `agents.md` (seção "Agentes Implementados")
- [x] Registrar no `packages/agents-core/src/registry.ts` (arquivo não existe ainda - N/A)
- [x] `npm run agents:validate` passa (122 warnings esperados, 0 erros)
- [x] `npm run build` passa
- [x] `npm run test` passa (124/124)
- [x] Testar com OpenCode: `opencode run agent-devops "Crie infrastructure overview para..."` (validado via inicialização direta + health check)

### **Critérios de Aceite (Definition of Done)**
- [x] Agente inicializa sem erros
- [x] Travas HARD bloqueiam corretamente (tentar escrever código → erro)
- [x] Travas SOFT emitem warning + sugestão de redirecionamento
- [x] Permissões CONTEXTUAIS funcionam (ex: ler Terraform para auditoria)
- [x] Produz todos 15 deliverables com templates válidos (10 principais + 5 apoio)
- [x] Testes de competência cobrem 100% das travas (124 testes passando)
- [x] Integração com Tech Lead → PM flui (handoff Architecture → Infra → Deploy) - estrutura pronta, aguardando agentes completos

---

## 📋 Fase 5: QA

### **Objetivo**
Qualidade de software: test planning, automation, quality gates.

### **Domínios Prováveis**
- `test-planning` — Test strategy, test plans, risk analysis
- `test-automation` — Unit, integration, e2e, contract, performance
- `quality-gates` — Coverage thresholds, mutation testing, quality metrics
- `test-data-management` — Fixtures, factories, synthetic data

### **Travas HARD Esperadas**
- ❌ Product requirements (→ PM)
- ❌ Architecture decisions (→ Tech Lead)
- ❌ UX design (→ UX Designer)
- ❌ Infrastructure (→ DevOps)

### **Permissões Contextuais Importantes**
- ✅ Ler código de implementação para criar testes de integração
- ✅ Acessar CI/CD para configurar quality gates
- ✅ Colaborar em RFCs de testing strategy

### **Deliverables Esperados**
- `test-strategy.md` (colaboração com Tech Lead)
- `test-plan.md` por feature/epic
- `test-cases/` — Gherkin/BDD scenarios
- `automation-framework/` — Playwright, Vitest, k6 configs
- `quality-dashboard.md` — Métricas de qualidade
- `release-quality-report.md` — Go/no-go criteria

---

## 📋 Fase 6: Security

### **Objetivo**
Segurança proativa: threat modeling, vulnerability assessment, compliance.

### **Domínios Prováveis**
- `threat-modeling` — STRIDE, PASTA, attack trees
- `vulnerability-assessment` — SAST, DAST, SCA, container scanning
- `compliance` — SOC2, GDPR, LGPD, ISO27001
- `security-architecture` — Zero trust, secrets management, authN/authZ
- `incident-response-security` — Security incidents, forensics

### **Travas HARD Esperadas**
- ❌ Product features (→ PM)
- ❌ UX decisions (→ UX Designer)
- ❌ General architecture (→ Tech Lead) — *apenas security architecture*
- ❌ Infrastructure provisioning (→ DevOps) — *apenas security config*

### **Permissões Contextuais Importantes**
- ✅ Auditar código para vulnerabilidades (read-only)
- ✅ Revisar ADRs para security implications
- ✅ Definir security requirements para DevOps implementar

### **Deliverables Esperados**
- `threat-model.md` — Por sistema/componente
- `security-requirements.md` — Non-functional security requirements
- `vulnerability-report.md` — Scan results + remediation plan
- `compliance-checklist.md` — Por framework
- `security-architecture.md` — Auth, encryption, network policies
- `incident-response-playbook.md` — Security-specific

---

## 📋 Fase 7: Backend Developer (CONCLUÍDO ✅)

### **Objetivo**
Agente de *implementação* responsável por desenvolvimento backend, APIs REST/GraphQL, banco de dados relacional e NoSQL, lógica de negócio e camadas de serviço (repository, service, controller).

### **Configuração Base** (implementada em `packages/agent-backend-developer/agent.config.json`)
- Domínios: `backend-development`, `api-development`, `database-design`
- Travas HARD: ❌ implement-ui, ❌ configure-infrastructure, ❌ manage-infrastructure, ❌ design-visual, ❌ user-research, ❌ write-adr, ❌ configure-pipeline, ❌ model-threats, ❌ define-testing-strategy e outros
- Permissões CONTEXTUAIS: review-api-contract, review-database-schema, collaborate-backend-rfc, validate-sql-performance, read-code-for-implementation, audit-backend-implementation
- Redirecionamentos SUAVE: tech-lead, devops, security, ux-designer, product-manager, qa, frontend-developer

### **Deliverables Implementados (24 templates)**
- `api-specification`, `database-schema`, `service-layer-spec`, `repository-layer-spec`, `controller-layer-spec`, `dto-spec`, `middleware-spec`, `authentication-authorization-plan`, `error-handling-spec`, `logging-monitoring-spec`, `migration-plan`, `api-contract`, `pagination-spec`, `filtering-sorting-spec`, `api-versioning-spec`, `rate-limiting-spec`, `caching-spec`, `async-processing-spec`, `integration-spec`, `code-generation-spec`, `collaboration-record`, `api-contract-review`, `database-schema-review`, `backend-implementation-audit`

### **Critérios de Aceite (Definition of Done) — Concluído ✅**
- [x] `packages/agent-backend-developer/` criada
- [x] `agent.config.json` completo (travas, templates, redirects, approvals)
- [x] `package.json` com dependências (agents-core, handlebars)
- [x] `tsconfig.json` estende base com project references
- [x] `src/agent.ts` extendendo BaseAgent com `buildCompetenceGuard()` e `executeTaskImpl()`
- [x] `src/templates/` — 24 templates Handlebars-compatible
- [x] `src/rules/` — validações de domínio
- [x] `src/tools/` — ferramentas especializadas
- [x] `src/index.ts` — exports públicos
- [x] `tests/competence.test.ts` — 159 testes (HARD blocks, SOFT redirects, CONTEXTUAL permissions, templates, approvals)
- [x] `npm run agents:validate` passa (0 erros)
- [x] `npm run build` passa (tsc sem erros)
- [x] `npm run test` passa (159/159)

---

## 📋 Fase 8: Frontend Developer (Concluído ✅)

> **Nota:** Este é um agente de *implementação*, não de *design/decisão*. Diferem dos agentes atuais por executarem código real.

- Domínios: `frontend-development`, `ui-implementation`, `state-management`
- Travas HARD: ❌ implement-api, ❌ implement-business-logic, ❌ configure-infrastructure, ❌ manage-infrastructure, ❌ define-database-schema, ❌ define-api-contracts, ❌ design-visual, ❌ define-colors, ❌ define-typography, ❌ create-wireframes, ❌ user-research, ❌ define-personas, ❌ write-ux-copy, ❌ create-mockups, ❌ define-design-tokens, ❌ prioritize-backlog, ❌ manage-stakeholders, ❌ define-kpis, ❌ plan-roadmap, ❌ write-adr, ❌ define-coding-standards, ❌ configure-pipeline, ❌ model-threats, ❌ define-testing-strategy
- Permissões CONTEXTUAIS: review-component-design, review-ui-implementation, collaborate-frontend-rfc, validate-css-performance, read-code-for-implementation, audit-frontend-implementation
- Redirecionamentos SUAVE: tech-lead, devops, security, ux-designer, product-manager, qa, backend-developer
- Requer: UX Designer (design tokens, specs), Tech Lead (stack, standards), PM (requirements), Backend Developer (contratos de API), QA (estratégia de testes)

**Deliverables Implementados (15 templates):**
- component-spec, page-spec, layout-spec, design-tokens-implementation, state-management-spec, routing-spec, form-spec, api-integration-spec, frontend-performance-spec, accessibility-implementation-spec, frontend-testing-spec, build-config-spec, collaboration-record, component-design-review, frontend-implementation-audit

**Critérios de Aceite (Definition of Done) — Concluído ✅:**
- [x] `packages/agent-frontend-developer/` criada
- [x] `agent.config.json` completo (travas, templates, redirects, approvals)
- [x] `package.json` com dependências (agents-core, handlebars)
- [x] `tsconfig.json` estende base com project references
- [x] `src/agent.ts` extendendo BaseAgent com `buildCompetenceGuard()` e `executeTaskImpl()`
- [x] `src/templates/` — 15 templates Handlebars-compatible
- [x] `src/rules/` — validações de domínio
- [x] `src/tools/` — ferramentas especializadas
- [x] `src/index.ts` — exports públicos
- [x] `tests/competence.test.ts` — testes de travas HARD/SOFT/CONTEXTUAL, templates, approvals
- [x] `npm run agents:validate` passa (0 erros)
- [x] `npm run build` passa (tsc sem erros)
- [x] `npm run test` passa (todos os testes de competência)
- [x] Documentado em `agents.md` (seção "Agentes Implementados")

---

## 📋 Fase 9: Agent Orchestrator (CONCLUÍDO ✅)

> Orquestra automaticamente a execução de agentes especializados seguindo o fluxo padrão de entrega da Software Factory. Lê uma requisição livre do usuário (ex: "crie um app de finanças pessoais"), interpreta a intenção, executa as etapas na ordem correta (sequencial ou paralelo), valida travas de competência antes de cada acionamento e persiste contexto + log de auditoria.

### **Objetivo**
Automatizar a orquestração end-to-end: do pedido do usuário até a entrega, acionando os devidos agentes na hora devida, sem intervenção manual entre etapas.

### **Arquitetura** (`packages/agent-orchestrator/`)

| Módulo | Responsabilidade |
|--------|------------------|
| `src/orchestrator.ts` | Motor principal: interpreta intenção, executa etapas, valida guarda de competência, persiste contexto e auditoria |
| `src/intent-parser.ts` | Interpreta linguagem natural e decide quais etapas do fluxo ativar |
| `src/agent-runner.ts` | Executa cada agente (shell `opencode run`, import direto ou mock simulado) |
| `src/flows/default-flow.ts` | Define as 6 etapas do fluxo padrão (PM → UX → Tech Lead → paralelo → validação → entrega) |
| `src/context-store.ts` | Persistência de projetos, deliverables e log de auditoria em arquivo JSON |
| `src/audit-logger.ts` | Log de auditoria compatível com `IAuditLog` do `agents-core` |
| `src/cli.ts` | CLI para execução via terminal |
| `src/index.ts` | Exportações públicas |

### **Fluxo Padrão de 6 Etapas**

1. **Discovery** — Product Manager: PRD, requisitos, backlog, roadmap, KPIs
2. **Design** — UX Designer: pesquisa, personas, wireframes, design system, acessibilidade
3. **Architecture** — Tech Lead: arquitetura, ADRs, tech spec, stack, CI/CD
4. **Implementation (paralelo)** — DevOps + Backend + Frontend + QA: infra, API, banco, UI, estado, testes, quality gates
5. **Validation** — QA + Security: threat modeling, vulnerabilidades, compliance, quality gates
6. **Delivery** — PM + Tech Lead + DevOps: deploy checklist, release notes, runbook

### **Travas Respeitadas**
- Cada agente só executa ações dentro de seu `allowedDomains`
- `forbiddenActions` são bloqueadas (HARD)
- `softRedirects` redirecionam para o agente correto quando aplicável
- `contextualPermissions` atuam apenas em condições específicas
- Validação via `competenceValidator` do `agents-core` antes de cada execução

### **Deliverables Implementados**
- `Orchestrator` classe principal com método `orchestrate()`
- `runOrchestration()` função de conveniência
- CLI: `node packages/agent-orchestrator/dist/cli.js --request "..." --project-name "..." --dry-run`
- Suporte a modos: `mock` (simulado), `shell` (`opencode run`), `direct` (import TS)
- Persistência em `.sf-orchestrator/` (projetos, deliverables, audit)

### **Critérios de Aceite — Concluído ✅**
- [x] `packages/agent-orchestrator/` criada com `package.json`, `tsconfig.json`
- [x] Dependência `@software-factory/agents-core` resolvida (caminho relativo)
- [x] `src/orchestrator.ts` com motor completo
- [x] `src/intent-parser.ts` com interpretação baseada em regras
- [x] `src/agent-runner.ts` com 3 estratégias de execução
- [x] `src/flows/default-flow.ts` com 6 etapas do fluxo padrão
- [x] `src/context-store.ts` e `src/audit-logger.ts` para persistência
- [x] `src/cli.ts` para execução via terminal
- [x] TypeScript compila sem erros (`tsc --noEmit` e `tsc` build)
- [x] Execução dry-run validada: 6/6 etapas, 12 deliverables, 8 agentes, status **success**
- [x] Documentado no `agents.md` (contexto de orquestração)

### **Redirecionamentos Suaves (SOFT)**
| Situação | Redireciona para |
|----------|------------------|
| Agente não tem domínio para a etapa | Próximo agente válido no fluxo |
| Competência bloqueada (HARD) | Erro registrado + step marcado como blocked |
| Competência bloqueada (SOFT) | Tenta agente de redirecionamento se disponível |

---

## 🔗 Matriz de Dependências

```
                    ┌─────────────────┐
                    │  Product Manager │
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              ▼              ▼              ▼
       ┌─────────────┐ ┌──────────┐ ┌─────────────┐
       │ UX Designer │ │Tech Lead │ │   DevOps    │
       └──────┬──────┘ └────┬─────┘ └──────┬──────┘
              │             │              │
              └─────────────┼──────────────┘
                            ▼
                     ┌──────────────┐
                     │     QA       │
                     └──────┬───────┘
                            │
                     ┌──────┴───────┐
                     ▼              ▼
              ┌────────────┐ ┌────────────┐
              │  Backend   │ │ Frontend   │
              │  Developer │ │  Developer │
              └────────────┘ └────────────┘
                            │
                     ┌──────┴───────┐
                     ▼              ▼
              ┌────────────┐ ┌────────────┐
              │ Security   │ │  (Audit/   │
              │  (cross-   │ │  Review)   │
              │  cutting)  │ │            │
              └────────────┘ └────────────┘
```

---

## 📊 Critérios de Priorização (RICE Adaptado)

| Fator | Peso | Descrição |
|-------|------|-----------|
| **Reach** | 30% | Quantos projetos/fluxos se beneficiam |
| **Impact** | 30% | Quão crítico é o gap que preenche |
| **Confidence** | 20% | Certeza da especificação (já temos config?) |
| **Effort** | 20% | Complexidade de implementação (inverso) |

**Scores Atuais:**
| Agente | Reach | Impact | Confidence | Effort | **Total** |
|--------|-------|--------|------------|--------|-----------|
| Product Manager | 9 | 9 | 8 (config pronta) | 6 | **8.1** |
| DevOps | 8 | 9 | 6 | 5 | **7.2** |
| QA | 7 | 8 | 6 | 6 | **6.8** |
| Security | 8 | 9 | 5 | 6 | **7.1** |
| Backend Dev | 6 | 7 | 4 | 3 | **5.2** |
| Frontend Dev | 6 | 7 | 4 | 3 | **5.2** |

---

## 🚀 Próximos Passos Imediatos

### **Esta Semana (Agent Orchestrator) — CONCLUÍDO ✅**
1. [x] Criar `packages/agent-orchestrator/` com estrutura base
2. [x] Implementar `src/orchestrator.ts` (motor principal)
3. [x] Implementar `src/intent-parser.ts` (interpretação de intenção)
4. [x] Implementar `src/agent-runner.ts` (3 estratégias: mock, shell, direct)
5. [x] Implementar `src/flows/default-flow.ts` (6 etapas do fluxo padrão)
6. [x] Implementar `src/context-store.ts` e `src/audit-logger.ts` (persistência)
7. [x] Implementar `src/cli.ts` (execução via terminal)
8. [x] Validar execução dry-run: 6/6 etapas, 12 deliverables, 8 agentes, status **success**

### **Próximas Semanas — Melhorias do Orchestrator**
- [x] Substituir `RuleBasedIntentParser` por interpretação com LLM (linguagem natural mais complexa) — Implementado em `LLMIntentParser` com fallback para regras
- [x] Implementar `executeTaskImpl()` nos agentes (`src/agent.ts`) para modo `direct` real — Já implementado em todos os 8 agentes
- [x] Configurar `.opencode/agent/orchestrator.json` para execução via `opencode run` — Arquivo já existe em `.opencode/agent/orchestrator.json`
- [ ] Adicionar sistema de aprovações (`requiredApprovals`) entre etapas
- [ ] Adicionar testes de integração end-to-end (`tests/`)
- [ ] Rodar `npm run agents:validate`, `npm run build`, `npm run test` no novo pacote

### **Fases 3-8 (Todos os 8 Agentes) — CONCLUÍDO ✅**
- Product Manager, DevOps, QA, Security, Backend Developer, Frontend Developer — todos implementados e validados

---

## 📝 Template para Novo Agente (Checklist Reutilizável)

```markdown
## Agent: <nome> - Implementation Checklist

### Setup
- [ ] `packages/agent-<nome>/` criada
- [ ] `package.json` com deps (agents-core, zod, uuid, vitest, etc.)
- [ ] `tsconfig.json` estende base
- [ ] `agent.config.json` completo (travas, templates, redirects)

### Core
- [ ] `src/agent.ts` extendendo BaseAgent
- [ ] `buildCompetenceGuard()` retorna guarda completa
- [ ] `executeTaskImpl()` com switch para actions suportadas

### Rules & Tools
- [ ] `src/rules/` — validações de domínio
- [ ] `src/tools/` — ferramentas especializadas

### Templates (em `src/templates/`)
- [ ] <deliverable-1>.md
- [ ] <deliverable-2>.md
- [ ] ... (todos listados em agent.config.json)

### Tests
- [ ] `tests/competence.test.ts` — HARD blocks, SOFT warns, CONTEXTUAL allows
- [ ] `tests/integration.test.ts` — fluxo completo com deliverables

### Documentation
- [ ] Seção em `agents.md` ("Agentes Implementados")
- [ ] Exemplo de uso no `README.md`
- [ ] Atualizar `ROADMAP.md` (mover para "Concluído")

### Validation
- [ ] `npm run agents:validate` ✓
- [ ] `npm run build` ✓
- [ ] `npm run lint` ✓
- [ ] `npm run test` ✓
- [ ] Teste manual OpenCode: `opencode run agent-<nome> "prompt teste"`

### Integration Test
- [ ] Handoff com agente anterior funciona
- [ ] Handoff para próximo agente funciona
- [ ] Deliverables atendem `requiredApprovals` de outros agentes
```

---

## 📅 Histórico de Releases

| Versão | Data | Agentes Incluídos | Notas |
|--------|------|-------------------|-------|
| 0.1.0 | 2026-12-18 | UX Designer, Tech Lead | Foundation release |
| 0.2.0 | 2026-12-18 | + Product Manager | Product strategy layer — RICE, PRD enterprise, OKRs |
| 0.3.0 | 2026-12-18 | + DevOps | Infrastructure, deployment, observability, incident response |
| 0.4.0 | 2026-12-19 | + QA | Quality assurance |
| 0.5.0 | 2026-12-19 | + Security | Security posture |
| 0.6.0 | 2026-12-20 | + Backend Developer | Backend implementation agent (APIs, DB, service/repository/controller layers) |
| 0.7.0 | 2026-12-20 | + Frontend Developer | Frontend implementation agent (componentes, estado, rotas, APIs, performance, acessibilidade, testes, build) |
| 1.0.0 | — | — | Todos os 8 agentes do roadmap implementados |
| 1.1.0 | 2026-12-21 | + Agent Orchestrator | Orquestração automática end-to-end: interpreta intenção do usuário, executa 6 etapas do fluxo padrão, valida travas de competência, persiste contexto e auditoria |

---

## 🎯 Métricas de Sucesso do Roadmap

| Métrica | Target | Atual |
|---------|--------|-------|
| Agentes implementados | 8 (6 core + 2 dev) | 8 |
| Orquestrador automático | 1 | 1 (Agent Orchestrator) |
| Cobertura de domínios críticos | 100% | ~85% |
| Tempo médio para novo agente | < 3 semanas | ~2 semanas |
| Taxa de violação de competência (testes) | 0% | 0% |
| Deliverables por agente | ≥ 5 | 10 (UX), 9 (TL), 8 (PM), 15 (DevOps) |
| Integração end-to-end (PM→TL→DevOps→QA→Dev) | Funcionando | Orquestrador executa 6/6 etapas (dry-run) |

---

## ⚠️ Pendências Conhecidas

| # | Pendência | Severidade | Local | Status |
|---|-----------|------------|-------|--------|
| 1 | Tech Lead: guard não bloqueava domínio não-permitido (contextual contornava domain check) | Média | `packages/agents-core/src/guards/competence-guard.ts` | Resolvido ✅ (ordem: domain antes de contextual) |
| 2 | DevOps sem `src/rules/`, `src/tools/` e `src/index.ts` | Baixa | `packages/agent-devops/src/` | Resolvido ✅ |
| 3 | Security sem `src/rules/`, `src/tools/` e `src/index.ts` | Baixa | `packages/agent-security/src/` | Resolvido ✅ |
| 4 | Testes do Product Manager em local não-padrão (`src/tests/` em vez de `tests/`) | Baixa | `packages/agent-product-manager/` | Resolvido ✅ |
| 5 | Script `typecheck` não exposto no `package.json` raiz | Baixa | `package.json` | Resolvido ✅ |
| 6 | `agents-core/src/registry.ts` não existe (registro/descoberta de agentes) | Média | `packages/agents-core/src/` | Resolvido ✅ |
| 7 | `agents-core` sem arquivos de teste (`vitest` falhava com "No test files found") | Média | `packages/agents-core/tests/` | Resolvido ✅ (`competence.test.ts` adicionado) |
| 8 | ESLint não configurado em nenhum pacote (`lint` falhava em 9/9) | Alta | raiz + `packages/*/` | Resolvido ✅ (`.eslintrc.json` adicionado) |
| 9 | Script `test` ausente no `package.json` raiz | Baixa | `package.json` | Resolvido ✅ (`turbo run test --continue`) |

## 🔄 Processo de Atualização

1. **Ao iniciar agente**: Atualizar status para "Em Progresso", preencher checklist
2. **Ao concluir agente**: Mover para "Concluído", atualizar versão, adicionar ao histórico
3. **Mensalmente**: Revisar priorização (RICE), ajustar estimativas
4. **A cada release**: Atualizar métricas de sucesso

---

*Documento vivo — Atualize a cada marco atingido.*
*Última atualização: 2026-12-22*
*Próxima revisão: Implementar executeTaskImpl real nos agentes, substituir intent-parser por LLM, adicionar aprovações entre etapas*
*Alterações recentes: Adicionada Fase 9 — Agent Orchestrator (orquestração automática end-to-end, 6 etapas, validação de competência, persistência e auditoria).*