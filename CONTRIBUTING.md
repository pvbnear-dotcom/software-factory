# Guia de Contribuição - Software Factory

Obrigado por considerar contribuir com a Software Factory! Este documento descreve o processo para contribuir com código, agentes, templates e documentação.

## Código de Conduta

Ao participar deste projeto, você concorda em manter um ambiente respeitoso e profissional para todos os participantes.

## Como Contribuir

### 1. Fork e Clone

```bash
git clone https://github.com/pvbnear-dotcom/software-factory.git
cd software-factory
```

### 2. Crie uma Branch

```bash
git checkout -b feature/sua-feature
# ou
git checkout -b fix/seu-bug
# ou
git checkout -b docs/sua-documentacao
```

### 3. Faça suas Alterações

Siga os padrões existentes:
- **TypeScript**: Use strict mode, tipos explícitos, evite `any`
- **Commits**: Use [Conventional Commits](https://www.conventionalcommits.org/)
  - `feat:` nova funcionalidade
  - `fix:` correção de bug
  - `docs:` documentação
  - `style:` formatação
  - `refactor:` refatoração
  - `test:` testes
  - `chore:` manutenção

### 4. Valide suas Alterações

```bash
# Build completo
npm run build

# Validação de agentes
npm run agents:validate

# Lint
npm run lint

# TypeScript check
npm run typecheck

# Testes
npm run test
```

### 5. Commit e Push

```bash
git add .
git commit -m "feat(descricao): sua mensagem"
git push origin sua-branch
```

### 6. Abra um Pull Request

- Preencha o template de PR
- Descreva claramente o que foi alterado e por quê
- Inclua screenshots se for mudança visual
- Marque revisores apropriados

## Adicionando Novos Agentes

Consulte a seção "Extensibilidade" no arquivo `agents.md` para o checklist completo.

### Checklist rápido:

- [ ] Criar pasta em `packages/agent-<nome>/`
- [ ] Definir `agent.config.json` com travas claras
- [ ] Implementar `src/agent.ts` extendendo `BaseAgent`
- [ ] Criar rules em `src/rules/`
- [ ] Criar tools em `src/tools/`
- [ ] Criar templates em `src/templates/`
- [ ] Adicionar testes de competência
- [ ] Documentar no `agents.md`
- [ ] Registrar no `packages/agents-core/src/index.ts`
- [ ] Executar `npm run agents:validate`

## Reportando Bugs

Abra uma issue usando o template "Bug Report" e inclua:
- Descrição clara do bug
- Passos para reproduzir
- Comportamento esperado vs atual
- Ambiente (Node.js, SO, etc.)
- Logs de erro (se houver)

## Solicitando Novas Funcionalidades

Abra uma issue usando o template "Feature Request" e inclua:
- Descrição da funcionalidade
- Caso de uso
- Por que é importante
- Alternativas consideradas

## Licença

Ao contribuir, você concorda que suas contribuições serão licenciadas sob a mesma licença do projeto (MIT).