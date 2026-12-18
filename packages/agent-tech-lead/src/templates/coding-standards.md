# Padrões de Código - {{projectId}}

**Projeto:** {{projectId}}
**Linguagem:** {{language}}
**Framework:** {{framework}}
**Data:** {{timestamp}}
**Versão:** 1.0.0
**Status:** Draft

---

## Princípios Gerais

1. **Consistência > Preferência Pessoal** - Padrões existem para reduzir carga cognitiva
2. **Explícito > Implícito** - Código legível por humanos, não apenas compiladores
3. **Segurança por Padrão** - Configurações seguras como default
4. **Performance Consciente** - Evitar otimização prematura, mas não ignorar óbvio
5. **Testabilidade** - Código fácil de testar é código bem desenhado

---

## TypeScript / JavaScript ({{language}})

### Configuração Base

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022"],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "forceConsistentCasingInFileNames": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  }
}
```

### Formatação (Prettier)

```json
// .prettierrc
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "bracketSpacing": true,
  "arrowParens": "always",
  "endOfLine": "lf",
  "plugins": ["prettier-plugin-organize-imports"]
}
```

### Linting (ESLint)

```json
// .eslintrc.json
{
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended-type-checked",
    "plugin:@typescript-eslint/stylistic-type-checked",
    "prettier"
  ],
  "parser": "@typescript-eslint/parser",
  "parserOptions": {
    "ecmaVersion": "latest",
    "sourceType": "module",
    "project": "./tsconfig.json",
    "tsconfigRootDir": "."
  },
  "plugins": ["@typescript-eslint", "import", "unused-imports"],
  "rules": {
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
    "@typescript-eslint/consistent-type-imports": "error",
    "@typescript-eslint/consistent-type-exports": "error",
    "@typescript-eslint/prefer-nullish-coalescing": "error",
    "@typescript-eslint/prefer-optional-chain": "error",
    "import/order": ["error", { "groups": ["builtin", "external", "internal", "parent", "sibling", "index"], "newlines-between": "always" }],
    "unused-imports/no-unused-imports": "error"
  }
}
```

---

## Convenções de Naming

| Tipo | Convenção | Exemplo |
|------|-----------|---------|
| Variáveis / Funções | `camelCase` | `getUserById`, `userName` |
| Constantes | `UPPER_SNAKE_CASE` | `MAX_RETRY_ATTEMPTS`, `API_BASE_URL` |
| Tipos / Interfaces | `PascalCase` | `User`, `UserRepository`, `CreateUserDTO` |
| Type Aliases | `PascalCase` | `UserId`, `Result<T>` |
| Enums | `PascalCase` (singular) | `UserStatus`, `OrderType` |
| Enum Values | `UPPER_SNAKE_CASE` | `UserStatus.ACTIVE` |
| Classes | `PascalCase` | `UserService`, `DatabaseConnection` |
| Arquivos (tipos) | `kebab-case` | `user-service.ts`, `create-user.dto.ts` |
| Arquivos (testes) | `*.test.ts` / `*.spec.ts` | `user-service.test.ts` |
| Pastas | `kebab-case` | `user-service/`, `shared/utils/` |

---

## Imports e Exports

### Ordem de Imports
```typescript
// 1. Built-in / External packages
import { z } from "zod";
import { FastifyInstance } from "fastify";

// 2. Internal packages (workspace)
import { User } from "@domain/user";
import { UserRepository } from "@infrastructure/repositories";

// 3. Relative imports (parent → sibling → index)
import { validateUser } from "../validators/user.validator";
import { userService } from "./user.service";
import { USER_ERRORS } from "./user.errors";
```

### Type-only Imports
```typescript
// ✅ Bom
import type { User, UserId } from "@domain/user";
import { UserRepository } from "@infrastructure/repositories";

// ❌ Ruim
import { User, UserId, UserRepository } from "@domain/user";
```

### Barrel Exports (index.ts)
```typescript
// domain/user/index.ts
export * from "./user.entity";
export * from "./user.repository";
export * from "./user.service";
export * from "./user.errors";
```

---

## Tipagem

### Strict Mode - Sempre
```typescript
// ✅ Tipos explícitos em APIs públicas
export async function getUserById(id: UserId): Promise<User | null> { ... }

// ✅ Generics com constraints
function mapArray<T, U>(arr: T[], fn: (item: T) => U): U[] { ... }

// ✅ Discriminated Unions para estados
type Result<T> =
  | { status: "success"; data: T }
  | { status: "error"; error: AppError };

// ❌ Evitar any
// ❌ Evitar implicit any (strict: true previne)
```

### Utility Types Preferidos
```typescript
// Partial para updates
type UpdateUserDTO = Partial<Pick<User, "name" | "email" | "avatar">>;

// Required para criação
type CreateUserDTO = Required<Pick<User, "email" | "password">> & 
  Partial<Pick<User, "name" | "avatar">>;

// Omit para remover campos internos
type PublicUser = Omit<User, "passwordHash" | "refreshToken">;

// Pick para selecionar
type UserSummary = Pick<User, "id" | "name" | "email">;
```

### Branded Types para IDs
```typescript
declare const __brand: unique symbol;
type Brand<T, B> = T & { readonly [__brand]: B };

type UserId = Brand<string, "UserId">;
type ProjectId = Brand<string, "ProjectId">;

function createUserId(id: string): UserId {
  return id as UserId; // Validação real no boundary
}
```

---

## Error Handling

### Custom Error Classes
```typescript
// shared/errors/app-error.ts
export abstract class AppError extends Error {
  abstract readonly code: string;
  abstract readonly statusCode: number;
  readonly isOperational = true;
  readonly timestamp = new Date().toISOString();

  constructor(
    message: string,
    public readonly cause?: Error,
    public readonly context?: Record<string, unknown>
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

// shared/errors/validation-error.ts
export class ValidationError extends AppError {
  readonly code = "VALIDATION_ERROR";
  readonly statusCode = 400;
  constructor(message: string, public readonly fields: Record<string, string[]>) {
    super(message);
  }
}

// shared/errors/not-found-error.ts
export class NotFoundError extends AppError {
  readonly code = "NOT_FOUND";
  readonly statusCode = 404;
  constructor(resource: string, id: string) {
    super(`${resource} with id ${id} not found`);
  }
}
```

### Result Pattern (Functional Error Handling)
```typescript
// shared/result.ts
export type Result<T, E = AppError> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export const ok = <T>(value: T): Result<T> => ({ ok: true, value });
export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });

// Usage
async function getUser(id: UserId): Promise<Result<User, NotFoundError>> {
  const user = await repo.findById(id);
  if (!user) return err(new NotFoundError("User", id));
  return ok(user);
}

// Consumer
const result = await getUser(userId);
if (!result.ok) {
  // Handle error - type safe!
  switch (result.error.code) {
    case "NOT_FOUND": return reply.code(404).send({ error: result.error.message });
  }
}
// result.value is User (narrowed)
```

### Async Error Handling
```typescript
// ✅ Try/catch com tipagem
try {
  const user = await getUserOrThrow(id);
} catch (error) {
  if (error instanceof NotFoundError) { ... }
  throw error; // Re-throw unknown
}

// ✅ Wrapper para controllers (express/fastify)
export async function handleResult<T>(
  result: Promise<Result<T>>,
  reply: FastifyReply
): Promise<void> {
  const outcome = await result;
  if (!outcome.ok) {
    return reply.code(outcome.error.statusCode).send({
      error: outcome.error.code,
      message: outcome.error.message,
    });
  }
  return reply.send(outcome.value);
}
```

---

## Padrões de Código

### Functions
```typescript
// ✅ Pequenas, single responsibility, pure quando possível
export function calculateDiscount(price: number, discount: Discount): number {
  return price * (1 - discount.percent / 100);
}

// ✅ Early returns
export function processOrder(order: Order): Result<ProcessedOrder> {
  if (order.status !== "PENDING") {
    return err(new ValidationError("Order must be pending", { status: ["Invalid status"] }));
  }
  if (order.items.length === 0) {
    return err(new ValidationError("Order must have items", { items: ["Empty"] }));
  }
  // ... process
}
```

### Classes
```typescript
// ✅ Dependency injection via constructor
export class UserService {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly eventBus: EventBus,
    private readonly logger: Logger
  ) {}

  async createUser(data: CreateUserDTO): Promise<Result<User, ValidationError>> {
    // Validation
    const validation = createUserSchema.safeParse(data);
    if (!validation.success) {
      return err(new ValidationError("Invalid data", validation.error.flatten().fieldErrors));
    }

    // Business logic
    const user = User.create(validation.data);
    await this.userRepo.save(user);
    await this.eventBus.publish(new UserCreatedEvent(user.id));

    return ok(user);
  }
}
```

### Repository Pattern
```typescript
// Domain interface
export interface UserRepository {
  findById(id: UserId): Promise<User | null>;
  findByEmail(email: Email): Promise<User | null>;
  save(user: User): Promise<void>;
  delete(id: UserId): Promise<void>;
}

// Infrastructure implementation
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: UserId): Promise<User | null> {
    const data = await this.prisma.user.findUnique({ where: { id } });
    return data ? User.fromPersistence(data) : null;
  }
  // ...
}
```

---

## Testing Patterns

### Unit Tests
```typescript
// user-service.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { UserService } from "./user-service";
import { InMemoryUserRepository } from "@test/in-memory-user-repository";
import { TestEventBus } from "@test/test-event-bus";

describe("UserService", () => {
  let service: UserService;
  let repo: InMemoryUserRepository;
  let eventBus: TestEventBus;

  beforeEach(() => {
    repo = new InMemoryUserRepository();
    eventBus = new TestEventBus();
    service = new UserService(repo, eventBus, testLogger);
  });

  describe("createUser", () => {
    it("should create user and publish event", async () => {
      const result = await service.createUser({ email: "test@test.com", name: "Test" });
      
      expect(result.ok).toBe(true);
      expect(result.value.email).toBe("test@test.com");
      expect(eventBus.published).toHaveLength(1);
      expect(eventBus.published[0]).toBeInstanceOf(UserCreatedEvent);
    });

    it("should fail with invalid email", async () => {
      const result = await service.createUser({ email: "invalid", name: "Test" });
      
      expect(result.ok).toBe(false);
      expect(result.error.code).toBe("VALIDATION_ERROR");
    });
  });
});
```

### Integration Tests
```typescript
// user.api.test.ts
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buildApp } from "@test/app-builder";
import { TestDatabase } from "@test/test-database";

describe("User API", () => {
  let app: FastifyInstance;
  let db: TestDatabase;

  beforeAll(async () => {
    db = await TestDatabase.setup();
    app = await buildApp({ database: db });
  });

  afterAll(async () => {
    await app.close();
    await db.teardown();
  });

  it("POST /users - should create user", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/users",
      payload: { email: "test@test.com", name: "Test" },
    });

    expect(response.statusCode).toBe(201);
    expect(JSON.parse(response.body)).toMatchObject({
      email: "test@test.com",
      name: "Test",
    });
  });
});
```

---

## Git Workflow

### Branch Naming
```
feature/{ticket-id}-short-description    # Nova funcionalidade
fix/{ticket-id}-short-description        # Bug fix
refactor/{ticket-id}-short-description   # Refatoração
chore/{ticket-id}-short-description      # Manutenção
docs/{ticket-id}-short-description       # Documentação
```

### Commit Messages (Conventional Commits)
```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

| Type | Uso |
|------|-----|
| `feat` | Nova funcionalidade |
| `fix` | Correção de bug |
| `refactor` | Refatoração (sem mudança de comportamento) |
| `perf` | Melhoria de performance |
| `docs` | Documentação |
| `style` | Formatação (prettier, etc) |
| `test` | Testes |
| `chore` | Manutenção (deps, build, etc) |
| `ci` | CI/CD |
| `revert` | Reverter commit |

**Exemplos:**
```
feat(user): add email verification flow

fix(auth): handle expired refresh token gracefully

refactor(order): extract pricing logic to domain service

perf(api): add response caching for GET /products

docs(architecture): update C4 diagrams for new bounded context
```

### Pull Requests
- **Title:** Mesmo formato do commit
- **Description:** O quê, por quê, como testar
- **Reviewers:** Mínimo 1 aprovação (Tech Lead para arquitetura)
- **Checks:** Todos passando (lint, typecheck, test, build)
- **Merge:** Squash and merge (linear history)

---

## Ferramentas de Qualidade

### Pre-commit (Husky + lint-staged)
```json
// package.json
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged"
    }
  },
  "lint-staged": {
    "*.{ts,tsx,js,jsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md,yml,yaml}": ["prettier --write"]
  }
}
```

### CI Checks
```yaml
# .github/workflows/quality.yml
jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test:coverage
      - run: npm run build
```

---

## Exceções e Evolução

### Processo de Exceção
1. Abrir issue/PR com justificativa técnica
2. Discussão assíncrona (48h mínimo)
3. Aprovação por Tech Lead + 1 dev sênior
4. Documentar exceção no `docs/exceptions.md`
5. Revisar em 6 meses

### Evolução dos Padrões
- **Patch:** Clarificações, exemplos, typos
- **Minor:** Novas regras, ferramentas, patterns
- **Major:** Breaking changes (raro, planejado)

---

*Padrões de código gerados automaticamente pelo Tech Lead Agent da Software Factory*
*Baseado em: TypeScript Best Practices, Clean Code, Google TypeScript Style Guide*