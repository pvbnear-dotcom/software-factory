# Software Factory - Personal Agent Ecosystem

## Visão Geral

Este monorepo serve como **fábrica de software pessoal** - um ecossistema de agentes especializados que colaboram para criar projetos de software de alta qualidade, consistentes e bem arquitetados.

Cada agente possui:
- **Domínio de competência** bem definido
- **Regras e travas** que impedem execução fora de sua especialidade
- **Interfaces padronizadas** para colaboração
- **Contexto persistente** via arquivos de memória

## Arquitetura do Monorepo

```
software-factory/
├── agents.md                 # Este arquivo - contexto global
├── package.json              # Workspace root (Turborepo)
├── turbo.json                # Configuração Turborepo
├── packages/
│   ├── agents-core/          # Núcleo compartilhado dos agentes
│   │   ├── src/
│   │   │   ├── types/        # Tipos TypeScript compartilhados
│   │   │   ├── interfaces/   # Interfaces de comunicação
│   │   │   ├── guards/       # Validações/travas de competência
│   │   │   ├── context/      # Gerenciamento de contexto
│   │   │   └── index.ts      # Exports públicos
│   │   └── package.json
│   ├── agent-ux-designer/    # Agente UX Designer
│   │   ├── src/
│   │   │   ├── agent.ts      # Implementação principal
│   │   │   ├── rules/        # Regras de negócio
│   │   │   ├── tools/        # Ferramentas especializadas
│   │   │   └── templates/    # Templates de deliverables
│   │   ├── agent.config.json # Configuração e travas
│   │   └── package.json
│   ├── agent-tech-lead/      # Agente Tech Lead
│   │   ├── src/
│   │   │   ├── agent.ts
│   │   │   ├── rules/
│   │   │   ├── tools/
│   │   │   └── templates/
│   │   ├── agent.config.json
│   │   └── package.json
│   ├── agent-product-manager/ # Agente Product Manager (futuro)
│   ├── agent-devops/          # Agente DevOps (futuro)
│   ├── agent-qa/              # Agente QA (futuro)
│   └── agent-security/        # Agente Security (futuro)
├── scripts/
│   └── validate-agents.js    # Validação de integridade dos agentes
└── .github/
    └── workflows/            # CI/CD para validação contínua
```

## Princípios Fundamentais

### 1. Princípio da Especialização Estrita
> **Cada agente executa APENAS tarefas dentro de seu domínio.** Tentativas de delegação fora do escopo são bloqueadas por travas programáticas.

### 2. Princípio da Comunicação Explícita
> Agentes comunicam-se **apenas** através de interfaces tipadas (`AgentMessage`, `TaskRequest`, `Deliverable`). Não há estado compartilhado implícito.

### 3. Princípio da Auditoria
> Toda ação de agente é logada com: `timestamp`, `agentId`, `action`, `input`, `output`, `decisionRationale`.

### 4. Princípio da Composição
> Agentes complexos são compostos de sub-agentes especializados, não tentam fazer tudo.

## Sistema de Travas (Competence Guards)

### Níveis de Trava

| Nível | Descrição | Exemplo |
|-------|-----------|---------|
| **HARD** | Bloqueio programático - lança erro | UX Designer tentando escrever código de infraestrutura |
| **SOFT** | Aviso + redirecionamento sugerido | Tech Lead sugerindo refatoração de UI (fora do escopo) |
| **CONTEXTUAL** | Permitido apenas com contexto específico | QA acessando código para criar testes de integração |

### Implementação das Travas

```typescript
// packages/agents-core/src/guards/competence-guard.ts

export interface CompetenceGuard {
  agentId: string;
  allowedDomains: Domain[];
  forbiddenActions: Action[];
  contextualPermissions: ContextualPermission[];
}

export function validateCompetence(
  guard: CompetenceGuard,
  action: AgentAction,
  context: ExecutionContext
): GuardResult {
  // 1. Verifica domínio permitido
  if (!guard.allowedDomains.includes(action.domain)) {
    return { allowed: false, reason: HARD_BLOCK, redirectTo: suggestAgent(action.domain) };
  }

  // 2. Verifica ações explicitamente proibidas
  if (guard.forbiddenActions.includes(action.type)) {
    return { allowed: false, reason: HARD_BLOCK, explanation: "Ação fora do escopo do agente" };
  }

  // 3. Verifica permissões contextuais
  const contextual = guard.contextualPermissions.find(p => p.condition(context));
  if (contextual) {
    return { allowed: true, level: "CONTEXTUAL", constraints: contextual.constraints };
  }

  return { allowed: true, level: "NORMAL" };
}
```

## Agentes Implementados

### 1. UX Designer (`agent-ux-designer`)

**Domínio:** Experiência do usuário, interface, usabilidade, design system

**Competências Permitidas:**
- Research de usuário e definição de personas
- Wireframes, mockups, protótipos
- Design system e component library specs
- User flows e journey maps
- Testes de usabilidade e heurísticas
- Especificação de acessibilidade (WCAG)
- Design tokens (cores, tipografia, spacing, motion)

**Travas HARD (Bloqueadas):**
- ❌ Escrever código de implementação (React, CSS, etc.)
- ❌ Decisões de arquitetura técnica (banco, API, infra)
- ❌ Configuração de build/CI/CD
- ❌ Definição de schemas de banco de dados
- ❌ Implementação de lógica de negócio

**Travas SOFT (Aviso + Redirecionamento):**
- ⚠️ Sugestões de performance frontend → Redireciona para Tech Lead
- ⚠️ Definição de breakpoints técnicos → Redireciona para Tech Lead

**Permissões CONTEXTUAIS:**
- ✅ Acessar código existente para *auditar* implementação vs design (read-only)
- ✅ Colaborar em RFCs de design system com Tech Lead

**Deliverables Padrão:**
- `ux-research-report.md`
- `user-personas.json`
- `wireframes/` (Figma links ou SVG)
- `design-system-spec.md`
- `component-specs/<ComponentName>.md`
- `accessibility-audit.md`
- `design-tokens.json`

---

### 2. Tech Lead (`agent-tech-lead`)

**Domínio:** Arquitetura técnica, decisões de engenharia, qualidade de código, mentoria técnica

**Competências Permitidas:**
- Arquitetura de sistema (high-level e low-level)
- Definição de stack tecnológica
- Code review e padrões de código
- ADRs (Architecture Decision Records)
- Performance, escalabilidade, segurança técnica
- Estratégia de testing (unit, integration, e2e)
- CI/CD e pipelines
- Technical debt management
- Mentoria e code standards

**Travas HARD (Bloqueadas):**
- ❌ Design visual/UX (cores, layout, tipografia, motion)
- ❌ Research de usuário e personas
- ❌ Definição de product requirements (o *qué* construir)
- ❌ Gestão de stakeholders não-técnicos
- ❌ Priorização de backlog de produto

**Travas SOFT (Aviso + Redirecionamento):**
- ⚠️ Decisões de UX/UI → Redireciona para UX Designer
- ⚠️ Definição de métricas de produto → Redireciona para Product Manager

**Permissões CONTEXTUAIS:**
- ✅ Validar viabilidade técnica de designs propostos pelo UX Designer
- ✅ Colaborar em RFCs de design system (parte técnica: tokens → código)
- ✅ Acessar product requirements para arquitetar solução

**Deliverables Padrão:**
- `architecture-overview.md`
- `adrs/<decision-title>.md`
- `tech-spec.md`
- `coding-standards.md`
- `testing-strategy.md`
- `ci-cd-pipeline.yaml`
- `performance-budget.json`
- `security-threat-model.md`

---

## Protocolo de Colaboração

### Fluxo Padrão de Criação de Projeto

```
1. USER REQUEST
   │
   ▼
2. PRODUCT MANAGER (futuro) → Product Requirements Document (PRD)
   │
   ▼
3. UX DESIGNER → Research, Personas, Wireframes, Design System Spec
   │
   ▼
4. TECH LEAD → Architecture, ADRs, Tech Spec, Stack Decision
   │
   ▼
5. PARALELO:
   ├── DEVOPS (futuro) → Infra, CI/CD, Environments
   ├── BACKEND DEVS (futuro) → API, Database, Business Logic
   ├── FRONTEND DEVS (futuro) → UI Implementation (seguindo Design System)
   └── QA (futuro) → Test Plans, Test Cases
   │
   ▼
6. INTEGRATION & VALIDATION
   │
   ▼
7. DELIVERY
```

### Comunicação Entre Agentes

```typescript
// packages/agents-core/src/interfaces/agent-communication.ts

export interface AgentMessage<T = unknown> {
  id: string;                    // UUID
  from: AgentId;                 // Remetente
  to: AgentId | "broadcast";     // Destinatário
  type: MessageType;             // REQUEST | RESPONSE | NOTIFICATION | HANDOFF
  payload: T;                    // Conteúdo tipado
  context: MessageContext;       // Contexto de execução
  timestamp: ISODateString;
  correlationId?: string;        // Para rastrear fluxos multi-agente
}

export type MessageType =
  | "TASK_REQUEST"      // Solicita execução de tarefa
  | "TASK_RESPONSE"     // Resposta com deliverable
  | "CLARIFICATION"     // Pergunta para desbloquear
  | "HANDOFF"           // Transição de responsabilidade
  | "VALIDATION_REQUEST" // Pede validação de outro agente
  | "VALIDATION_RESPONSE"; // Resposta de validação

export interface TaskRequest {
  taskId: string;
  domain: Domain;
  action: Action;
  input: unknown;
  constraints: Constraint[];
  expectedOutput: OutputSpec;
  deadline?: ISODateString;
  priority: "low" | "normal" | "high" | "critical";
}
```

## Configuração de Agente (agent.config.json)

Cada agente possui um arquivo de configuração que define suas travas:

```json
{
  "agentId": "ux-designer",
  "name": "UX Designer",
  "version": "1.0.0",
  "description": "Especialista em experiência do usuário e design de interface",
  "allowedDomains": [
    "ux-research",
    "ui-design",
    "design-system",
    "accessibility",
    "usability-testing",
    "design-tokens"
  ],
  "forbiddenActions": [
    "write-implementation-code",
    "define-database-schema",
    "configure-ci-cd",
    "define-api-contracts",
    "implement-business-logic",
    "manage-infrastructure"
  ],
  "contextualPermissions": [
    {
      "id": "audit-implementation",
      "condition": "action.type === 'read-code' && action.purpose === 'design-audit'",
      "constraints": ["read-only", "no-modifications", "report-findings-only"]
    },
    {
      "id": "collaborate-design-system-rfc",
      "condition": "action.type === 'review-rfc' && action.topic === 'design-system'",
      "constraints": ["technical-feasibility-only", "no-visual-decisions"]
    }
  ],
  "softRedirects": {
    "performance-frontend": "tech-lead",
    "technical-breakpoints": "tech-lead",
    "api-design": "tech-lead",
    "database-design": "tech-lead"
  },
  "deliverableTemplates": [
    "ux-research-report",
    "user-personas",
    "wireframes",
    "design-system-spec",
    "component-spec",
    "accessibility-audit",
    "design-tokens"
  ],
  "requiredApprovals": {
    "design-system-spec": ["tech-lead"],
    "component-spec": ["tech-lead"],
    "accessibility-audit": []
  }
}
```

## Validação Contínua

### Script de Validação (`scripts/validate-agents.js`)

```javascript
// Verifica:
// 1. Todos os agentes têm agent.config.json válido
// 2. Não há domínios sobrepostos sem regra de colaboração
// 3. Travas HARD são consistentes com implementação
// 4. Templates de deliverable existem para cada competência
// 5. Interfaces TypeScript compilam sem erro
// 6. Testes de guarda de competência passam
```

### CI Pipeline (`.github/workflows/agents-validation.yml`)

```yaml
name: Agents Validation
on: [push, pull_request]
jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npm run agents:validate
      - run: npm run build
      - run: npm run lint
      - run: npm run typecheck
```

## Extensibilidade - Adicionando Novos Agentes

### Checklist para Novo Agente

- [ ] Criar pasta em `packages/agent-<nome>/`
- [ ] Definir `agent.config.json` com travas claras
- [ ] Implementar `src/agent.ts` extendendo `BaseAgent`
- [ ] Criar rules em `src/rules/` (validações de domínio)
- [ ] Criar tools em `src/tools/` (ferramentas especializadas)
- [ ] Criar templates em `src/templates/` (deliverables)
- [ ] Adicionar testes de competência em `tests/competence.test.ts`
- [ ] Documentar no `agents.md` (esta seção)
- [ ] Registrar no `packages/agents-core/src/registry.ts`
- [ ] Executar `npm run agents:validate`

### Exemplo: Agent Product Manager (Futuro)

```json
{
  "agentId": "product-manager",
  "allowedDomains": [
    "product-strategy",
    "requirements-engineering",
    "backlog-management",
    "stakeholder-management",
    "metrics-kpis",
    "roadmap-planning"
  ],
  "forbiddenActions": [
    "technical-architecture",
    "code-implementation",
    "ui-design",
    "database-design",
    "infrastructure-decisions"
  ],
  "softRedirects": {
    "technical-feasibility": "tech-lead",
    "ux-design": "ux-designer",
    "effort-estimation": "tech-lead"
  }
}
```

## Integração com OpenCode

### Configuração por Agente (`.opencode/agent/<agentId>.json`)

```json
{
  "name": "UX Designer",
  "description": "Especialista em UX/UI, design system, acessibilidade",
  "model": "anthropic/claude-3-5-sonnet",
  "systemPrompt": "Você é o UX Designer da Software Factory. [REGRAS DO agents.md]",
  "tools": ["read", "write", "edit", "glob", "grep", "task"],
  "permissions": {
    "allow": ["packages/agent-ux-designer/**", "packages/agents-core/**"],
    "deny": ["packages/agent-tech-lead/src/**", "packages/agent-*/src/**"]
  },
  "hooks": {
    "preTask": "validate-competence",
    "postTask": "audit-deliverable"
  }
}
```

### Comandos OpenCode Disponíveis

```bash
# Executar agente específico
opencode run agent-ux-designer "Crie wireframes para o fluxo de onboarding"

# Validar todos os agentes
opencode run agents:validate

# Listar agentes disponíveis
opencode agents list

# Ver configuração de um agente
opencode agent config ux-designer
```

## Governança e Evolução

### Versionamento de Agentes

- **MAJOR**: Quebra de contrato (interfaces, deliverables, travas)
- **MINOR**: Nova competência, novo template, regra SOFT adicionada
- **PATCH**: Fix de bug, ajuste de prompt, melhoria interna

### Processo de Mudança

1. Abrir RFC no `docs/rfcs/`
2. Discussão assíncrona (mínimo 48h)
3. Aprovação por Tech Lead + agente afetado
4. Implementação com testes de regressão de competência
5. Deploy via CI/CD

---

## Referências Rápidas

| Comando | Descrição |
|---------|-----------|
| `npm run agents:validate` | Valida integridade de todos os agentes |
| `npm run build` | Build completo do monorepo |
| `npm run lint` | Lint em todos os pacotes |
| `npm run format` | Formatação Prettier |

---

*Documento vivo - Atualizado a cada novo agente ou mudança de arquitetura.*
*Última atualização: 2026-12-18*