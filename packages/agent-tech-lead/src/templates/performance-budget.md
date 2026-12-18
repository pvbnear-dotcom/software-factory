# Performance Budget - {{projectId}}

**Projeto:** {{projectId}}
**Data:** {{timestamp}}
**Versão:** 1.0.0
**Status:** Draft

---

## Visão Geral

Este documento define os orçamentos de performance que o sistema deve respeitar. Qualquer violação bloqueia o merge/deploy.

### Princípios
1. **User-Centric** - Métricas que impactam experiência real
2. **Measurable** - Automatizado no CI/CD
3. **Enforced** - Gate obrigatório no pipeline
4. **Progressive** - Orçamentos apertam ao longo do tempo

---

## Core Web Vitals (Frontend)

| Métrica | Good | Needs Improvement | Poor | Budget (CI Gate) |
|---------|------|-------------------|------|------------------|
| **LCP** (Largest Contentful Paint) | ≤ 2.5s | 2.5s - 4.0s | > 4.0s | **≤ 2.5s** |
| **FID** (First Input Delay) | ≤ 100ms | 100ms - 300ms | > 300ms | **≤ 100ms** |
| **CLS** (Cumulative Layout Shift) | ≤ 0.1 | 0.1 - 0.25 | > 0.25 | **≤ 0.1** |
| **INP** (Interaction to Next Paint) | ≤ 200ms | 200ms - 500ms | > 500ms | **≤ 200ms** |
| **TTFB** (Time to First Byte) | ≤ 800ms | 800ms - 1.8s | > 1.8s | **≤ 600ms** |

### Recursos (Frontend)

| Recurso | Budget | Ferramenta |
|---------|--------|------------|
| **Total JS (gzipped)** | ≤ 170 KB | webpack-bundle-analyzer |
| **Total CSS (gzipped)** | ≤ 50 KB | webpack-bundle-analyzer |
| **Total Fonts** | ≤ 100 KB | Lighthouse |
| **Total Images** | ≤ 500 KB/page | Lighthouse |
| **Third-party JS** | ≤ 50 KB | Lighthouse |
| **DOM Size** | ≤ 1500 nodes | Lighthouse |
| **Request Count** | ≤ 50/page | Lighthouse |

---

## API Performance (Backend)

### Latência

| Endpoint Type | P50 | P95 | P99 | Budget (CI Gate) |
|---------------|-----|-----|-----|------------------|
| **Read (GET list)** | ≤ 50ms | ≤ 150ms | ≤ 300ms | **P99 ≤ 300ms** |
| **Read (GET single)** | ≤ 30ms | ≤ 100ms | ≤ 200ms | **P99 ≤ 200ms** |
| **Write (POST/PUT)** | ≤ 100ms | ≤ 300ms | ≤ 500ms | **P99 ≤ 500ms** |
| **Complex/Report** | ≤ 500ms | ≤ 1.5s | ≤ 3s | **P99 ≤ 3s** |
| **Auth/Token** | ≤ 20ms | ≤ 50ms | ≤ 100ms | **P99 ≤ 100ms** |

### Throughput

| Métrica | Target | Budget (Load Test) |
|---------|--------|-------------------|
| **RPS Sustentado** | 1.000 req/s | ≥ 1.500 req/s |
| **RPS Pico** | 5.000 req/s | ≥ 7.500 req/s |
| **Conexões Concorrentes** | 10.000 | ≥ 15.000 |
| **Error Rate** | < 0.1% | < 0.05% |

### Database

| Métrica | Target | Budget |
|---------|--------|--------|
| **Query P50** | ≤ 10ms | ≤ 10ms |
| **Query P95** | ≤ 50ms | ≤ 50ms |
| **Query P99** | ≤ 100ms | ≤ 100ms |
| **Connection Pool Usage** | ≤ 70% | ≤ 80% |
| **Slow Query Count** | 0 | 0 |
| **Index Usage** | > 99% | > 99% |

---

## Resource Utilization (Infrastructure)

### Kubernetes Pods

| Recurso | Request | Limit | Budget (Alert) |
|---------|---------|-------|----------------|
| **CPU** | 100m | 500m | > 80% limit (5min) |
| **Memory** | 128Mi | 512Mi | > 80% limit (5min) |
| **Pods per Node** | - | 30 | > 25 |
| **Restart Count** | 0 | - | > 0/hour |

### Node Level

| Métrica | Budget (Alert) |
|---------|----------------|
| **CPU Utilization** | > 75% (15min) |
| **Memory Utilization** | > 80% (15min) |
| **Disk Usage** | > 70% |
| **Network I/O** | > 80% capacity |
| **Pod Evictions** | 0 |

---

## Bundle Budgets (Frontend)

### Por Rota/Feature

| Rota | JS Budget | CSS Budget | Total Budget |
|------|-----------|------------|--------------|
| **Landing (/)** | 80 KB | 20 KB | 100 KB |
| **Dashboard** | 120 KB | 30 KB | 150 KB |
| **Settings** | 60 KB | 15 KB | 75 KB |
| **Auth (Login/Register)** | 40 KB | 10 KB | 50 KB |
| **Shared/Common** | 50 KB | 15 KB | 65 KB |

### Por Componente (Storybook/Chromatic)

| Componente | JS Budget | Notas |
|------------|-----------|-------|
| **Button** | 2 KB | Tree-shakable |
| **Modal** | 5 KB | Lazy load |
| **DataTable** | 15 KB | Code-split |
| **Chart** | 20 KB | Lazy + WebWorker |
| **Editor (Rich Text)** | 30 KB | Lazy load |

---

## CI/CD Gates

### GitHub Actions - Performance Check

```yaml
# .github/workflows/performance.yml
name: Performance Budget

on:
  pull_request:
    branches: [main, develop]

jobs:
  frontend-budget:
    name: Frontend Budget
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npm run build
      
      - name: Check Bundle Sizes
        run: |
          npx webpack-bundle-analyzer --json stats.json | \
          node scripts/check-bundle-budget.js
          
      - name: Lighthouse CI
        uses: treosh/lighthouse-ci-action@v11
        with:
          urls: |
            http://localhost:3000
            http://localhost:3000/dashboard
            http://localhost:3000/login
          budgetPath: ./performance-budget.json
          uploadArtifacts: true

  api-budget:
    name: API Budget
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env: { POSTGRES_DB: test, POSTGRES_USER: test, POSTGRES_PASSWORD: test }
        ports: [5432:5432]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npm run db:migrate
        env: { DATABASE_URL: postgresql://test:test@localhost:5432/test }
      - run: npm run build
      - run: npm run start:prod &
      - name: Wait for API
        run: sleep 10 && curl -f http://localhost:3000/health
      - name: Run k6 Load Test
        uses: grafana/k6-action@v0.2.0
        with:
          filename: tests/load/api-load-test.js
          env: BASE_URL=http://localhost:3000
      - name: Check k6 Results
        run: node scripts/check-k6-results.js
```

### Performance Budget JSON (Lighthouse CI)

```json
// performance-budget.json
{
  "ci": {
    "collect": {
      "numberOfRuns": 3,
      "settings": {
        "headless": true,
        "throttlingMethod": "simulate",
        "throttling": {
          "rttMs": 40,
          "throughputKbps": 10240,
          "cpuSlowdownMultiplier": 4
        }
      }
    },
    "assert": {
      "assertions": {
        "categories:performance": ["error", { "minScore": 0.9 }],
        "categories:accessibility": ["error", { "minScore": 0.95 }],
        "categories:best-practices": ["error", { "minScore": 0.9 }],
        "categories:seo": ["error", { "minScore": 0.8 }],
        "first-contentful-paint": ["error", { "maxNumericValue": 1800 }],
        "largest-contentful-paint": ["error", { "maxNumericValue": 2500 }],
        "cumulative-layout-shift": ["error", { "maxNumericValue": 0.1 }],
        "interactive": ["error", { "maxNumericValue": 3800 }],
        "total-byte-weight": ["error", { "maxNumericValue": 500000 }],
        "script-bootup-time-is-low": ["error", { "maxNumericValue": 1000 }],
        "mainthread-work-breakdown": ["error", { "maxNumericValue": 2000 }],
        "third-party-summary": ["warn", { "maxNumericValue": 50000 }]
      }
    }
  }
}
```

### k6 Load Test Script

```javascript
// tests/load/api-load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

export const errorRate = new Rate('errors');
export const latency = new Trend('latency');

export const options = {
  stages: [
    { duration: '30s', target: 100 },   // Ramp up
    { duration: '1m', target: 500 },    // Sustained
    { duration: '30s', target: 1000 },  // Stress
    { duration: '30s', target: 0 },     // Ramp down
  ],
  thresholds: {
    'http_req_duration{type:read}': ['p(99)<300'],
    'http_req_duration{type:write}': ['p(99)<500'],
    'http_req_failed': ['rate<0.001'],
    'errors': ['rate<0.01'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
const TOKEN = __ENV.AUTH_TOKEN || '';

const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${TOKEN}`,
};

export default function () {
  // Read endpoints (80% of traffic)
  if (Math.random() < 0.8) {
    const readEndpoints = [
      '/api/users',
      '/api/projects',
      '/api/projects/1',
      '/api/tasks?projectId=1',
    ];
    const url = readEndpoints[Math.floor(Math.random() * readEndpoints.length)];
    const res = http.get(`${BASE_URL}${url}`, { headers, tags: { type: 'read' } });
    check(res, { 'status 200': (r) => r.status === 200 }) || errorRate.add(1);
    latency.add(res.timings.duration);
  } 
  // Write endpoints (20% of traffic)
  else {
    const writeEndpoints = [
      { url: '/api/tasks', payload: { title: `Task ${Date.now()}`, projectId: 1 } },
    ];
    const endpoint = writeEndpoints[0];
    const res = http.post(`${BASE_URL}${endpoint.url}`, JSON.stringify(endpoint.payload), { headers, tags: { type: 'write' } });
    check(res, { 'status 201': (r) => r.status === 201 }) || errorRate.add(1);
    latency.add(res.timings.duration);
  }
  
  sleep(Math.random() * 2);
}

export function handleSummary(data) {
  return {
    'stdout': textSummary(data, { indent: ' ', enableColors: true }),
    'summary.json': JSON.stringify(data),
  };
}
```

### Budget Check Scripts

```javascript
// scripts/check-bundle-budget.js
const budgets = {
  'landing': { js: 80 * 1024, css: 20 * 1024 },
  'dashboard': { js: 120 * 1024, css: 30 * 1024 },
  'settings': { js: 60 * 1024, css: 15 * 1024 },
  'auth': { js: 40 * 1024, css: 10 * 1024 },
};

const fs = require('fs');
const stats = JSON.parse(fs.readFileSync('stats.json', 'utf-8'));

let hasErrors = false;

for (const [chunkName, budget] of Object.entries(budgets)) {
  const chunk = stats.assetsByChunkName[chunkName];
  if (!chunk) continue;
  
  const jsSize = chunk
    .filter(f => f.endsWith('.js'))
    .reduce((sum, f) => sum + stats.assets.find(a => a.name === f).size, 0);
  
  const cssSize = chunk
    .filter(f => f.endsWith('.css'))
    .reduce((sum, f) => sum + stats.assets.find(a => a.name === f).size, 0);
  
  if (jsSize > budget.js) {
    console.error(`❌ ${chunkName} JS: ${(jsSize/1024).toFixed(1)}KB > ${budget.js/1024}KB budget`);
    hasErrors = true;
  } else {
    console.log(`✅ ${chunkName} JS: ${(jsSize/1024).toFixed(1)}KB / ${budget.js/1024}KB`);
  }
  
  if (cssSize > budget.css) {
    console.error(`❌ ${chunkName} CSS: ${(cssSize/1024).toFixed(1)}KB > ${budget.css/1024}KB budget`);
    hasErrors = true;
  } else {
    console.log(`✅ ${chunkName} CSS: ${(cssSize/1024).toFixed(1)}KB / ${budget.css/1024}KB`);
  }
}

if (hasErrors) process.exit(1);
```

```javascript
// scripts/check-k6-results.js
const fs = require('fs');
const results = JSON.parse(fs.readFileSync('summary.json', 'utf-8'));

const thresholds = {
  'http_req_duration{type:read}': { p99: 300 },
  'http_req_duration{type:write}': { p99: 500 },
  'http_req_failed': { rate: 0.001 },
  'errors': { rate: 0.01 },
};

let hasErrors = false;

for (const [metric, threshold] of Object.entries(thresholds)) {
  const metricData = results.metrics[metric];
  if (!metricData) continue;
  
  if (threshold.p99 && metricData.values['p(99)'] > threshold.p99) {
    console.error(`❌ ${metric} p99: ${metricData.values['p(99)'].toFixed(0)}ms > ${threshold.p99}ms`);
    hasErrors = true;
  }
  
  if (threshold.rate && metricData.values.rate > threshold.rate) {
    console.error(`❌ ${metric} rate: ${(metricData.values.rate * 100).toFixed(2)}% > ${(threshold.rate * 100).toFixed(2)}%`);
    hasErrors = true;
  }
}

if (hasErrors) process.exit(1);
console.log('✅ All performance budgets met');
```

---

## Monitoramento Contínuo

### Alertas (Prometheus/Grafana)

```yaml
# alerts/performance.yml
groups:
  - name: performance
    rules:
      # Frontend (via RUM - ex: Datadog, New Relic, custom)
      - alert: LCPBudgetExceeded
        expr: histogram_quantile(0.75, rate(lcp_bucket[5m])) > 2.5
        for: 5m
        labels: { severity: critical }
        annotations:
          summary: "LCP > 2.5s (budget: 2.5s)"
      
      - alert: CLSBudgetExceeded
        expr: histogram_quantile(0.75, rate(cls_bucket[5m])) > 0.1
        for: 5m
        labels: { severity: critical }
      
      # API
      - alert: APILatencyP99High
        expr: histogram_quantile(0.99, rate(http_request_duration_seconds_bucket[5m])) > 0.5
        for: 5m
        labels: { severity: warning }
      
      - alert: APIErrorRateHigh
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.001
        for: 2m
        labels: { severity: critical }
      
      # Database
      - alert: DBQueryLatencyHigh
        expr: histogram_quantile(0.99, rate(pg_query_duration_seconds_bucket[5m])) > 0.1
        for: 5m
        labels: { severity: warning }
      
      # Infrastructure
      - alert: PodMemoryHigh
        expr: (container_memory_usage_bytes / container_spec_memory_limit_bytes) > 0.8
        for: 5m
        labels: { severity: warning }
      
      - alert: PodCPUHigh
        expr: (rate(container_cpu_usage_seconds_total[5m]) / container_spec_cpu_quota / container_spec_cpu_period) > 0.8
        for: 15m
        labels: { severity: warning }
```

### Dashboards Recomendados

1. **Core Web Vitals** - LCP, FID, CLS, INP trends
2. **API Latency** - P50, P95, P99 por endpoint
3. **API Throughput** - RPS, Error Rate, Saturation
4. **Database** - Query latency, connections, cache hit rate
5. **Infrastructure** - CPU, Memory, Network, Disk por pod/node
6. **Bundle Size** - JS/CSS size trends por release

---

## Exceções e Evolução

### Processo de Exceção
1. Documentar justificativa técnica no PR
2. Aprovação: Tech Lead + 1 dev sênior
3. Registrar em `docs/performance-exceptions.md`
4. Expiração: 3 meses (revisar e remover/renovar)

### Evolução dos Budgets
| Release | LCP | JS Total | API P99 | Notas |
|---------|-----|----------|---------|-------|
| v1.0 | 3.0s | 250KB | 500ms | Baseline |
| v1.1 | 2.5s | 200KB | 400ms | Otimizações |
| v1.2 | 2.0s | 170KB | 300ms | Target |
| v2.0 | 1.8s | 150KB | 200ms | Stretch |

---

*Performance Budget gerado automaticamente pelo Tech Lead Agent da Software Factory*
*Revisar a cada release minor ou mudança arquitetural*