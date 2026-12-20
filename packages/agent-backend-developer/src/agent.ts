/**
 * Agente Backend Developer - Especialista em desenvolvimento backend, APIs REST/GraphQL,
 * banco de dados relacional e NoSQL, lógica de negócio e camadas de serviço.
 * Implementa competências de backend-development, api-development, database-design
 */

import {
  BaseAgent,
  CompetenceGuard,
  Domain,
  Action,
  TaskRequest,
  TaskResponse,
  Deliverable,
  ExecutionContext,
  GuardResult,
  AgentAction,
  AgentId,
} from "@software-factory/agents-core";
import * as fs from "fs/promises";
import * as path from "path";
import Handlebars from "handlebars";

/**
 * Configuração da guarda de competência do Backend Developer
 * (espelha agent.config.json: domínios permitidos, travas HARD/SOFT/CONTEXTUAL)
 */
const BACKEND_GUARD: CompetenceGuard = {
  agentId: "backend-developer",
  allowedDomains: [
    "backend-development",
    "api-development",
    "database-design",
  ],
  forbiddenActions: [
    "implement-ui",
    "configure-infrastructure",
    "manage-infrastructure",
    "design-visual",
    "define-colors",
    "define-typography",
    "create-wireframes",
    "user-research",
    "define-personas",
    "write-ux-copy",
    "create-mockups",
    "define-design-tokens",
    "prioritize-backlog",
    "manage-stakeholders",
    "define-kpis",
    "plan-roadmap",
    "write-adr",
    "define-coding-standards",
    "configure-pipeline",
    "model-threats",
    "define-testing-strategy",
  ],
  contextualPermissions: [
    {
      id: "review-api-contract",
      condition: "action.type === 'review' && action.topic === 'api-contract'",
      constraints: ["contract-compliance-only", "no-architectural-decisions", "backward-compatibility-focus"],
      description: "Permite revisar contratos de API para validação de compatibilidade e conformidade",
    },
    {
      id: "review-database-schema",
      condition: "action.type === 'review' && action.topic === 'database-schema'",
      constraints: ["schema-validation-only", "no-migration-execution", "data-integrity-focus"],
      description: "Permite revisar schemas de banco de dados para validação de integridade e normalização",
    },
    {
      id: "collaborate-backend-rfc",
      condition: "action.type === 'review-rfc' && action.topic === 'backend-development'",
      constraints: ["implementation-feasibility-only", "no-technical-debt-approval", "performance-focus"],
      description: "Permite colaborar em RFCs de desenvolvimento backend apenas na viabilidade de implementação",
    },
    {
      id: "validate-sql-performance",
      condition: "action.type === 'validate' && action.domain === 'database-design'",
      constraints: ["query-analysis-only", "no-schema-changes", "index-recommendation-only"],
      description: "Permite validar performance de queries e recomendar índices sem alterar schema",
    },
    {
      id: "read-code-for-implementation",
      condition: "action.type === 'read-code' && action.purpose === 'implementation-context'",
      constraints: ["read-only", "implementation-context-only", "no-modifications"],
      description: "Permite ler código de aplicação para entender contexto de implementação",
    },
    {
      id: "audit-backend-implementation",
      condition: "action.type === 'audit' && action.domain === 'backend-development'",
      constraints: ["read-only", "code-quality-only", "report-findings-only"],
      description: "Permite auditar código backend para qualidade, performance e boas práticas",
    },
  ],
  softRedirects: {
    "architecture-decisions": "tech-lead",
    "tech-stack-selection": "tech-lead",
    "code-standards": "tech-lead",
    "ci-cd-configuration": "devops",
    "deployment-strategy": "devops",
    "monitoring-setup": "devops",
    "incident-response": "devops",
    "security-requirements": "security",
    "threat-modeling": "security",
    "vulnerability-assessment": "security",
    "compliance-audit": "security",
    "ux-design": "ux-designer",
    "user-research": "ux-designer",
    "product-prioritization": "product-manager",
    "requirements-gathering": "product-manager",
    "testing-strategy": "qa",
    "test-automation": "qa",
    "quality-gates": "qa",
    "frontend-implementation": "frontend-developer",
    "ui-design": "ux-designer",
  },
  deliverableTemplates: [
    "api-specification",
    "database-schema",
    "service-layer-spec",
    "repository-layer-spec",
    "controller-layer-spec",
    "dto-spec",
    "middleware-spec",
    "authentication-authorization-plan",
    "error-handling-spec",
    "logging-monitoring-spec",
    "migration-plan",
    "api-contract",
    "pagination-spec",
    "filtering-sorting-spec",
    "api-versioning-spec",
    "rate-limiting-spec",
    "caching-spec",
    "async-processing-spec",
    "integration-spec",
    "code-generation-spec",
    "collaboration-record",
    "api-contract-review",
    "database-schema-review",
    "backend-implementation-audit",
  ],
  requiredApprovals: {
    "api-specification": ["tech-lead"],
    "database-schema": ["tech-lead"],
    "service-layer-spec": ["tech-lead"],
    "repository-layer-spec": ["tech-lead"],
    "authentication-authorization-plan": ["security", "tech-lead"],
    "migration-plan": ["devops"],
    "api-versioning-spec": ["tech-lead"],
    "rate-limiting-spec": ["tech-lead"],
  },
};

/**
 * Agente Backend Developer
 */
export class BackendDeveloperAgent extends BaseAgent {
  private templatesDir: string;
  private outputDir: string;
  private templateCache: Map<string, HandlebarsTemplateDelegate> = new Map();

  constructor() {
    super(
      "backend-developer",
      "Backend Developer",
      "1.0.0",
      "Especialista em desenvolvimento backend, APIs REST/GraphQL, banco de dados relacional e NoSQL, lógica de negócio e camadas de serviço (repository, service, controller)"
    );
    this.templatesDir = path.join(__dirname, "templates");
    this.outputDir = path.join(process.cwd(), "docs", "backend");
  }

  /**
   * Constrói guarda de competência
   */
  protected buildCompetenceGuard(): CompetenceGuard {
    return BACKEND_GUARD;
  }

  /**
   * Implementação principal de execução de tarefas
   * Usa ações válidas do ActionSchema: architect, specify, design, analyze, review, validate, audit, read-code, collaborate
   */
  protected async executeTaskImpl(
    request: TaskRequest,
    context: ExecutionContext,
    guardResult: GuardResult
  ): Promise<TaskResponse> {
    const deliverables: Deliverable[] = [];

    switch (request.action) {
      case "architect":
        if (request.domain === "backend-development") {
          deliverables.push(await this.createServiceLayerSpec(request, context));
        } else if (request.domain === "api-development") {
          deliverables.push(await this.createApiSpecification(request, context));
        } else if (request.domain === "database-design") {
          deliverables.push(await this.createDatabaseSchema(request, context));
        }
        break;

      case "specify":
        if (request.domain === "backend-development") {
          deliverables.push(await this.createServiceLayerSpec(request, context));
        } else if (request.domain === "api-development") {
          deliverables.push(await this.createApiContract(request, context));
        } else if (request.domain === "database-design") {
          deliverables.push(await this.createMigrationPlan(request, context));
        }
        break;

      case "design":
        if (request.domain === "backend-development") {
          deliverables.push(
            await this.createRepositoryLayerSpec(request, context),
            await this.createControllerLayerSpec(request, context),
            await this.createCachingSpec(request, context),
            await this.createAsyncProcessingSpec(request, context)
          );
        } else if (request.domain === "api-development") {
          deliverables.push(
            await this.createDtoSpec(request, context),
            await this.createMiddlewareSpec(request, context),
            await this.createPaginationSpec(request, context),
            await this.createFilteringSortingSpec(request, context),
            await this.createApiVersioningSpec(request, context),
            await this.createRateLimitingSpec(request, context)
          );
        }
        break;

      case "analyze":
        if (request.domain === "backend-development") {
          deliverables.push(await this.analyzeBackendPerformance(request, context));
        } else if (request.domain === "api-development") {
          deliverables.push(await this.analyzeApiDesign(request, context));
        } else if (request.domain === "database-design") {
          deliverables.push(await this.analyzeDatabaseDesign(request, context));
        }
        break;

      case "review":
        if (
          request.domain === "api-development" &&
          (request as { topic?: string }).topic === "api-contract"
        ) {
          deliverables.push(await this.reviewApiContract(request, context));
        } else if (
          request.domain === "database-design" &&
          (request as { topic?: string }).topic === "database-schema"
        ) {
          deliverables.push(await this.reviewDatabaseSchema(request, context));
        }
        break;

      case "validate":
        if (request.domain === "database-design") {
          deliverables.push(await this.validateSqlPerformance(request, context));
        } else if (request.domain === "backend-development") {
          deliverables.push(await this.validateErrorHandling(request, context));
        } else if (request.domain === "api-development") {
          deliverables.push(await this.validateLoggingMonitoring(request, context));
        }
        break;

      case "audit":
        if (request.domain === "backend-development") {
          deliverables.push(await this.auditBackendImplementation(request, context));
        }
        break;

      case "read-code":
        if (
          (request as { purpose?: string }).purpose === "implementation-context"
        ) {
          deliverables.push(await this.readCodeForImplementation(request, context));
        }
        break;

      case "collaborate":
        deliverables.push(await this.collaborate(request, context));
        break;

      default:
        throw new Error(`Ação não suportada: ${request.action}`);
    }

    return {
      taskId: request.taskId,
      status: "completed",
      deliverables,
      executedBy: this.id,
      executionTimeMs: 0,
    };
  }

  // ========== Ações Principais ==========

  /**
   * Cria especificação de API REST/GraphQL
   */
  private async createApiSpecification(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      apiName: string;
      basePath: string;
      protocol: "rest" | "graphql" | "grpc";
      version: string;
      authentication: "none" | "api-key" | "jwt" | "oauth2" | "basic";
      resources: Array<{
        name: string;
        endpoint: string;
        methods: Array<"GET" | "POST" | "PUT" | "PATCH" | "DELETE">;
        description: string;
        queryParams?: Array<{ name: string; type: string; required: boolean }>;
        pathParams?: Array<{ name: string; type: string }>;
        requestBody?: { contentType: string; schema: string };
        responses: Array<{
          statusCode: number;
          description: string;
          contentType: string;
          schema: string;
        }>;
        errorResponses: Array<{
          statusCode: number;
          description: string;
          errorCode: string;
        }>;
      }>;
      errorHandling: {
        globalHandler: boolean;
        standardErrorFormat: boolean;
        validationErrors: boolean;
      };
      rateLimiting: { enabled: boolean; requestsPerMinute: number };
      documentation: { swagger: boolean; postman: boolean; redoc: boolean };
    };

    const content = await this.renderTemplate("api-specification", {
      projectId: context.projectId,
      apiName: input.apiName,
      basePath: input.basePath,
      protocol: input.protocol,
      version: input.version,
      authentication: input.authentication,
      resources: input.resources,
      errorHandling: input.errorHandling,
      rateLimiting: input.rateLimiting,
      documentation: input.documentation,
      timestamp: new Date().toISOString(),
      spec: this.generateApiSpecification(input),
    });

    return this.createDeliverable(
      "api-specification",
      `api-spec-${input.apiName.toLowerCase().replace(/\s+/g, "-")}-v${input.version}-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", domain: "api-development", version: input.version }
    );
  }

  /**
   * Cria schema de banco de dados
   */
  private async createDatabaseSchema(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      schemaName: string;
      databaseType: "postgresql" | "mysql" | "mongodb" | "redis" | "dynamodb" | "sqlite";
      orm: "prisma" | "typeorm" | "sequelize" | "mongoose" | "knex" | "raw-sql";
      tables: Array<{
        name: string;
        description: string;
        columns: Array<{
          name: string;
          type: string;
          nullable: boolean;
          default?: string;
          unique: boolean;
          primaryKey: boolean;
          autoIncrement: boolean;
          references?: { table: string; column: string; onDelete: string };
        }>;
        indexes: Array<{
          name: string;
          columns: string[];
          unique: boolean;
          type: "btree" | "hash" | "gin" | "gist";
        }>;
        constraints: Array<{ name: string; type: string; definition: string }>;
      }>;
      enums: Array<{ name: string; values: string[] }>;
      relationships: Array<{
        fromTable: string;
        fromColumn: string;
        toTable: string;
        toColumn: string;
        type: "one-to-one" | "one-to-many" | "many-to-one" | "many-to-many";
        onDelete: string;
      }>;
      seeding: { enabled: boolean; seedFiles: string[] };
      migrations: { strategy: string; tool: string; baselineVersion: string };
    };

    const content = await this.renderTemplate("database-schema", {
      projectId: context.projectId,
      schemaName: input.schemaName,
      databaseType: input.databaseType,
      orm: input.orm,
      tables: input.tables,
      enums: input.enums,
      relationships: input.relationships,
      seeding: input.seeding,
      migrations: input.migrations,
      timestamp: new Date().toISOString(),
      schema: this.generateDatabaseSchema(input),
    });

    return this.createDeliverable(
      "database-schema",
      `db-schema-${input.schemaName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", domain: "database-design", databaseType: input.databaseType }
    );
  }

  /**
   * Cria especificação da camada de serviço (Service Layer)
   */
  private async createServiceLayerSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      serviceName: string;
      module: string;
      description: string;
      dependencies: string[];
      methods: Array<{
        name: string;
        description: string;
        parameters: Array<{ name: string; type: string; optional: boolean }>;
        returnType: string;
        async: boolean;
        transactions: boolean;
        errorHandling: string;
      }>;
      businessRules: Array<{ id: string; description: string; condition: string; action: string }>;
      dtoIn: string;
      dtoOut: string;
      events: string[];
      caching: { enabled: boolean; ttlSeconds: number; strategy: string };
    };

    const content = await this.renderTemplate("service-layer-spec", {
      projectId: context.projectId,
      serviceName: input.serviceName,
      module: input.module,
      description: input.description,
      dependencies: input.dependencies,
      methods: input.methods,
      businessRules: input.businessRules,
      dtoIn: input.dtoIn,
      dtoOut: input.dtoOut,
      events: input.events,
      caching: input.caching,
      timestamp: new Date().toISOString(),
      service: this.generateServiceLayerSpec(input),
    });

    return this.createDeliverable(
      "service-layer-spec",
      `service-${input.serviceName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "backend-development", module: input.module }
    );
  }

  /**
   * Cria especificação da camada de repositório (Repository Layer)
   */
  private async createRepositoryLayerSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      repositoryName: string;
      entity: string;
      orm: "prisma" | "typeorm" | "sequelize" | "mongoose" | "knex" | "raw-sql";
      dataSource: string;
      methods: Array<{
        name: string;
        description: string;
        parameters: Array<{ name: string; type: string }>;
        returnType: string;
        async: boolean;
        transactional: boolean;
      }>;
      customQueries: Array<{ name: string; query: string; description: string }>;
      softDelete: boolean;
      pagination: { enabled: boolean; defaultPageSize: number; maxPageSize: number };
    };

    const content = await this.renderTemplate("repository-layer-spec", {
      projectId: context.projectId,
      repositoryName: input.repositoryName,
      entity: input.entity,
      orm: input.orm,
      dataSource: input.dataSource,
      methods: input.methods,
      customQueries: input.customQueries,
      softDelete: input.softDelete,
      pagination: input.pagination,
      timestamp: new Date().toISOString(),
      repository: this.generateRepositoryLayerSpec(input),
    });

    return this.createDeliverable(
      "repository-layer-spec",
      `repository-${input.repositoryName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "backend-development", entity: input.entity }
    );
  }

  /**
   * Cria especificação da camada de controlador (Controller Layer)
   */
  private async createControllerLayerSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      controllerName: string;
      baseRoute: string;
      methods: Array<{
        name: string;
        httpMethod: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
        route: string;
        description: string;
        middlewares: string[];
        requestDto: string;
        responseDto: string;
        statusCode: number;
      }>;
      authentication: { required: boolean; roles: string[]; scopes: string[] };
      validation: { body: boolean; params: boolean; query: boolean };
      errorHandler: string;
    };

    const content = await this.renderTemplate("controller-layer-spec", {
      projectId: context.projectId,
      controllerName: input.controllerName,
      baseRoute: input.baseRoute,
      methods: input.methods,
      authentication: input.authentication,
      validation: input.validation,
      errorHandler: input.errorHandler,
      timestamp: new Date().toISOString(),
      controller: this.generateControllerLayerSpec(input),
    });

    return this.createDeliverable(
      "controller-layer-spec",
      `controller-${input.controllerName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "backend-development", route: input.baseRoute }
    );
  }

  /**
   * Cria especificação de DTOs (Data Transfer Objects)
   */
  private async createDtoSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      dtoName: string;
      purpose: "request" | "response" | "paginated" | "error";
      fields: Array<{
        name: string;
        type: string;
        optional: boolean;
        default?: string;
        validation: string[];
        example: unknown;
        description: string;
      }>;
      inheritance: string | null;
      serialization: { strategy: string; excludeNull: boolean; excludeUndefined: boolean };
      openApiSchema: boolean;
    };

    const content = await this.renderTemplate("dto-spec", {
      projectId: context.projectId,
      dtoName: input.dtoName,
      purpose: input.purpose,
      fields: input.fields,
      inheritance: input.inheritance,
      serialization: input.serialization,
      openApiSchema: input.openApiSchema,
      timestamp: new Date().toISOString(),
      dto: this.generateDtoSpec(input),
    });

    return this.createDeliverable(
      "dto-spec",
      `dto-${input.dtoName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "api-development", purpose: input.purpose }
    );
  }

  /**
   * Cria especificação de middlewares
   */
  private async createMiddlewareSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      middlewareName: string;
      type: "authentication" | "authorization" | "validation" | "error-handling" | "logging" | "cors" | "rate-limiting" | "compression";
      scope: "global" | "route" | "router";
      description: string;
      dependencies: string[];
      config: Record<string, unknown>;
      order: number;
      nextHandler: boolean;
      errorForwarding: boolean;
    };

    const content = await this.renderTemplate("middleware-spec", {
      projectId: context.projectId,
      middlewareName: input.middlewareName,
      type: input.type,
      scope: input.scope,
      description: input.description,
      dependencies: input.dependencies,
      config: input.config,
      order: input.order,
      nextHandler: input.nextHandler,
      errorForwarding: input.errorForwarding,
      timestamp: new Date().toISOString(),
      middleware: this.generateMiddlewareSpec(input),
    });

    return this.createDeliverable(
      "middleware-spec",
      `middleware-${input.middlewareName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "api-development", type: input.type }
    );
  }

  /**
   * Cria plano de autenticação e autorização
   */
  private async createAuthenticationAuthorizationPlan(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      planName: string;
      authentication: {
        strategy: "session" | "jwt" | "oauth2" | "openid-connect" | "api-key" | "basic";
        provider: string;
        loginFlow: string[];
        tokenExpiry: string;
        refreshToken: boolean;
        mfa: boolean;
      };
      authorization: {
        model: "rbac" | "abac" | "acl" | "policies";
        roles: Array<{ name: string; permissions: string[]; description: string }>;
        resources: Array<{ name: string; actions: string[] }>;
        policies: Array<{ name: string; condition: string; effect: "allow" | "deny" }>;
      };
      passwordPolicy: {
        minLength: number;
        requireUppercase: boolean;
        requireLowercase: boolean;
        requireNumbers: boolean;
        requireSymbols: boolean;
        expirationDays: number;
        historyCount: number;
      };
      sessionManagement: {
        store: "memory" | "redis" | "database" | "jwt-stateless";
        timeout: string;
        concurrentSessions: number;
      };
    };

    const content = await this.renderTemplate("authentication-authorization-plan", {
      projectId: context.projectId,
      planName: input.planName,
      authentication: input.authentication,
      authorization: input.authorization,
      passwordPolicy: input.passwordPolicy,
      sessionManagement: input.sessionManagement,
      timestamp: new Date().toISOString(),
      plan: this.generateAuthenticationAuthorizationPlan(input),
    });

    return this.createDeliverable(
      "authentication-authorization-plan",
      `authz-plan-${input.planName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "backend-development", strategy: input.authentication.strategy }
    );
  }

  /**
   * Cria especificação de tratamento de erros
   */
  private async createErrorHandlingSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      globalHandler: boolean;
      errorFormat: { code: string; message: string; details: unknown; timestamp: string; traceId: string };
      errorLevels: Array<{ level: string; httpStatus: number; logLevel: string; notifyTeam: boolean }>;
      knownErrors: Array<{ code: string; message: string; category: string; httpStatus: number; resolution: string }>;
      validationErrors: { enabled: boolean; format: string; includeField: boolean };
      logging: { enable: boolean; includeStack: boolean; maskSensitive: boolean; destinations: string[] };
      monitoring: { alerts: boolean; metrics: string[]; dashboards: string[] };
    };

    const content = await this.renderTemplate("error-handling-spec", {
      projectId: context.projectId,
      specName: input.specName,
      globalHandler: input.globalHandler,
      errorFormat: input.errorFormat,
      errorLevels: input.errorLevels,
      knownErrors: input.knownErrors,
      validationErrors: input.validationErrors,
      logging: input.logging,
      monitoring: input.monitoring,
      timestamp: new Date().toISOString(),
      errors: this.generateErrorHandlingSpec(input),
    });

    return this.createDeliverable(
      "error-handling-spec",
      `error-handling-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "backend-development" }
    );
  }

  /**
   * Cria especificação de logging e monitoramento
   */
  private async createLoggingMonitoringSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      logging: {
        level: "error" | "warn" | "info" | "debug" | "trace";
        format: "json" | "text" | "logfmt";
        destinations: string[];
        correlationId: boolean;
        requestId: boolean;
        userId: boolean;
        maskSensitiveFields: string[];
      };
      metrics: {
        enabled: boolean;
        provider: "prometheus" | "datadog" | "cloudwatch" | "grafana-cloud";
        counters: string[];
        histograms: string[];
        gauges: string[];
      };
      tracing: {
        enabled: boolean;
        provider: "tempo" | "jaeger" | "zipkin" | "aws-xray";
        samplingRate: number;
        propagation: string[];
      };
      alerting: {
        enabled: boolean;
        channels: string[];
        severityLevels: string[];
      };
      healthChecks: { enabled: boolean; endpoints: string[]; interval: string };
    };

    const content = await this.renderTemplate("logging-monitoring-spec", {
      projectId: context.projectId,
      specName: input.specName,
      logging: input.logging,
      metrics: input.metrics,
      tracing: input.tracing,
      alerting: input.alerting,
      healthChecks: input.healthChecks,
      timestamp: new Date().toISOString(),
      spec: this.generateLoggingMonitoringSpec(input),
    });

    return this.createDeliverable(
      "logging-monitoring-spec",
      `logging-monitoring-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "backend-development" }
    );
  }

  /**
   * Cria plano de migração de banco de dados
   */
  private async createMigrationPlan(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      planName: string;
      databaseType: string;
      migrationTool: "prisma" | "typeorm" | "sequelize" | "knex" | "flyway" | "liquibase" | "raw-sql";
      strategy: "big-bang" | "trickle" | "parallel" | "blue-green";
      migrations: Array<{
        version: string;
        name: string;
        description: string;
        type: "create-table" | "alter-table" | "drop-table" | "insert-data" | "update-data" | "create-index" | "drop-index";
        upSql: string;
        downSql: string;
        estimatedDuration: string;
        reversible: boolean;
      }>;
      rollbackPlan: {
        trigger: string;
        steps: string[];
        estimatedTime: string;
        verification: string;
      };
      testing: { strategy: string; environments: string[]; rollbackTested: boolean };
      scheduling: { maintenanceWindow: string; timezone: string; approvalRequired: boolean };
    };

    const content = await this.renderTemplate("migration-plan", {
      projectId: context.projectId,
      planName: input.planName,
      databaseType: input.databaseType,
      migrationTool: input.migrationTool,
      strategy: input.strategy,
      migrations: input.migrations,
      rollbackPlan: input.rollbackPlan,
      testing: input.testing,
      scheduling: input.scheduling,
      timestamp: new Date().toISOString(),
      plan: this.generateMigrationPlan(input),
    });

    return this.createDeliverable(
      "migration-plan",
      `migration-${input.planName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "database-design", tool: input.migrationTool }
    );
  }

  /**
   * Cria contrato de API (request/response schemas)
   */
  private async createApiContract(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      contractName: string;
      provider: string;
      consumer: string;
      version: string;
      endpoints: Array<{
        method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
        path: string;
        description: string;
        requestSchema: string;
        responseSchema: string;
        headers: Record<string, string>;
        queryParams: Array<{ name: string; type: string; required: boolean }>;
      }>;
      authentication: { type: string; header: string; required: boolean };
      versioning: { strategy: string; currentVersion: string; deprecatedVersions: string[] };
      backwardCompatibility: { guaranteed: boolean; breakingChangesPolicy: string };
      sla: { responseTime: string; availability: string; throughput: string };
    };

    const content = await this.renderTemplate("api-contract", {
      projectId: context.projectId,
      contractName: input.contractName,
      provider: input.provider,
      consumer: input.consumer,
      version: input.version,
      endpoints: input.endpoints,
      authentication: input.authentication,
      versioning: input.versioning,
      backwardCompatibility: input.backwardCompatibility,
      sla: input.sla,
      timestamp: new Date().toISOString(),
      contract: this.generateApiContract(input),
    });

    return this.createDeliverable(
      "api-contract",
      `api-contract-${input.contractName.toLowerCase().replace(/\s+/g, "-")}-v${input.version}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "api-development", version: input.version }
    );
  }

  /**
   * Cria especificação de paginação
   */
  private async createPaginationSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      strategy: "offset" | "cursor" | "page-number" | "seek";
      defaultPageSize: number;
      maxPageSize: number;
      queryParams: { page: string; pageSize: string; sort: string; order: string };
      responseFormat: { data: string; meta: string; links: string };
      links: { self: string; first: string; last: string; next: string; prev: string };
      cursorConfig: { field: string; direction: string; encoded: boolean };
      edgeCases: { emptyResult: boolean; invalidPage: boolean; oversizedPage: boolean };
    };

    const content = await this.renderTemplate("pagination-spec", {
      projectId: context.projectId,
      specName: input.specName,
      strategy: input.strategy,
      defaultPageSize: input.defaultPageSize,
      maxPageSize: input.maxPageSize,
      queryParams: input.queryParams,
      responseFormat: input.responseFormat,
      links: input.links,
      cursorConfig: input.cursorConfig,
      edgeCases: input.edgeCases,
      timestamp: new Date().toISOString(),
      pagination: this.generatePaginationSpec(input),
    });

    return this.createDeliverable(
      "pagination-spec",
      `pagination-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "api-development", strategy: input.strategy }
    );
  }

  /**
   * Cria especificação de filtragem e ordenação
   */
  private async createFilteringSortingSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      filtering: {
        enabled: boolean;
        operators: string[];
        logicalOperators: string[];
        nestedFilters: boolean;
        rangeFilters: boolean;
      };
      sorting: {
        enabled: boolean;
        defaultSort: string;
        multiSort: boolean;
        caseInsensitive: boolean;
        nullsPosition: "first" | "last";
      };
      queryParams: { filter: string; sort: string; order: string };
      allowedFields: string[];
      performance: { indexes: string[]; maxFilters: number; timeout: string };
    };

    const content = await this.renderTemplate("filtering-sorting-spec", {
      projectId: context.projectId,
      specName: input.specName,
      filtering: input.filtering,
      sorting: input.sorting,
      queryParams: input.queryParams,
      allowedFields: input.allowedFields,
      performance: input.performance,
      timestamp: new Date().toISOString(),
      spec: this.generateFilteringSortingSpec(input),
    });

    return this.createDeliverable(
      "filtering-sorting-spec",
      `filtering-sorting-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "api-development" }
    );
  }

  /**
   * Cria especificação de versionamento de API
   */
  private async createApiVersioningSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      strategy: "url-path" | "query-parameter" | "header" | "content-negotiation";
      currentVersion: string;
      supportedVersions: string[];
      deprecatedVersions: Array<{ version: string; deprecationDate: string; sunsetDate: string; migrationGuide: string }>;
      versionHeader: string;
      compatibility: { backwardCompatible: boolean; breakingChangePolicy: string };
      documentation: { perVersion: boolean; changelog: boolean };
      migration: { strategy: string; clientNotification: string; supportPeriod: string };
    };

    const content = await this.renderTemplate("api-versioning-spec", {
      projectId: context.projectId,
      specName: input.specName,
      strategy: input.strategy,
      currentVersion: input.currentVersion,
      supportedVersions: input.supportedVersions,
      deprecatedVersions: input.deprecatedVersions,
      versionHeader: input.versionHeader,
      compatibility: input.compatibility,
      documentation: input.documentation,
      migration: input.migration,
      timestamp: new Date().toISOString(),
      versioning: this.generateApiVersioningSpec(input),
    });

    return this.createDeliverable(
      "api-versioning-spec",
      `api-versioning-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "api-development", version: input.currentVersion }
    );
  }

  /**
   * Cria especificação de rate limiting
   */
  private async createRateLimitingSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      strategy: "fixed-window" | "sliding-window" | "token-bucket" | "leaky-bucket";
      scope: "global" | "per-user" | "per-api-key" | "per-ip" | "per-endpoint";
      limits: Array<{
        name: string;
        requests: number;
        windowSeconds: number;
        scope: string;
        blockDuration: string;
      }>;
      headers: { limit: string; remaining: string; reset: string; retryAfter: string };
      response: { statusCode: number; body: Record<string, unknown> };
      whitelist: string[];
      distributed: { enabled: boolean; store: string; syncInterval: string };
    };

    const content = await this.renderTemplate("rate-limiting-spec", {
      projectId: context.projectId,
      specName: input.specName,
      strategy: input.strategy,
      scope: input.scope,
      limits: input.limits,
      headers: input.headers,
      response: input.response,
      whitelist: input.whitelist,
      distributed: input.distributed,
      timestamp: new Date().toISOString(),
      rateLimit: this.generateRateLimitingSpec(input),
    });

    return this.createDeliverable(
      "rate-limiting-spec",
      `rate-limiting-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "api-development", strategy: input.strategy }
    );
  }

  /**
   * Cria especificação de cache
   */
  private async createCachingSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      strategy: "write-through" | "write-behind" | "write-around" | "cache-aside" | "read-through";
      provider: "redis" | "memcached" | "in-memory" | "cdn";
      ttl: { default: string; perKey: Record<string, string> };
      keys: { pattern: string; versioning: boolean; invalidation: string[] };
      eviction: { policy: "lru" | "lfu" | "fifo" | "random"; maxMemory: string; maxItems: number };
      serialization: "json" | "msgpack" | "string";
      monitoring: { hitRate: boolean; missRate: boolean; evictions: boolean; memoryUsage: boolean };
    };

    const content = await this.renderTemplate("caching-spec", {
      projectId: context.projectId,
      specName: input.specName,
      strategy: input.strategy,
      provider: input.provider,
      ttl: input.ttl,
      keys: input.keys,
      eviction: input.eviction,
      serialization: input.serialization,
      monitoring: input.monitoring,
      timestamp: new Date().toISOString(),
      cache: this.generateCachingSpec(input),
    });

    return this.createDeliverable(
      "caching-spec",
      `caching-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "backend-development", provider: input.provider }
    );
  }

  /**
   * Cria especificação de processamento assíncrono
   */
  private async createAsyncProcessingSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      broker: "rabbitmq" | "kafka" | "sqs" | "redis" | "azure-service-bus" | "gcp-pubsub";
      pattern: "publish-subscribe" | "request-reply" | "work-queue" | "event-sourcing";
      exchanges: Array<{ name: string; type: "direct" | "topic" | "fanout" | "headers"; durable: boolean }>;
      queues: Array<{
        name: string;
        durable: boolean;
        exclusive: boolean;
        autoDelete: boolean;
        maxLength: number;
        deadLetterExchange: string;
        deadLetterRoutingKey: string;
      }>;
      consumers: Array<{ name: string; queue: string; concurrency: number; prefetch: number; acknowledgment: "manual" | "auto" }>;
      producers: Array<{ name: string; exchange: string; routingKey: string; mandatory: boolean }>;
      retry: { enabled: boolean; maxRetries: number; backoff: "fixed" | "exponential" | "linear"; initialDelay: string };
      deadLetter: { enabled: boolean; queue: string; maxDeliveryCount: number };
    };

    const content = await this.renderTemplate("async-processing-spec", {
      projectId: context.projectId,
      specName: input.specName,
      broker: input.broker,
      pattern: input.pattern,
      exchanges: input.exchanges,
      queues: input.queues,
      consumers: input.consumers,
      producers: input.producers,
      retry: input.retry,
      deadLetter: input.deadLetter,
      timestamp: new Date().toISOString(),
      async: this.generateAsyncProcessingSpec(input),
    });

    return this.createDeliverable(
      "async-processing-spec",
      `async-processing-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "backend-development", broker: input.broker }
    );
  }

  /**
   * Cria especificação de integração com serviços externos
   */
  private async createIntegrationSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      service: string;
      baseUrl: string;
      protocol: "rest" | "graphql" | "soap" | "grpc" | "webhook";
      authentication: { type: "none" | "api-key" | "bearer" | "basic" | "oauth2"; header: string; secretRef: string };
      endpoints: Array<{
        name: string;
        method: string;
        path: string;
        requestSchema: string;
        responseSchema: string;
        timeout: string;
        retries: number;
      }>;
      circuitBreaker: { enabled: boolean; failureThreshold: number; resetTimeout: string; halfOpenRequests: number };
      fallback: { enabled: boolean; strategy: string; staticResponse: string };
      monitoring: { latency: boolean; errorRate: boolean; throughput: boolean; alerts: string[] };
    };

    const content = await this.renderTemplate("integration-spec", {
      projectId: context.projectId,
      specName: input.specName,
      service: input.service,
      baseUrl: input.baseUrl,
      protocol: input.protocol,
      authentication: input.authentication,
      endpoints: input.endpoints,
      circuitBreaker: input.circuitBreaker,
      fallback: input.fallback,
      monitoring: input.monitoring,
      timestamp: new Date().toISOString(),
      integration: this.generateIntegrationSpec(input),
    });

    return this.createDeliverable(
      "integration-spec",
      `integration-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "backend-development", service: input.service }
    );
  }

  /**
   * Cria especificação de geração de código
   */
  private async createCodeGenerationSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      language: "typescript" | "javascript" | "python" | "java" | "go" | "csharp";
      framework: string;
      generator: "openapi-generator" | "swagger-codegen" | "prisma" | "typeorm-cli" | "custom";
      inputSpec: string;
      outputDir: string;
      templates: string[];
      models: { generate: boolean; naming: string; visibility: "public" | "private" };
      apis: { generate: boolean; clientOnly: boolean; serverStub: boolean };
      docs: { generate: boolean; format: string };
      hooks: { preGenerate: string[]; postGenerate: string[] };
    };

    const content = await this.renderTemplate("code-generation-spec", {
      projectId: context.projectId,
      specName: input.specName,
      language: input.language,
      framework: input.framework,
      generator: input.generator,
      inputSpec: input.inputSpec,
      outputDir: input.outputDir,
      templates: input.templates,
      models: input.models,
      apis: input.apis,
      docs: input.docs,
      hooks: input.hooks,
      timestamp: new Date().toISOString(),
      generation: this.generateCodeGenerationSpec(input),
    });

    return this.createDeliverable(
      "code-generation-spec",
      `codegen-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "backend-development", language: input.language }
    );
  }

  // ========== Ações Contextuais ==========

  /**
   * Revisa contrato de API (contexto: review + api-contract)
   */
  private async reviewApiContract(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      contractId: string;
      contractName: string;
      version: string;
      reviewer: string;
      changes: Array<{ type: "addition" | "modification" | "removal"; endpoint: string; description: string; impact: "low" | "medium" | "high" }>;
      compatibility: { backwardCompatible: boolean; breakingChanges: string[]; migrationRequired: boolean };
      compliance: { namingConventions: boolean; statusCodes: boolean; errorFormat: boolean; versioning: boolean };
      recommendations: string[];
    };

    const content = await this.renderTemplate("api-contract-review", {
      projectId: context.projectId,
      contractId: input.contractId,
      contractName: input.contractName,
      version: input.version,
      reviewer: input.reviewer,
      changes: input.changes,
      compatibility: input.compatibility,
      compliance: input.compliance,
      recommendations: input.recommendations,
      timestamp: new Date().toISOString(),
      review: this.generateApiContractReview(input),
    });

    return this.createDeliverable(
      "api-contract-review",
      `api-contract-review-${input.contractId}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "api-development", version: input.version }
    );
  }

  /**
   * Revisa schema de banco de dados (contexto: review + database-schema)
   */
  private async reviewDatabaseSchema(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      schemaId: string;
      schemaName: string;
      databaseType: string;
      reviewer: string;
      normalization: { level: "1nf" | "2nf" | "3nf" | "bcnf"; violations: string[] };
      indexes: { missing: string[]; redundant: string[]; recommendations: string[] };
      constraints: { missing: string[]; invalid: string[]; recommendations: string[] };
      dataIntegrity: { orphanRecords: boolean; circularReferences: boolean; validationRules: string[] };
      performance: { slowQueries: string[]; indexRecommendations: string[]; nPlusOneRisks: string[] };
      recommendations: string[];
    };

    const content = await this.renderTemplate("database-schema-review", {
      projectId: context.projectId,
      schemaId: input.schemaId,
      schemaName: input.schemaName,
      databaseType: input.databaseType,
      reviewer: input.reviewer,
      normalization: input.normalization,
      indexes: input.indexes,
      constraints: input.constraints,
      dataIntegrity: input.dataIntegrity,
      performance: input.performance,
      recommendations: input.recommendations,
      timestamp: new Date().toISOString(),
      review: this.generateDatabaseSchemaReview(input),
    });

    return this.createDeliverable(
      "database-schema-review",
      `db-schema-review-${input.schemaId}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "database-design", databaseType: input.databaseType }
    );
  }

  /**
   * Audita implementação backend (contexto: audit + backend-development)
   */
  private async auditBackendImplementation(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      scope: string[];
      auditId: string;
      auditor: string;
      findings: Array<{
        id: string;
        title: string;
        severity: "critical" | "high" | "medium" | "low" | "informational";
        category: "code-quality" | "performance" | "security" | "maintainability" | "reliability";
        description: string;
        file: string;
        line: number;
        recommendation: string;
        reference: string;
        status: "open" | "mitigated" | "accepted" | "false-positive";
      }>;
      summary: {
        totalFindings: number;
        bySeverity: Record<string, number>;
        byCategory: Record<string, number>;
        codeQualityScore: number;
      };
    };

    const content = await this.renderTemplate("backend-implementation-audit", {
      projectId: context.projectId,
      scope: input.scope,
      auditId: input.auditId,
      auditor: input.auditor,
      findings: input.findings,
      summary: input.summary,
      timestamp: new Date().toISOString(),
      audit: this.generateBackendImplementationAudit(input),
    });

    return this.createDeliverable(
      "backend-implementation-audit",
      `backend-audit-${input.auditId}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "backend-development", auditor: input.auditor }
    );
  }

  /**
   * Valida performance de queries SQL (contexto: validate + database-design)
   */
  private async validateSqlPerformance(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      queryId: string;
      databaseType: string;
      validator: string;
      query: string;
      executionPlan: { steps: string[]; cost: number; rowsExamined: number; rowsReturned: number; indexesUsed: string[] };
      performance: { executionTimeMs: number; cpuUsage: number; ioOperations: number; memoryUsage: number };
      issues: Array<{ type: "missing-index" | "full-table-scan" | "n-plus-one" | "cartesian-product" | "unnecessary-sort"; description: string; impact: "low" | "medium" | "high" }>;
      indexRecommendations: Array<{ table: string; columns: string[]; type: "btree" | "hash" | "gin" | "gist"; reason: string }>;
      queryRewrite: { suggestedQuery: string; estimatedImprovement: string };
    };

    const content = await this.renderTemplate("database-schema-review", {
      projectId: context.projectId,
      queryId: input.queryId,
      databaseType: input.databaseType,
      validator: input.validator,
      query: input.query,
      executionPlan: input.executionPlan,
      performance: input.performance,
      issues: input.issues,
      indexRecommendations: input.indexRecommendations,
      queryRewrite: input.queryRewrite,
      timestamp: new Date().toISOString(),
    });

    return this.createDeliverable(
      "database-schema-review",
      `sql-validation-${input.queryId}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "database-design", databaseType: input.databaseType }
    );
  }

  /**
   * Valida tratamento de erros (validate + backend-development)
   */
  private async validateErrorHandling(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      validator: string;
      coverage: { globalHandler: boolean; validationErrors: boolean; asyncErrors: boolean; unhandledRejections: boolean };
      findings: Array<{ area: string; issue: string; severity: string; recommendation: string }>;
    };

    const content = await this.renderTemplate("error-handling-spec", {
      projectId: context.projectId,
      specName: input.specName,
      globalHandler: input.coverage.globalHandler,
      errorLevels: [],
      knownErrors: input.findings.map(f => ({ code: f.area, message: f.issue, category: f.severity, httpStatus: 500, resolution: f.recommendation })),
      validationErrors: { enabled: input.coverage.validationErrors, format: "json", includeField: true },
      logging: { enable: true, includeStack: true, maskSensitive: true, destinations: [] },
      monitoring: { alerts: true, metrics: [], dashboards: [] },
      timestamp: new Date().toISOString(),
      errors: this.generateErrorHandlingSpec({ specName: input.specName, globalHandler: input.coverage.globalHandler, errorFormat: { code: "", message: "", details: null, timestamp: "", traceId: "" }, errorLevels: [], knownErrors: [], validationErrors: { enabled: false, format: "json", includeField: false }, logging: { enable: false, includeStack: false, maskSensitive: false, destinations: [] }, monitoring: { alerts: false, metrics: [], dashboards: [] } }),
    });

    return this.createDeliverable(
      "error-handling-spec",
      `error-validation-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "backend-development" }
    );
  }

  /**
   * Valida logging e monitoramento (validate + api-development)
   */
  private async validateLoggingMonitoring(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      validator: string;
      coverage: { logging: boolean; metrics: boolean; tracing: boolean; alerting: boolean; healthChecks: boolean };
      findings: Array<{ area: string; issue: string; severity: string; recommendation: string }>;
    };

    const content = await this.renderTemplate("logging-monitoring-spec", {
      projectId: context.projectId,
      specName: input.specName,
      logging: { level: "info", format: "json", destinations: [], correlationId: false, requestId: false, userId: false, maskSensitiveFields: [] },
      metrics: { enabled: input.coverage.metrics, provider: "prometheus", counters: [], histograms: [], gauges: [] },
      tracing: { enabled: input.coverage.tracing, provider: "tempo", samplingRate: 0, propagation: [] },
      alerting: { enabled: input.coverage.alerting, channels: [], severityLevels: [] },
      healthChecks: { enabled: input.coverage.healthChecks, endpoints: [], interval: "1m" },
      timestamp: new Date().toISOString(),
      spec: this.generateLoggingMonitoringSpec({ specName: input.specName, logging: { level: "info", format: "json", destinations: [], correlationId: false, requestId: false, userId: false, maskSensitiveFields: [] }, metrics: { enabled: false, provider: "prometheus", counters: [], histograms: [], gauges: [] }, tracing: { enabled: false, provider: "tempo", samplingRate: 0, propagation: [] }, alerting: { enabled: false, channels: [], severityLevels: [] }, healthChecks: { enabled: false, endpoints: [], interval: "1m" } }),
    });

    return this.createDeliverable(
      "logging-monitoring-spec",
      `logging-validation-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "api-development" }
    );
  }

  /**
   * Analisa performance do backend
   */
  private async analyzeBackendPerformance(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      serviceName: string;
      analysisType: "cpu" | "memory" | "io" | "latency" | "throughput";
      metrics: Array<{ name: string; value: number; unit: string; threshold: number; status: "ok" | "warning" | "critical" }>;
      bottlenecks: Array<{ component: string; description: string; impact: string; recommendation: string }>;
      recommendations: string[];
    };

    const content = await this.renderTemplate("service-layer-spec", {
      projectId: context.projectId,
      serviceName: input.serviceName,
      module: input.analysisType,
      description: `Performance analysis: ${input.analysisType}`,
      dependencies: [],
      methods: [],
      businessRules: [],
      dtoIn: "",
      dtoOut: "",
      events: [],
      caching: { enabled: false, ttlSeconds: 0, strategy: "none" },
      timestamp: new Date().toISOString(),
      service: this.generateServiceLayerSpec({ serviceName: input.serviceName, module: input.analysisType, description: `Performance analysis: ${input.analysisType}`, dependencies: [], methods: [], businessRules: [], dtoIn: "", dtoOut: "", events: [], caching: { enabled: false, ttlSeconds: 0, strategy: "none" } }),
    });

    return this.createDeliverable(
      "service-layer-spec",
      `performance-analysis-${input.serviceName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "backend-development", analysisType: input.analysisType }
    );
  }

  /**
   * Analisa design de API
   */
  private async analyzeApiDesign(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      apiName: string;
      analysisType: "restfulness" | "naming" | "versioning" | "authentication" | "documentation";
      findings: Array<{ area: string; issue: string; severity: string; recommendation: string }>;
      score: number;
    };

    const content = await this.renderTemplate("api-specification", {
      projectId: context.projectId,
      apiName: input.apiName,
      basePath: "",
      protocol: "rest",
      version: "1.0.0",
      authentication: "none",
      resources: [],
      errorHandling: { globalHandler: false, standardErrorFormat: false, validationErrors: false },
      rateLimiting: { enabled: false, requestsPerMinute: 0 },
      documentation: { swagger: false, postman: false, redoc: false },
      timestamp: new Date().toISOString(),
      spec: this.generateApiSpecification({ apiName: input.apiName, basePath: "", protocol: "rest", version: "1.0.0", authentication: "none", resources: [], errorHandling: { globalHandler: false, standardErrorFormat: false, validationErrors: false }, rateLimiting: { enabled: false, requestsPerMinute: 0 }, documentation: { swagger: false, postman: false, redoc: false } }),
    });

    return this.createDeliverable(
      "api-specification",
      `api-analysis-${input.apiName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "api-development", analysisType: input.analysisType }
    );
  }

  /**
   * Analisa design de banco de dados
   */
  private async analyzeDatabaseDesign(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      schemaName: string;
      analysisType: "normalization" | "indexing" | "relationships" | "data-types";
      findings: Array<{ area: string; issue: string; severity: string; recommendation: string }>;
      score: number;
    };

    const content = await this.renderTemplate("database-schema", {
      projectId: context.projectId,
      schemaName: input.schemaName,
      databaseType: "postgresql",
      orm: "prisma",
      tables: [],
      enums: [],
      relationships: [],
      seeding: { enabled: false, seedFiles: [] },
      migrations: { strategy: "big-bang", tool: "prisma", baselineVersion: "1.0.0" },
      timestamp: new Date().toISOString(),
      schema: this.generateDatabaseSchema({ schemaName: input.schemaName, databaseType: "postgresql", orm: "prisma", tables: [], enums: [], relationships: [], seeding: { enabled: false, seedFiles: [] }, migrations: { strategy: "big-bang", tool: "prisma", baselineVersion: "1.0.0" } }),
    });

    return this.createDeliverable(
      "database-schema",
      `db-analysis-${input.schemaName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "database-design", analysisType: input.analysisType }
    );
  }

  /**
   * Lê código para contexto de implementação (contexto: read-code)
   */
  private async readCodeForImplementation(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      files: string[];
      purpose: "implementation-context";
      summary: string;
      keyClasses: string[];
      patterns: string[];
      dependencies: string[];
    };

    const content = await this.renderTemplate("service-layer-spec", {
      projectId: context.projectId,
      serviceName: "code-read",
      module: input.purpose,
      description: input.summary,
      dependencies: input.dependencies,
      methods: [],
      businessRules: [],
      dtoIn: "",
      dtoOut: "",
      events: [],
      caching: { enabled: false, ttlSeconds: 0, strategy: "none" },
      timestamp: new Date().toISOString(),
      service: this.generateServiceLayerSpec({ serviceName: "code-read", module: input.purpose, description: input.summary, dependencies: input.dependencies, methods: [], businessRules: [], dtoIn: "", dtoOut: "", events: [], caching: { enabled: false, ttlSeconds: 0, strategy: "none" } }),
    });

    return this.createDeliverable(
      "service-layer-spec",
      `code-read-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "backend-development", purpose: "implementation-context" }
    );
  }

  /**
   * Colaboração cross-funcional
   */
  private async collaborate(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      topic: "api-design" | "database-schema" | "service-layer" | "authentication" | "error-handling" | "caching" | "async-processing" | "integration";
      targetAgent: AgentId;
      context: string;
      questions: string[];
      proposedSolution?: string;
    };

    const content = await this.renderTemplate("collaboration-record", {
      projectId: context.projectId,
      topic: input.topic,
      targetAgent: input.targetAgent,
      context: input.context,
      questions: input.questions,
      proposedSolution: input.proposedSolution || "N/A",
      timestamp: new Date().toISOString(),
      collaboration: this.generateCollaborationRecord(input),
    });

    return this.createDeliverable(
      "collaboration-record",
      `collab-${input.topic}-${context.projectId}`,
      "markdown",
      content,
      { phase: "delivery", topic: input.topic, targetAgent: input.targetAgent }
    );
  }

  // ========== Métodos de Geração de Conteúdo ==========

  private generateApiSpecification(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `${i.apiName} API (${i.protocol}) with ${i.resources.length} resources`,
      resourceCount: i.resources.length,
      authentication: i.authentication,
      versioned: true,
    };
  }

  private generateDatabaseSchema(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `${i.schemaName} schema on ${i.databaseType}`,
      tableCount: i.tables.length,
      relationshipCount: i.relationships.length,
      normalized: true,
    };
  }

  private generateServiceLayerSpec(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `Service ${i.serviceName} business layer`,
      methodCount: i.methods.length,
      businessRuleCount: i.businessRules.length,
      transactional: true,
    };
  }

  private generateRepositoryLayerSpec(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `Repository ${i.repositoryName} for entity ${i.entity}`,
      methodCount: i.methods.length,
      softDelete: true,
      paginated: true,
    };
  }

  private generateControllerLayerSpec(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `Controller ${i.controllerName}`,
      endpointCount: i.methods.length,
      authenticated: true,
      validated: true,
    };
  }

  private generateDtoSpec(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `DTO ${i.dtoName} (${i.purpose})`,
      fieldCount: i.fields.length,
      serializable: true,
    };
  }

  private generateMiddlewareSpec(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `Middleware ${i.middlewareName} (${i.type}, scope: ${i.scope})`,
      order: 1,
      forwardsErrors: true,
    };
  }

  private generateAuthenticationAuthorizationPlan(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `Auth plan ${i.planName}`,
      strategy: i.authentication.strategy,
      model: i.authorization.model,
      roleCount: i.authorization.roles.length,
      mfaEnabled: true,
    };
  }

  private generateErrorHandlingSpec(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `Error handling ${i.specName}`,
      globalHandler: true,
      errorLevelCount: i.errorLevels.length,
      knownErrorCount: i.knownErrors.length,
      loggingEnabled: true,
    };
  }

  private generateLoggingMonitoringSpec(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `Logging & monitoring ${i.specName}`,
      logLevel: i.logging.level,
      metricsEnabled: i.metrics.enabled,
      tracingEnabled: i.tracing.enabled,
      alertingEnabled: i.alerting.enabled,
      healthChecksEnabled: i.healthChecks.enabled,
    };
  }

  private generateMigrationPlan(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `Migration plan ${i.planName}`,
      strategy: i.strategy,
      migrationCount: i.migrations.length,
      rollbackTested: true,
    };
  }

  private generateApiContract(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `API contract ${i.contractName} v${i.version}`,
      endpointCount: i.endpoints.length,
      versioned: true,
      backwardCompatible: true,
    };
  }

  private generatePaginationSpec(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `Pagination ${i.specName}`,
      strategy: i.strategy,
      defaultPageSize: i.defaultPageSize,
      maxPageSize: i.maxPageSize,
      cursorBased: i.strategy === "cursor",
    };
  }

  private generateFilteringSortingSpec(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `Filtering & sorting ${i.specName}`,
      filteringEnabled: i.filtering.enabled,
      sortingEnabled: i.sorting.enabled,
      multiSort: true,
    };
  }

  private generateApiVersioningSpec(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `API versioning ${i.specName}`,
      currentVersion: i.currentVersion,
      supportedVersions: i.supportedVersions.length,
      deprecatedVersions: 0,
    };
  }

  private generateRateLimitingSpec(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `Rate limiting ${i.specName}`,
      strategy: i.strategy,
      limitCount: i.limits.length,
      distributed: true,
    };
  }

  private generateCachingSpec(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `Caching ${i.specName}`,
      strategy: i.strategy,
      provider: i.provider,
      defaultTtl: i.ttl.default,
      evictionPolicy: "lru",
    };
  }

  private generateAsyncProcessingSpec(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `Async processing ${i.specName}`,
      broker: i.broker,
      pattern: i.pattern,
      queueCount: i.queues.length,
      consumerCount: i.consumers.length,
      retryEnabled: true,
    };
  }

  private generateIntegrationSpec(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `Integration ${i.specName} with ${i.service}`,
      protocol: i.protocol,
      endpointCount: i.endpoints.length,
      circuitBreaker: true,
      fallback: true,
    };
  }

  private generateCodeGenerationSpec(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `Code generation ${i.specName}`,
      language: i.language,
      framework: i.framework,
      generator: i.generator,
      modelsGenerated: true,
      apisGenerated: true,
    };
  }

  private generateApiContractReview(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `API contract review ${i.contractId}`,
      changeCount: i.changes.length,
      backwardCompatible: i.compatibility.backwardCompatible,
      migrationRequired: false,
    };
  }

  private generateDatabaseSchemaReview(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `Database schema review ${i.schemaId}`,
      normalizationLevel: i.normalization.level,
      missingIndexes: i.indexes.missing.length,
      redundantIndexes: i.indexes.redundant.length,
      missingConstraints: i.constraints.missing.length,
    };
  }

  private generateBackendImplementationAudit(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      summary: `Backend implementation audit ${i.auditId}`,
      totalFindings: i.summary.totalFindings,
      codeQualityScore: i.summary.codeQualityScore,
      openFindings: i.findings.filter((f: unknown) => (f as { status: string }).status === "open").length,
    };
  }

  private generateCollaborationRecord(input: Record<string, unknown>): Record<string, unknown> {
    const i = input as any;
    return {
      topic: i.topic,
      targetAgent: i.targetAgent,
      questionsAsked: i.questions.length,
      outcome: "pending",
    };
  }

  // ========== Utilitários ==========

  private async renderTemplate(templateName: string, data: Record<string, unknown>): Promise<string> {
    const templatePath = path.join(this.templatesDir, `${templateName}.md`);

    try {
      let template = this.templateCache.get(templateName);
      if (!template) {
        const templateContent = await fs.readFile(templatePath, "utf-8");
        template = Handlebars.compile(templateContent);
        this.templateCache.set(templateName, template);
      }
      return template(data);
    } catch {
      return this.generateDefaultContent(templateName, data);
    }
  }

  private generateDefaultContent(templateName: string, data: Record<string, unknown>): string {
    return `# ${templateName}\n\nProjeto: ${data["projectId"]}\nTimestamp: ${data["timestamp"]}\n\n---\n\nConteúdo gerado automaticamente pelo Backend Developer Agent.\nTemplate: ${templateName}\n\n\`\`\`json\n${JSON.stringify(data, null, 2)}\n\`\`\``;
  }

  private createDeliverable(
    type: string,
    name: string,
    format: "markdown" | "json" | "yaml" | "code",
    content: string | object,
    metadata: Record<string, unknown>
  ): Deliverable {
    const deliverable: Deliverable = {
      id: crypto.randomUUID(),
      agentId: this.id,
      type,
      name,
      version: "1.0.0",
      content: typeof content === "string" ? content : JSON.stringify(content, null, 2),
      format,
      status: "draft",
      approvals: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: [type, metadata["phase"] as string, metadata["domain"] as string].filter(Boolean),
    };

    this.addDeliverable(deliverable);
    return deliverable;
  }
}

/**
 * Factory function para criar instância do Backend Developer
 */
export function createBackendDeveloperAgent(): BackendDeveloperAgent {
  return new BackendDeveloperAgent();
}

export { BACKEND_GUARD };

export default BackendDeveloperAgent;
