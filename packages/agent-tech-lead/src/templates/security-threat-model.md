# Security Threat Model - {{projectId}}

**Projeto:** {{projectId}}
**Data:** {{timestamp}}
**Versão:** 1.0.0
**Status:** Draft
**Metodologia:** STRIDE + DREAD
**Autor:** Tech Lead Agent

---

## Visão Geral

Este documento apresenta o modelo de ameaças para o sistema **{{projectId}}**, identificando ativos, superfícies de ataque, ameaças e mitigações.

### Escopo
{{#each scope}}
- {{this}}
{{/each}}

### Fora de Escopo
- [Sistemas third-party não gerenciados]
- [Infraestrutura cloud provider (responsabilidade compartilhada)]
- [Dispositivos físicos dos usuários]

---

## Ativos e Classificação

| Ativo | Tipo | Classificação | Descrição |
|-------|------|---------------|-----------|
{{#each assets}}
| {{name}} | {{type}} | {{classification}} | {{description}} |
{{/each}}

### Níveis de Classificação
- **Restricted** - Acesso extremamente limitado (chaves criptográficas, segredos)
- **Confidential** - Dados sensíveis de negócio/usuário (PII, financeiro, saúde)
- **Internal** - Dados internos (logs, métricas, configs não-sensíveis)
- **Public** - Dados públicos (marketing, docs públicas)

---

## Arquitetura e Superfície de Ataque

### Diagrama de Fluxo de Dados (DFD)

```mermaid
flowchart TB
    subgraph "External"
        USER[User Browser]
        MOBILE[Mobile App]
        PARTNER[Partner APIs]
    end

    subgraph "DMZ / Edge"
        WAF[WAF / Cloudflare]
        CDN[CDN]
        LB[Load Balancer]
    end

    subgraph "Application Zone"
        API[API Gateway]
        AUTH[Auth Service]
        APP[Core Application]
        WORKER[Background Workers]
    end

    subgraph "Data Zone"
        DB[(PostgreSQL)]
        REDIS[(Redis Cache)]
        QUEUE[Message Queue]
        VAULT[Secrets Vault]
    end

    subgraph "External Services"
        PAYMENT[Payment Provider]
        EMAIL[Email/SMS]
        STORAGE[Object Storage]
    end

    USER --> WAF
    MOBILE --> WAF
    PARTNER --> WAF
    WAF --> CDN
    CDN --> LB
    LB --> API
    API --> AUTH
    API --> APP
    APP --> DB
    APP --> REDIS
    APP --> QUEUE
    APP --> VAULT
    WORKER --> QUEUE
    WORKER --> DB
    WORKER --> REDIS
    APP --> PAYMENT
    APP --> EMAIL
    APP --> STORAGE
```

### Trust Boundaries

| Boundary | Descrição | Controles |
|----------|-----------|-----------|
| **TB1: Internet → Edge** | Tráfego não confiável entra | WAF, Rate Limiting, DDoS Protection, TLS 1.3 |
| **TB2: Edge → App Zone** | Tráfego filtrado entra na VPC | Security Groups, mTLS, API Gateway Auth |
| **TB3: App → Data** | Aplicação acessa dados | Least Privilege, Encryption in Transit, Parameterized Queries |
| **TB4: App → External** | Integrações third-party | mTLS, API Keys, Circuit Breakers, Timeouts |
| **TB5: Admin → Infra** | Acesso operacional | Bastion/SSM, MFA, Just-in-Time Access, Audit Logs |

---

## Análise STRIDE

### Por Componente

#### 1. API Gateway / Load Balancer
| Ameaça | Descrição | Likelihood | Impact | Risk | Mitigação |
|--------|-----------|------------|--------|------|-----------|
| **Spoofing** | Attacker se passa por serviço legítimo | Medium | High | 🔴 | mTLS entre LB e API, JWT validation |
| **Tampering** | Modificação de requests/responses | Low | High | 🟠 | TLS 1.3, Request/Response signing |
| **Repudiation** | Negar ações realizadas | Medium | Medium | 🟠 | Structured audit logs, Immutable storage |
| **Info Disclosure** | Vazamento de dados em headers/errors | Medium | High | 🔴 | Error sanitization, Security headers |
| **DoS** | Overload do gateway | High | High | 🔴 | Rate limiting, WAF, Auto-scaling |
| **Elevation** | Bypass auth via gateway | Low | Critical | 🔴 | Zero-trust, Short-lived tokens |

#### 2. Auth Service
| Ameaça | Descrição | Likelihood | Impact | Risk | Mitigação |
|--------|-----------|------------|--------|------|-----------|
| **Spoofing** | Token forgery, session hijacking | Medium | Critical | 🔴 | RS256 JWT, Short expiry, Refresh rotation |
| **Tampering** | Token manipulation | Low | Critical | 🔴 | Signature verification, JWKS rotation |
| **Repudiation** | Negar login/actions | Low | Medium | 🟠 | Audit logs com user-agent, IP, timestamp |
| **Info Disclosure** | User enumeration via errors | Medium | Medium | 🟠 | Generic error messages, Rate limit |
| **DoS** | Brute force, credential stuffing | High | High | 🔴 | Account lockout, CAPTCHA, WAF rules |
| **Elevation** | Privilege escalation via token | Low | Critical | 🔴 | Scope validation, RBAC enforcement |

#### 3. Core Application
| Ameaça | Descrição | Likelihood | Impact | Risk | Mitigação |
|--------|-----------|------------|--------|------|-----------|
| **Spoofing** | Request forgery (CSRF) | Low | High | 🟠 | SameSite cookies, CSRF tokens, Origin check |
| **Tampering** | Parameter pollution, IDOR | Medium | High | 🔴 | Input validation (Zod), Authorization checks |
| **Repudiation** | Business action denial | Medium | Medium | 🟠 | Audit trail per entity/action |
| **Info Disclosure** | Excessive data in responses, Debug info | Medium | High | 🔴 | Field-level permissions, No debug in prod |
| **DoS** | Resource exhaustion (large payloads) | Medium | High | 🔴 | Payload limits, Timeout, Query complexity limits |
| **Elevation** | RBAC bypass, Horizontal/Vertical authz | Medium | Critical | 🔴 | Policy engine (OPA/Casbin), Integration tests |

#### 4. Database
| Ameaça | Descrição | Likelihood | Impact | Risk | Mitigação |
|--------|-----------|------------|--------|------|-----------|
| **Spoofing** | DB connection hijacking | Low | Critical | 🔴 | mTLS, IAM auth, Cert rotation |
| **Tampering** | SQL Injection, Data corruption | Low | Critical | 🔴 | Parameterized queries (Prisma), Read-only replicas |
| **Repudiation** | Audit log deletion | Low | High | 🟠 | Immutable audit tables, WORM storage |
| **Info Disclosure** | Unauthorized data access, Backup leak | Medium | High | 🔴 | Row-level security, Column encryption, Backup encryption |
| **DoS** | Long queries, Connection exhaustion | Medium | High | 🔴 | Query timeouts, Connection pooling, Read replicas |
| **Elevation** | Direct DB access bypassing app | Low | Critical | 🔴 | No direct access, IAM roles, Network isolation |

#### 5. Message Queue / Workers
| Ameaça | Descrição | Likelihood | Impact | Risk | Mitigação |
|--------|-----------|------------|--------|------|-----------|
| **Spoofing** | Fake messages injected | Low | High | 🟠 | Message signing, Schema validation |
| **Tampering** | Message modification in transit | Low | High | 🟠 | TLS, Message integrity checks |
| **Repudiation** | Deny processing | Low | Medium | 🟢 | Processing logs, Idempotency keys |
| **Info Disclosure** | Sensitive data in messages | Medium | High | 🔴 | No PII in queues, Encryption at rest |
| **DoS** | Queue flooding, Poison messages | Medium | High | 🔴 | Rate limiting, DLQ, Max retries |
| **Elevation** | Worker privilege escalation | Low | High | 🟠 | Least privilege, Scoped credentials |

---

## Análise DREAD (Risk Scoring)

| Ameaça | Damage | Reproducibility | Exploitability | Affected Users | Discoverability | Score | Priority |
|--------|--------|-----------------|----------------|----------------|-----------------|-------|----------|
| SQL Injection | 9 | 8 | 9 | 9 | 8 | 8.6 | 🔴 P0 |
| Auth Bypass | 10 | 7 | 8 | 10 | 7 | 8.4 | 🔴 P0 |
| XSS (Stored) | 8 | 9 | 8 | 9 | 7 | 8.2 | 🔴 P0 |
| IDOR | 7 | 8 | 9 | 8 | 8 | 8.0 | 🔴 P0 |
| Sensitive Data Exposure | 9 | 6 | 7 | 9 | 6 | 7.4 | 🟠 P1 |
| DoS (App Layer) | 6 | 9 | 8 | 10 | 8 | 8.2 | 🔴 P0 |
| DoS (Network) | 5 | 10 | 10 | 10 | 10 | 9.0 | 🔴 P0 |
| Broken Access Control | 8 | 8 | 8 | 9 | 7 | 8.0 | 🔴 P0 |
| Security Misconfiguration | 6 | 9 | 7 | 8 | 9 | 7.8 | 🟠 P1 |
| Vulnerable Dependencies | 7 | 8 | 6 | 10 | 8 | 7.8 | 🟠 P1 |
| Insufficient Logging | 5 | 7 | 6 | 10 | 5 | 6.6 | 🟡 P2 |

---

## Mitigações por Camada

### 1. Network Security
- **VPC:** Private subnets para app/data, public apenas LB
- **Security Groups:** Least privilege, SG por tier (web, app, data)
- **WAF:** AWS WAF / Cloudflare (OWASP CRS, Rate limiting, Bot protection)
- **DDoS:** AWS Shield Standard (incluído) / Advanced se crítico
- **TLS:** 1.3 everywhere, mTLS service-to-service, Certificate Manager

### 2. Application Security
- **Input Validation:** Zod schemas em TODAS entradas (params, query, body, headers)
- **Output Encoding:** Auto-escaping templates, CSP strict
- **Auth:** OAuth 2.0 + OIDC, JWT RS256, Short-lived access (15min), Rotating refresh
- **AuthZ:** RBAC + ABAC (OPA/Casbin), Policy as code, Testes de autorização
- **Secrets:** HashiCorp Vault / AWS Secrets Manager, Rotation automática, Zero hardcoded
- **Dependencies:** SCA (Snyk/Dependabot/Trivy), License check, SBOM (Syft), Renovate

### 3. Data Security
- **Encryption at Rest:** AES-256 (RDS, S3, EBS, Redis, Backups)
- **Encryption in Transit:** TLS 1.3 everywhere (mTLS internamente)
- **PII Protection:** Field-level encryption (pgcrypto), Tokenization para PCI, Data minimization
- **Key Management:** KMS (AWS/GCP/Azure), Rotation anual, HSM se compliance
- **Backup:** Automated, Encrypted, Cross-region, Tested restore (RPO < 5min, RTO < 1h)
- **Retention:** Automated deletion per policy, Legal hold support

### 4. Identity & Access
- **Human Access:** SSO (SAML/OIDC), MFA obrigatório, Just-in-Time (Teleport/SSM), Session recording
- **Service Accounts:** Least privilege, Scoped credentials, Rotation automática, No shared keys
- **Admin Access:** Bastion/SSM, MFA, Approval workflow, Audit trail completo
- **API Access:** OAuth scopes, Rate limiting per client, API Gateway auth

### 5. Monitoring & Incident Response
- **Logging:** Structured JSON, Correlation IDs, No secrets in logs, Centralized (Loki/ELK/Datadog)
- **Metrics:** RED (Rate, Errors, Duration), USE (Utilization, Saturation, Errors), Business KPIs
- **Tracing:** OpenTelemetry, W3C TraceContext, 10% sampling + 100% errors
- **Alerting:** Tiered (P1: Page, P2: Ticket, P3: Log), Runbooks linked
- **SIEM:** CloudTrail/VPC Flow Logs → Security Hub / Splunk / Datadog Security
- **Incident Response:** Runbooks, War rooms, Postmortems blameless, Game Days trimestrais

---

## Compliance

| Requisito | Status | Evidência | Responsável |
|-----------|--------|-----------|-------------|
| **LGPD** | ✅ Em conformidade | DPIA, DPO, Data mapping, Consent management | Legal + Tech |
| **GDPR** | ✅ Em conformidade | Art. 30 records, DPA, SCCs, Breach notification 72h | Legal + Tech |
| **SOC 2 Type II** | 🟡 Em andamento | Policy docs, Access reviews, Audit logs, Pen test | Security |
| **PCI DSS** | ⚠️ Parcial (se aplica) | SAQ, ASV scans, Tokenization, No PAN storage | Security + Finance |
| **ISO 27001** | 🟡 Planejado | Risk assessment, SoA, Internal audit | Security |

---

## Plano de Ação

### Imediato (Sprint Atual)
| # | Ação | Responsável | Prazo | Status |
|---|------|-------------|-------|--------|
| 1 | Implementar CSP strict + nonce | Frontend Lead | 1 semana | |
| 2 | Habilitar mTLS service-to-service | Platform | 1 semana | |
| 3 | Configurar WAF managed rules | Platform | 3 dias | |
| 4 | Audit log para todas ações sensíveis | Backend Lead | 1 semana | |

### Curto Prazo (1-2 meses)
| # | Ação | Responsável | Prazo | Status |
|---|------|-------------|-------|--------|
| 1 | Implementar ABAC com OPA | Backend Lead | 4 semanas | |
| 2 | Secrets rotation automática (Vault) | Platform | 3 semanas | |
| 3 | Dependency scanning no CI (Trivy+Snyk) | DevOps | 2 semanas | |
| 4 | Penetration test (terceiros) | Security | 8 semanas | |

### Médio Prazo (3-6 meses)
| # | Ação | Responsável | Prazo | Status |
|---|------|-------------|-------|--------|
| 1 | SOC 2 Type II audit | Security + Legal | 6 meses | |
| 2 | Chaos engineering (security) | Platform | 4 meses | |
| 3 | Zero trust network (BeyondCorp) | Platform | 6 meses | |
| 4 | Automated compliance checks | DevOps | 3 meses | |

---

## Validação Contínua

### CI/CD Security Gates
```yaml
# .github/workflows/security.yml
jobs:
  sast:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: github/codeql-action/init@v2
        with: { languages: typescript }
      - uses: github/codeql-action/analyze@v2

  sca:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: aquasecurity/trivy-action@master
        with: { scan-type: 'fs', severity: 'CRITICAL,HIGH', exit-code: '1' }
      - uses: snyk/actions/node@master
        env: { SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }} }

  secrets:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - uses: trufflesecurity/trufflehog@main

  container:
    runs-on: ubuntu-latest
    needs: build
    steps:
      - uses: aquasecurity/trivy-action@master
        with: { image-ref: '${{ needs.build.outputs.image-tag }}', severity: 'CRITICAL,HIGH', exit-code: '1' }
```

### Testes de Segurança Automatizados
- **SAST:** CodeQL (GitHub) / Semgrep (custom rules)
- **SCA:** Trivy + Snyk (dependencies + containers)
- **Secrets:** TruffleHog (git history + PRs)
- **DAST:** OWASP ZAP (staging, scheduled)
- **IAST:** Contrast / Datadog (staging, if available)
- **Pen Test:** Anual (terceiros) + Trimestral (interno)

---

## Referências

- [OWASP Top 10 2021](https://owasp.org/Top10/)
- [STRIDE Threat Modeling](https://docs.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats)
- [DREAD Risk Assessment](https://owasp.org/www-community/DREAD_Risk_Assessment_Model)
- [NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)
- [MITRE ATT&CK](https://attack.mitre.org/)

---

*Threat Model gerado automaticamente pelo Tech Lead Agent da Software Factory*
*Revisar a cada release major, mudança arquitetural, ou incidente de segurança*
*Próxima revisão obrigatória: {{#if nextReview}}{{nextReview}}{{else}}Em 90 dias{{/if}}*