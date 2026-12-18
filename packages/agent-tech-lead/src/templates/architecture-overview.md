# Visão Arquitetural - {{projectId}}

**Projeto:** {{projectId}}
**Domínio:** {{domain}}
**Escala:** {{scale}}
**Data:** {{timestamp}}
**Versão:** 1.0.0
**Status:** Draft

---

## Resumo Executivo

Este documento descreve a arquitetura de alto nível para o sistema **{{domain}}**, projetado para escala **{{scale}}**.

### Decisões Arquiteturais Principais

| Decisão | Escolha | Justificativa |
|---------|---------|---------------|
| Estilo Arquitetural | {{architecture.style}} | {{architecture.rationale?.style || "Adequado para escala e domínio"}} |
| Padrão de Dados | {{architecture.dataPattern || "Relacional (PostgreSQL)"}} | {{architecture.rationale?.data || "Consistência forte, ecossistema maduro"}} |
| Comunicação | {{architecture.communication || "REST + Event-Driven"}} | {{architecture.rationale?.comm || "Simplicidade + desacoplamento onde necessário"}} |
| Deploy | {{architecture.deployment || "Containerized (Kubernetes)"}} | {{architecture.rationale?.deploy || "Portabilidade, escalabilidade, ecossistema"}} |

---

## Requisitos e Restrições

### Requisitos Funcionais
{{#each requirements}}
- {{this}}
{{/each}}

### Requisitos Não-Funcionais
| Requisito | Target | Prioridade |
|-----------|--------|------------|
| Disponibilidade | 99.9% (8.76h downtime/ano) | 🔴 Crítica |
| Latência P99 | < 200ms (API), < 100ms (Read) | 🔴 Crítica |
| Throughput | 10k req/s (peak) | 🟠 Alta |
| Escalabilidade | Horizontal, auto-scaling | 🟠 Alta |
| Segurança | SOC 2, LGPD, OWASP Top 10 | 🔴 Crítica |
| Observabilidade | Logs, Metrics, Traces, Alerts | 🟠 Alta |
| Recuperação | RTO < 1h, RPO < 5min | 🟠 Alta |

### Restrições
{{#each constraints}}
- {{this}}
{{/each}}

---

## Visão de Alto Nível (C4 Level 1)

```mermaid
flowchart TB
    subgraph "Usuários"
        U1[Web App]
        U2[Mobile App]
        U3[Third-party Integrations]
    end

    subgraph "Edge"
        CDN[CDN / WAF]
        LB[Load Balancer]
    end

    subgraph "Application Layer"
        API[API Gateway]
        AUTH[Auth Service]
        APP[Core Application]
    end

    subgraph "Data Layer"
        DB[(Primary DB)]
        CACHE[(Cache)]
        QUEUE[Message Queue]
    end

    subgraph "External"
        EXT1[Payment Provider]
        EXT2[Email/SMS]
        EXT3[Storage]
    end

    U1 --> CDN
    U2 --> CDN
    U3 --> CDN
    CDN --> LB
    LB --> API
    API --> AUTH
    API --> APP
    APP --> DB
    APP --> CACHE
    APP --> QUEUE
    APP --> EXT1
    APP --> EXT2
    APP --> EXT3
```

---

## Visão de Container (C4 Level 2)

### Containers Principais

| Container | Tecnologia | Responsabilidade | Escala |
|-----------|------------|------------------|--------|
| **Web App** | React + TypeScript + Vite | SPA, SSR opcional | Static CDN |
| **API Gateway** | Kong / AWS API Gateway | Routing, Auth, Rate Limit, SSL | Horizontal |
| **Auth Service** | Node.js + Fastify | OAuth2/OIDC, JWT, MFA | Horizontal |
| **Core API** | Node.js + Fastify | Business Logic, REST/GraphQL | Horizontal |
| **Worker** | Node.js + BullMQ | Background Jobs, Events | Horizontal |
| **Scheduler** | Node.js + node-cron | Cron Jobs, Recurring Tasks | Single/HA |

### Data Stores

| Store | Tecnologia | Uso | Backup |
|-------|------------|-----|--------|
| **Primary DB** | PostgreSQL 16 + Prisma | Dados transacionais, usuários, domínio | Point-in-time + Cross-region |
| **Cache** | Redis Cluster | Sessions, Rate limit, Computed views | AOF + RDB |
| **Message Queue** | RabbitMQ / Kafka | Event streaming, Async processing | Replicated |
| **Object Storage** | S3 / MinIO | Assets, Exports, Backups | Versioned + Cross-region |
| **Search** | Elasticsearch / Meilisearch | Full-text search, Logs | Snapshot |

---

## Visão de Componentes (C4 Level 3) - Core API

```mermaid
flowchart TB
    subgraph "Presentation"
        CTRL[Controllers / Resolvers]
        MIDDLE[Middleware: Auth, Validation, Logging]
    end

    subgraph "Application"
        UC[Use Cases / Services]
        EVT[Event Handlers]
        DTO[DTOs / Schemas]
    end

    subgraph "Domain"
        ENT[Entities / Aggregates]
        VO[Value Objects]
        DOM[Domain Services]
        REPO[Repository Interfaces]
        EVTD[Domain Events]
    end

    subgraph "Infrastructure"
        REPOIMPL[Repository Implementations]
        ORM[Prisma Client]
        EXTCLI[External Clients]
        CACHEIMPL[Cache Implementation]
    end

    CTRL --> MIDDLE
    MIDDLE --> UC
    UC --> ENT
    UC --> REPO
    UC --> DOM
    UC --> EVT
    ENT --> VO
    REPO --> REPOIMPL
    REPOIMPL --> ORM
    EVT --> EXTCLI
    DOM --> CACHEIMPL
```

---

## Padrões Arquiteturais Adotados

### 1. Domain-Driven Design (DDD)
- **Bounded Contexts:** Identificados por subdomínios de negócio
- **Aggregates:** Consistência transacional dentro do aggregate
- **Domain Events:** Comunicação entre bounded contexts
- **Repositories:** Abstração de persistência

### 2. Clean Architecture / Hexagonal
- **Dependency Rule:** Inner layers não conhecem outer layers
- **Ports & Adapters:** Interfaces no domínio, implementações na infra
- **Use Cases:** Orquestração de fluxos de negócio

### 3. CQRS (Command Query Responsibility Segregation)
- **Commands:** Escrita, validação rica, eventos
- **Queries:** Leitura otimizada, denormalizada, projections
- **Event Sourcing:** Para aggregates com auditoria completa

### 4. Event-Driven Architecture
- **Event Bus:** Kafka/RabbitMQ para integração assíncrona
- **Event Sourcing:** Source of truth para aggregates críticos
- **Saga Pattern:** Transações distribuídas coreografadas

---

## Decisões Técnicas Detalhadas

### API Design
- **Estilo:** RESTful (primary) + GraphQL (para dashboards complexos)
- **Versioning:** URL path (`/v1/`) + Header (`Accept: application/vnd.app.v1+json`)
- **Pagination:** Cursor-based (stable) + Offset (simple)
- **Filtering/Sorting:** Query params padronizados (`?filter[status]=active&sort=-createdAt`)
- **Error Format:** RFC 7807 (Problem Details)
- **Rate Limiting:** Token bucket, 100 req/min/user, 1000 req/min/IP

### Autenticação e Autorização
- **Auth:** OAuth 2.0 + OIDC (Auth0 / Keycloak / Custom)
- **Tokens:** JWT RS256, access 15min, refresh 30d (rotating)
- **Scopes:** Fine-grained (`read:projects`, `write:projects`, `admin:users`)
- **RBAC:** Roles (Admin, Manager, Member, Viewer) + Permissions
- **ABAC:** Para decisões contextuais (resource ownership, time-based)

### Banco de Dados
- **ORM:** Prisma (type-safe, migrations, middleware)
- **Migrations:** Versionadas, revisadas, reversíveis
- **Naming:** snake_case tables/columns, singular table names
- **Indexes:** Composite para query patterns, partial para soft deletes
- **Constraints:** FK, Unique, Check (application-level validation first)
- **Soft Deletes:** `deleted_at` timestamp + partial unique indexes

### Cache Strategy
- **Layers:** CDN (static) → Redis (computed) → Application (in-memory)
- **Invalidation:** Write-through + TTL + Event-based (cache keys in domain events)
- **Patterns:** Cache-aside (read), Write-through (write), Refresh-ahead (predictable)

### Observabilidade
- **Logs:** Structured JSON (pino), correlation IDs, sampling
- **Metrics:** Prometheus (RED: Rate, Errors, Duration + USE: Utilization, Saturation, Errors)
- **Traces:** OpenTelemetry (W3C TraceContext), 10% sampling + 100% errors
- **Alerting:** PagerDuty/Opsgenie, tiered (P1: page, P2: ticket, P3: log)
- **Dashboards:** Grafana (Golden Signals, Business KPIs, System Health)

---

## Segurança

### Network
- **VPC:** Private subnets para app/data, public apenas para LB/CDN
- **Security Groups:** Least privilege, SG per tier
- **WAF:** AWS WAF / Cloudflare (OWASP CRS, rate limiting, geo-blocking)
- **DDoS:** Shield Standard (incluído) / Advanced (se crítico)

### Application
- **Headers:** Helmet.js (CSP, HSTS, X-Frame, Referrer-Policy)
- **Input Validation:** Zod schemas em todas entradas (params, query, body)
- **Output Encoding:** Auto-escaping templates, CSP nonces
- **Secrets:** HashiCorp Vault / AWS Secrets Manager, rotation automática
- **Dependencies:** SCA (Snyk/Dependabot), license check, SBOM

### Data
- **Encryption at Rest:** AES-256 (RDS, S3, EBS)
- **Encryption in Transit:** TLS 1.3 everywhere (mTLS service-to-service)
- **PII:** Field-level encryption (pgcrypto), tokenization para PCI
- **Retention:** Automated deletion per policy, legal hold support

---

## Performance e Escalabilidade

### Targets
| Métrica | Target | Alerta |
|---------|--------|--------|
| API Latency P50 | < 50ms | > 100ms |
| API Latency P99 | < 200ms | > 500ms |
| DB Query P95 | < 50ms | > 100ms |
| Cache Hit Rate | > 95% | < 90% |
| Error Rate | < 0.1% | > 0.5% |
| CPU Utilization | < 70% | > 80% |
| Memory Utilization | < 80% | > 85% |

### Scaling
- **Horizontal:** HPA (CPU > 70%, Custom metrics: RPS, Queue depth)
- **Vertical:** VPA para workloads stateful (Redis, DB read replicas)
- **Database:** Read replicas (async), Connection pooling (PgBouncer), Partitioning (future)
- **Queue:** Competing consumers, Priority queues, Dead letter queues

### Otimizações
- **Database:** Query optimization (EXPLAIN ANALYZE), Connection pooling, Prepared statements
- **API:** DataLoader (N+1), Response compression (Brotli), ETags, Conditional requests
- **Frontend:** Code splitting, Lazy loading, Service Worker, Resource hints

---

## Deployment e Operações

### Pipeline
1. **CI:** Lint → Typecheck → Unit → Integration → Build → Security Scan
2. **CD Staging:** Auto-deploy `develop` → Smoke tests → Integration tests
3. **CD Production:** Manual approval → Canary (10% → 50% → 100%) → Health checks → Rollback automático

### Rollback
- **Automático:** Health check failure, Error rate spike, Latency spike
- **Manual:** One-click no GitHub Actions / ArgoCD
- **Database:** Migration down scripts testados, backward compatible

### Disaster Recovery
- **RTO:** < 1 hora (multi-AZ, automated failover)
- **RPO:** < 5 minutos (synchronous replication, point-in-time recovery)
- **Runbooks:** Documentados, testados trimestralmente (Game Days)

---

## Roadmap Técnico

### Fase 1 (MVP - 0-3 meses)
- [ ] Core monolith modular
- [ ] Auth + RBAC básico
- [ ] CRUD principais entidades
- [ ] CI/CD básico
- [ ] Observabilidade mínima

### Fase 2 (Crescimento - 3-6 meses)
- [ ] Extract Auth Service
- [ ] Event-driven async processing
- [ ] Caching layer
- [ ] Feature flags
- [ ] Load testing + otimização

### Fase 3 (Escala - 6-12 meses)
- [ ] Microservices (bounded contexts)
- [ ] Event Sourcing para aggregates críticos
- [ ] Multi-region (active-passive → active-active)
- [ ] Chaos engineering
- [ ] Advanced security (zero trust)

---

## Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Complexidade prematura | Alta | Médio | Começar modular monolith, extrair quando dor real |
| Vendor lock-in (cloud) | Média | Alto | Terraform, Kubernetes, abstrações de infra |
| Performance DB em escala | Média | Alto | Read replicas, caching, query optimization contínua |
| Segurança (zero-day) | Baixa | Crítico | Dependency scanning, WAF, patch management automatizado |
| Perda de dados | Baixa | Crítico | Backup testado, RPO/RTO definidos, DR drills |

---

## Apêndice

### Glossário
- **Bounded Context:** Limite explícito de um modelo de domínio
- **Aggregate:** Cluster de objetos de domínio tratados como unidade
- **CQRS:** Separação de modelos de leitura e escrita
- **Event Sourcing:** Armazenar mudanças como sequência de eventos
- **Saga:** Sequência de transações locais com compensação

### Referências
- [ADR Log](../adr/)
- [Tech Specs](../tech-specs/)
- [Coding Standards](../coding-standards.md)
- [Testing Strategy](../testing-strategy.md)
- [Security Threat Model](../threat-model.md)

---

*Visão arquitetural gerada automaticamente pelo Tech Lead Agent da Software Factory*
*Próxima revisão: {{#if architecture.nextReview}}{{architecture.nextReview}}{{else}}Em 30 dias{{/if}}*