# Política de Segurança - Software Factory

## Versões Suportadas

| Versão | Suporte |
|--------|---------|
| 1.0.x  | ✅ Sim   |
| < 1.0  | ❌ Não  |

## Reportando Vulnerabilidades

Levamos a segurança a sério. Se você descobrir uma vulnerabilidade de segurança, por favor:

1. **Não abra um issue público** para vulnerabilidades de segurança
2. Envie um e-mail para: **security@seu-dominio.com** (ou use o GitHub Security Advisories)
3. Inclua detalhes suficientes para reproduzir o problema:
   - Tipo de vulnerabilidade
   - Caminho do código afetado
   - Passos para reproduzir
   - Impacto potencial
   - Sugestão de correção (se houver)

## O que esperar

- Confirmação do recebimento dentro de 48 horas
- Avaliação inicial dentro de 5 dias úteis
- Atualizações regulares sobre o status da correção
- Crédito público (se desejado) após a correção ser publicada

## Boas Práticas de Segurança nesta Factory

### Para Desenvolvedores

- Nunca commite secrets, tokens ou senhas no repositório
- Use variáveis de ambiente para configurações sensíveis
- Execute `npm run agents:validate` antes de commitar
- Mantenha dependências atualizadas com Dependabot
- Siga os Coding Standards definidos pelo Tech Lead Agent

### Para Agentes

- Respeite as travas de competência (Competence Guards)
- Não escreva código fora do seu domínio permitido
- Sempre valide entregas contra as regras de competência
- Audite todas as ações no log de auditoria

## Scan de Segurança

O repositório inclui:

- **CodeQL** (via GitHub Actions) - Análise estática de segurança
- **Trivy** - Scanner de vulnerabilidades em containers e dependências
- **Dependabot** - Alertas e atualizações automáticas de dependências vulneráveis
- **TruffleHog** - Detecção de secrets expostos no histórico do git

## Disclaimer

Esta é uma fábrica de software pessoal. As informações de segurança aqui fornecidas são para uso pessoal e educacional. O mantenedor não se responsabiliza por danos decorrentes do uso inadequado desta ferramenta.