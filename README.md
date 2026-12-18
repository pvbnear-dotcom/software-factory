# Software Factory - Personal Agent Ecosystem

> Uma fábrica de software pessoal baseada em agentes especializados, compatível com OpenCode e seguindo convenções de monorepo (Turborepo).

## 🎯 Visão Geral

Este monorepo serve como **base para todos os seus projetos** - um ecossistema de agentes especializados (UX Designer, Tech Lead, etc.) que colaboram para criar software de alta qualidade, consistente e bem arquitetado.

Cada agente possui:
- **Domínio de competência** bem definido
- **Regras e travas programáticas** que impedem execução fora de sua especialidade
- **Interfaces padronizadas** para colaboração
- **Deliverables tipados** com templates

## 🏗️ Arquitetura do Monorepo

```
software-factory/
├── agents.md                 # Contexto global e documentação dos agentes
├── package.json              # Workspace root (Turborepo)
├── turbo.json                # Configuração Turborepo
├── packages/
│   ├── agents-core/          # Núcleo compartilhado (tipos, guards, contexto)
│   ├── agent-ux-designer/    # Agente UX Designer
│   ├── agent-tech-lead/      # Agente Tech Lead
│   ├── agent-product-manager/ # (futuro)
│   ├── agent-devops/         # (futuro)
│   ├── agent-qa/             # (futuro)
│   └── agent-security/       # (futuro)
├── scripts/
│   └── validate-agents.js    # Validação de integridade dos agentes
└── .github/workflows/        # CI/CD para validação contínua
```

## 🤖 Agentes Implementados

### 1. UX Designer (`agent-ux-designer`)
**Domínio:** Experiência do usuário, interface, usabilidade, design system

| ✅ Permitido | ❌ Bloqueado (HARD) |
|-------------|---------------------|
| Research de usuário, personas | Escrever código de implementação |
| Wireframes, mockups, protótipos | Decisões de arquitetura técnica |
| Design system, component specs | Configuração de build/CI/CD |
| Design tokens (cores, tipografia) | Definição de schemas de banco |
| Testes de usabilidade, heurísticas | Lógica de negócio |
| Acessibilidade (WCAG) | Infraestrutura |

**Deliverables:** `ux-research-report`, `user-personas`, `wireframes`, `design-system-spec`, `component-spec`, `design-tokens`, `accessibility-audit`, `user-flow`, `journey-map`, `heuristic-evaluation`

---

### 2. Tech Lead (`agent-tech-lead`)
**Domínio:** Arquitetura técnica, decisões de engenharia, qualidade de código

| ✅ Permitido | ❌ Bloqueado (HARD) |
|-------------|---------------------|
| Arquitetura de sistema (C4, ADRs) | Design visual (cores, layout, tipografia) |
| Definição de stack tecnológica | Research de usuário, personas |
| Code review, coding standards | Priorização de backlog de produto |
| Testing strategy, CI/CD pipelines | Gestão de stakeholders não-técnicos |
| Performance, security engineering | Design de wireframes/mockups |
| Technical debt management | Definição de design tokens |

**Deliverables:** `architecture-overview`, `adr`, `tech-spec`, `coding-standards`, `testing-strategy`, `ci-cd-pipeline`, `performance-budget`, `security-threat-model`, `tech-debt-register`

---

## 🔒 Sistema de Travas (Competence Guards)

### Níveis de Trava

| Nível | Descrição | Exemplo |
|-------|-----------|---------|
| **HARD** | Bloqueio programático - lança erro | UX Designer tentando escrever código de infra |
| **SOFT** | Aviso + redirecionamento sugerido | Tech Lead sugerindo mudança visual |
| **CONTEXTUAL** | Permitido apenas com contexto específico | QA acessando código para criar testes de integração |

### Implementação

```typescript
// packages/agents-core/src/guards/competence-guard.ts

export function validateCompetence(
  guard: CompetenceGuard,
  action: AgentAction,
  context: ExecutionContext
): GuardResult {
  // 1. Verifica domínio permitido (HARD)
  // 2. Verifica ações explicitamente proibidas (HARD)
  // 3. Verifica ações guardadas (HARD)
  // 4. Verifica permissões contextuais (CONTEXTUAL)
  // 5. Verifica redirecionamentos suaves (SOFT)
  // 6. Permite execução normal (NORMAL)
}
```

## 🚀 Quick Start

### Pré-requisitos
- Node.js ≥ 20
- npm ≥ 10

### Instalação

```bash
# Clone o repositório
git clone <seu-repo> software-factory
cd software-factory

# Instale dependências
npm install

# Build completo
npm run build

# Valide agentes
npm run agents:validate
```

### Usando com OpenCode

```bash
# Executar agente específico
opencode run agent-ux-designer "Crie wireframes para o fluxo de onboarding"

# Executar Tech Lead
opencode run agent-tech-lead "Defina a arquitetura para um sistema de pagamentos"

# Validar todos os agentes
opencode run agents:validate

# Listar agentes disponíveis
opencode agents list
```

### Criando um Novo Projeto a partir desta Factory

Esta factory serve como **template base** para todos os seus projetos. Siga os passos abaixo para iniciar um novo projeto:

#### 1. Clone este repositório

```bash
git clone https://github.com/pvbnear-dotcom/software-factory.git meu-novo-projeto
cd meu-novo-projeto
```

#### 2. Remova o remoto antigo (opcional)

Se você quiser criar um repositório novo e independente:

```bash
git remote remove origin
```

Depois, crie um novo repositório no GitHub e aponte:

```bash
git remote add origin https://github.com/seu-usuario/meu-novo-projeto.git
git push -u origin main
```

#### 3. Instale dependências

```bash
npm install
```

#### 4. Ajuste para o seu projeto

Edite os arquivos abaixo com as informações do seu novo projeto:

| Arquivo | O que ajustar |
|---------|---------------|
| `package.json` | `name`, `description`, `version` |
| `README.md` | Nome e descrição do projeto |
| `agents.md` | Nome do projeto, contexto específico |

#### 5. Comece a usar os agentes

```bash
# Valide que tudo está funcionando
npm run agents:validate

# UX Designer - pesquisa, wireframes, design system
opencode run agent-ux-designer "Faça pesquisa de usuário para meu novo app"

# Tech Lead - arquitetura, stack, ADRs
opencode run agent-tech-lead "Defina a arquitetura e stack tecnológica"

# Execute o build
npm run build
```

#### 6. Fluxo típico de um novo projeto

```
1. UX Designer cria:
   - user-personas.json
   - wireframes/
   - design-system-spec.md
   - design-tokens.json
   - user-flow.md
   │
   ▼
2. Tech Lead cria:
   - architecture-overview.md
   - ADRs (arquitetura/decisões)
   - tech-spec.md
   - coding-standards.md
   - testing-strategy.md
   - ci-cd-pipeline.yaml
   │
   ▼
3. Você desenvolve seguindo as especificações
   │
   ▼
4. (Futuro) Adicione agentes QA, DevOps, Security, etc.
```

---

### Fluxo Alternativo: Copiar e Colar

Se preferir não clonar via git:

```bash
# Copie a pasta da factory
cp -r software-factory meu-novo-projeto
cd meu-novo-projeto

# Inicialize um novo git
git init
git add .
git commit -m "chore: initial commit from software-factory"

# Crie um novo repositório no GitHub e aponte o origin
git remote add origin https://github.com/seu-usuario/meu-novo-projeto.git
git push -u origin main
```

## 📦 Comandos Disponíveis

```bash
# Build
npm run build              # Build completo (Turborepo)
npm run dev                # Watch mode

# Qualidade
npm run lint               # ESLint em todos pacotes
npm run typecheck          # TypeScript check
npm run format             # Prettier

# Validação de Agentes
npm run agents:validate    # Valida integridade de todos agentes

# Testes
npm run test               # Vitest em todos pacotes
```

## 🧪 Validação Contínua (CI/CD)

O pipeline valida automaticamente em cada PR:

```yaml
# .github/workflows/agents-validation.yml
- Verifica agent.config.json de todos agentes
- Confere domínios sobrepostos sem regra de colaboração
- Valida travas HARD consistentes com implementação
- Confere templates de deliverable existem
- Compila TypeScript sem erros
- Executa lint e testes
```

## 📝 Adicionando Novos Agentes

### Checklist

- [ ] Criar pasta em `packages/agent-<nome>/`
- [ ] Definir `agent.config.json` com travas claras
- [ ] Implementar `src/agent.ts` extendendo `BaseAgent`
- [ ] Criar rules em `src/rules/`
- [ ] Criar tools em `src/tools/`
- [ ] Criar templates em `src/templates/`
- [ ] Adicionar testes de competência em `tests/competence.test.ts`
- [ ] Documentar no `agents.md`
- [ ] Registrar no `packages/agents-core/src/registry.ts`
- [ ] Executar `npm run agents:validate`

### Exemplo: Product Manager (Futuro)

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

## 📚 Documentação

- **[agents.md](agents.md)** - Contexto completo, arquitetura, protocolo de colaboração
- **[packages/agents-core](packages/agents-core)** - Tipos, interfaces, guards, contexto
- **[packages/agent-ux-designer](packages/agent-ux-designer)** - Implementação UX Designer
- **[packages/agent-tech-lead](packages/agent-tech-lead)** - Implementação Tech Lead

## 🔧 Extensibilidade

### Criando Templates de Deliverable

Templates usam Handlebars (`{{variable}}`):

```markdown
# {{title}}

**Projeto:** {{projectId}}
**Data:** {{timestamp}}

## Conteúdo
{{content}}
```

### Registrando Novos Domínios/Ações

Edite `packages/agents-core/src/types/index.ts`:

```typescript
export const DomainSchema = z.enum([
  // ... existentes
  "novo-dominio",
]);

export const ActionSchema = z.enum([
  // ... existentes
  "nova-acao",
]);
```

## 🤝 Contribuição

1. Fork o projeto
2. Crie branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit (`git commit -m 'feat: nova funcionalidade'`)
4. Push (`git push origin feature/nova-funcionalidade`)
5. Abra Pull Request

## 📄 Licença

MIT - Veja [LICENSE](LICENSE) para detalhes.

---

*Software Factory - Sua fábrica de software pessoal com agentes especializados* 🏭🤖