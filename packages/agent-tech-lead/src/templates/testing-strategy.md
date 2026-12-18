# Estratégia de Testes - {{projectId}}

**Projeto:** {{projectId}}
**Tipo:** {{projectType}}
**Data:** {{timestamp}}
**Versão:** 1.0.0
**Status:** Draft

---

## Visão Geral

Esta estratégia define a abordagem de testes para garantir qualidade, confiabilidade e velocidade de entrega.

### Princípios

1. **Test Pyramid** - Muitos unitários, alguns integração, poucos E2E
2. **Fast Feedback** - Unit < 100ms, Integration < 5s, E2E < 30s
3. **Determinístico** - Mesmo input = mesmo output, sempre
4. **Isolado** - Testes não dependem uns dos outros
4. **Significativo** - Testar comportamento, não implementação
5. **Automatizado** - 100% no CI, zero manual para regressão

---

## Pirâmide de Testes

```
                    ████████
                   ████████████      E2E (5-10%)
                  ████████████████
                 ████████████████████   Integration (20-30%)
                ████████████████████████
               ████████████████████████████
              ████████████████████████████████  Unit (60-70%)
             ████████████████████████████████████
```

### Metas de Cobertura

| Camada | Target | Mínimo | Ferramenta |
|--------|--------|--------|------------|
| **Unit** | {{coverageTargets.unit}}% | 70% | Vitest |
| **Integration** | {{coverageTargets.integration}}% | 50% | Testcontainers + Vitest |
| **E2E** | {{coverageTargets.e2e}}% | Critical paths | Playwright |
| **Contract** | 100% endpoints | 100% | Pact |
| **Visual** | UI Components | 100% | Chromatic |

---

## Testes Unitários

### Escopo
- Funções puras (utils, helpers, calculations)
- Domain services (business logic)
- React hooks customizados
- Value objects, entities (domain logic)
- Mappers/transformers

### Não Testar (Unit)
- Framework code (React rendering, Express routing)
- Database queries (→ Integration)
- External API calls (→ Integration/Contract)
- UI rendering details (→ Visual/Component)

### Padrões

#### AAA (Arrange, Act, Assert)
```typescript
it("should calculate discount for premium users", () => {
  // Arrange
  const user = createUser({ tier: "PREMIUM" });
  const order = createOrder({ total: 100, user });
  
  // Act
  const discount = calculateOrderDiscount(order);
  
  // Assert
  expect(discount).toBe(15); // 15% for premium
});
```

#### Test Data Builders
```typescript
// test/builders/user.builder.ts
export class UserBuilder {
  private data: CreateUserDTO = {
    email: "test@example.com",
    name: "Test User",
    tier: "FREE",
  };

  withEmail(email: string) { this.data.email = email; return this; }
  withTier(tier: UserTier) { this.data.tier = tier; return this; }
  build(): User { return User.create(this.data); }
}

// Usage
const premiumUser = new UserBuilder().withTier("PREMIUM").build();
```

#### Mocking Strategy
```typescript
// ✅ Mock boundaries (external deps)
vi.mock("@infrastructure/external/payment-gateway", () => ({
  PaymentGateway: vi.fn().mockImplementation(() => ({
    charge: vi.fn().mockResolvedValue({ success: true, transactionId: "txn_123" }),
  })),
}));

// ✅ Test doubles para repositories (in-memory)
class InMemoryUserRepository implements UserRepository {
  private users = new Map<UserId, User>();
  async findById(id: UserId) { return this.users.get(id) || null; }
  async save(user: User) { this.users.set(user.id, user); }
}

// ❌ Não mockar domain logic
// ❌ Não mockar o que você está testando
```

### Organização
```
src/
├── user/
│   ├── user.service.ts
│   ├── user.service.test.ts        # Co-located
│   └── __mocks__/                  # Mocks compartilhados
└── shared/
    └── test/
        ├── builders/               # Test data builders
        ├── fixtures/               # Static test data
        └── utils/                  # Test utilities
```

---

## Testes de Integração

### Escopo
- API endpoints (HTTP in → HTTP out)
- Database operations (real DB)
- External service integration (real ou test doubles)
- Event publishing/consuming
- Authentication/Authorization flows

### Testcontainers para Infra
```typescript
// test/containers/postgres.container.ts
import { PostgreSqlContainer } from "@testcontainers/postgresql";
import { PrismaClient } from "@prisma/client";

export async function setupTestDatabase(): Promise<{ container: StartedPostgreSqlContainer; prisma: PrismaClient }> {
  const container = await new PostgreSqlContainer("postgres:16-alpine")
    .withDatabase("test_db")
    .withUsername("test")
    .withPassword("test")
    .start();

  const prisma = new PrismaClient({
    datasources: { db: { url: container.getConnectionUri() } },
  });

  await prisma.$connect();
  await prisma.$executeRawUnsafe(`RUN MIGRATIONS`);

  return { container, prisma };
}
```

### API Testing
```typescript
// user.api.integration.test.ts
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buildApp } from "@test/app-builder";
import { setupTestDatabase } from "@test/containers/postgres.container";

describe("User API Integration", () => {
  let app: FastifyInstance;
  let prisma: PrismaClient;
  let container: StartedPostgreSqlContainer;

  beforeAll(async () => {
    ({ container, prisma } = await setupTestDatabase());
    app = await buildApp({ prisma });
  });

  afterAll(async () => {
    await app.close();
    await prisma.$disconnect();
    await container.stop();
  });

  describe("POST /users", () => {
    it("should create user and return 201", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/users",
        payload: { email: "new@test.com", name: "New User" },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.email).toBe("new@test.com");
      expect(body.id).toBeDefined();

      // Verify in DB
      const user = await prisma.user.findUnique({ where: { id: body.id } });
      expect(user).not.toBeNull();
    });

    it("should return 400 for duplicate email", async () => {
      await app.inject({
        method: "POST",
        url: "/users",
        payload: { email: "dup@test.com", name: "User 1" },
      });

      const response = await app.inject({
        method: "POST",
        url: "/users",
        payload: { email: "dup@test.com", name: "User 2" },
      });

      expect(response.statusCode).toBe(400);
      expect(JSON.parse(response.body).error).toBe("CONFLICT");
    });
  });
});
```

### Parallel Execution
```typescript
// vitest.config.ts
export default defineConfig({
  test: {
    pool: "threads",
    poolOptions: { threads: { singleThread: false } },
    maxConcurrency: 4, // Adjust based on DB connections
  },
});
```

---

## Testes E2E (Playwright)

### Escopo
- Critical user journeys (Happy paths)
- Cross-browser compatibility
- Mobile responsiveness
- Authentication flows
- Payment/checkout flows

### Não Testar (E2E)
- Edge cases (→ Unit/Integration)
- All permutations (→ Unit/Integration)
- Visual details (→ Visual Regression)

### Page Object Model
```typescript
// e2e/pages/login.page.ts
export class LoginPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto("/login");
  }

  async login(email: string, password: string) {
    await this.page.fill('[data-testid="email"]', email);
    await this.page.fill('[data-testid="password"]', password);
    await this.page.click('[data-testid="submit"]');
  }

  async expectError(message: string) {
    await expect(this.page.locator('[data-testid="error"]')).toContainText(message);
  }
}

// e2e/auth.spec.ts
import { test, expect } from "@playwright/test";
import { LoginPage } from "./pages/login.page";

test.describe("Authentication", () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test("should login successfully with valid credentials", async () => {
    await loginPage.login("user@test.com", "password123");
    await expect(page).toHaveURL("/dashboard");
  });

  test("should show error for invalid credentials", async () => {
    await loginPage.login("wrong@test.com", "wrong");
    await loginPage.expectError("Invalid credentials");
  });
});
```

### Test Data Management
```typescript
// e2e/fixtures/test-data.ts
export const testUsers = {
  admin: { email: "admin@test.com", password: "admin123", role: "ADMIN" },
  manager: { email: "manager@test.com", password: "manager123", role: "MANAGER" },
  member: { email: "member@test.com", password: "member123", role: "MEMBER" },
};

// e2e/hooks/global-setup.ts
export default async function globalSetup() {
  // Seed test database via API or direct DB
  await seedTestData();
}
```

### CI Configuration
```yaml
# .github/workflows/e2e.yml
jobs:
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npm run build
      - run: npm run preview &  # Start preview server
      - run: npx playwright test --reporter=github
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
```

---

## Testes de Contrato (Pact)

### Consumer-Driven Contracts
```typescript
// test/contracts/user-api.consumer.test.ts
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PactV3, MatchersV3 } from "@pact-foundation/pact/v3";
import { UserApiClient } from "@frontend/api/user-client";

const { like, eachLike } = MatchersV3;

const provider = new PactV3({
  consumer: "web-app",
  provider: "user-api",
  dir: "./pacts",
});

describe("User API Contract", () => {
  beforeAll(() => provider.setup());
  afterAll(() => provider.finalize());

  it("should get user by id", async () => {
    await provider
      .given("user exists")
      .uponReceiving("a request for user by id")
      .withRequest({
        method: "GET",
        path: "/users/123",
        headers: { Authorization: "Bearer token" },
      })
      .willRespondWith({
        status: 200,
        headers: { "Content-Type": "application/json" },
        body: like({
          id: "123",
          email: "user@test.com",
          name: "Test User",
          createdAt: like("2024-01-01T00:00:00Z"),
        }),
      })
      .executeTest(async (mockServer) => {
        const client = new UserApiClient(mockServer.url);
        const user = await client.getUser("123");
        expect(user.email).toBe("user@test.com");
      });
  });
});
```

### Provider Verification
```yaml
# .github/workflows/contract-provider.yml
jobs:
  verify-contracts:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npm run test:contract:provider
        env:
          PACT_BROKER_URL: ${{ secrets.PACT_BROKER_URL }}
          PACT_BROKER_TOKEN: ${{ secrets.PACT_BROKER_TOKEN }}
```

---

## Testes Visuais (Chromatic)

### Component Stories
```typescript
// components/Button/Button.stories.tsx
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./Button";

const meta: Meta<typeof Button> = {
  component: Button,
  tags: ["autodocs"],
  parameters: {
    chromatic: { viewports: [375, 768, 1024, 1440] },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = { args: { variant: "primary", children: "Button" } };
export const Secondary: Story = { args: { variant: "secondary", children: "Button" } };
export const Disabled: Story = { args: { variant: "primary", disabled: true, children: "Button" } };
export const Loading: Story = { args: { variant: "primary", loading: true, children: "Button" } };
```

---

## Qualidade de Testes

### Mutation Testing
```bash
# Stryker para TypeScript
npx stryker run
# Target: > 80% mutation score
```

### Test Quality Metrics
| Métrica | Target | Ferramenta |
|---------|--------|------------|
| Coverage (lines) | > 80% | Vitest + c8 |
| Coverage (branches) | > 70% | Vitest + c8 |
| Mutation Score | > 80% | Stryker |
| Flaky Rate | < 1% | Custom tracking |
| Execution Time (unit) | < 30s | Vitest |
| Execution Time (integration) | < 2min | Vitest |
| Execution Time (E2E) | < 10min | Playwright |

### Bad Practices Detection
```typescript
// eslint-plugin-testing-library rules
// - no-debugging-utils
// - no-render-in-setup
// - no-unnecessary-act
// - prefer-screen-queries
// - prefer-user-event
```

---

## Dados de Teste

### Princípios
- **Determinístico** - Seeds fixos, não random
- **Isolado** - Cada teste seus próprios dados
- **Realista** - Dados parecem produção
- **Mínimo** - Apenas o necessário para o teste

### Factories vs Fixtures
```typescript
// Fixtures - dados estáticos compartilhados
export const userFixtures = {
  admin: { id: "usr_admin", email: "admin@test.com", role: "ADMIN" },
  member: { id: "usr_member", email: "member@test.com", role: "MEMBER" },
};

// Factories - dados dinâmicos por teste
export function createTestUser(overrides: Partial<User> = {}): User {
  return User.create({
    email: `test-${Date.now()}@test.com`,
    name: "Test User",
    ...overrides,
  });
}
```

### Database Seeding
```typescript
// test/seed.ts
export async function seedTestDatabase(prisma: PrismaClient) {
  await prisma.user.createMany({
    data: [
      { id: "usr_1", email: "admin@test.com", role: "ADMIN", ... },
      { id: "usr_2", email: "user@test.com", role: "MEMBER", ... },
    ],
    skipDuplicates: true,
  });
}
```

---

## CI/CD Integration

### Pipeline Stages
```yaml
# .github/workflows/test.yml
jobs:
  unit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run test:unit -- --coverage
      - uses: codecov/codecov-action@v3

  integration:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env: { POSTGRES_DB: test, POSTGRES_USER: test, POSTGRES_PASSWORD: test }
        ports: [5432:5432]
        options: --health-cmd="pg_isready" --health-interval=10s --health-timeout=5s --health-retries=5
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run test:integration

  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run build
      - run: npx playwright install chromium
      - run: npm run preview &
      - run: npx playwright test

  contract:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run test:contract:consumer
      - run: npm run test:contract:provider

  visual:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run build:storybook
      - uses: chromaui/action@v1
        with:
          projectToken: ${{ secrets.CHROMATIC_PROJECT_TOKEN }}
          buildScriptName: build:storybook
```

### Quality Gates
```yaml
# Quality gate - all must pass
- Unit coverage > 80%
- Integration coverage > 50%
- E2E critical paths 100% passing
- Contract tests 100% passing
- Visual regression 0 diffs (or approved)
- Mutation score > 80%
- Zero flaky tests
- Zero critical/security vulnerabilities
```

---

## Monitoramento de Qualidade

### Dashboards
- **Coverage Trends** - Por módulo, ao longo do tempo
- **Test Execution Time** - Identificar testes lentos
- **Flaky Tests** - Rastrear e priorizar fix
- **Mutation Score** - Por arquivo/módulo
- **Defect Escape Rate** - Bugs em produção vs detectados em teste

### Alertas
- Coverage drop > 5% → Block merge
- New flaky test → Create issue, assign owner
- Mutation score drop > 10% → Investigate
- E2E failure rate > 5% → Page on-call

---

*Estratégia de testes gerada automaticamente pelo Tech Lead Agent da Software Factory*
*Revisar a cada release major ou mudança arquitetural significativa*