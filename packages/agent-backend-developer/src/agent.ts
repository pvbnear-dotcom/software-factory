/**
 * Agente Backend Developer - Especialista em desenvolvimento backend, APIs e banco de dados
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
 */
const BACKEND_DEVELOPER_GUARD: CompetenceGuard = {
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
      "Especialista em desenvolvimento backend, APIs REST/GraphQL, banco de dados relacional e NoSQL, lógica de negócio e camadas de serviço"
    );
    this.templatesDir = path.join(__dirname, "templates");
    this.outputDir = path.join(process.cwd(), "docs", "backend");
  }

  /**
   * Constrói guarda de competência
   */
  protected buildCompetenceGuard(): CompetenceGuard {
    return BACKEND_DEVELOPER_GUARD;
  }

  /**
   * Implementação principal de execução de tarefas
   */
  protected async executeTaskImpl(
    request: TaskRequest,
    context: ExecutionContext,
    guardResult: GuardResult
  ): Promise<TaskResponse> {
    const deliverables: Deliverable[] = [];

    switch (request.action) {
      case "architect":
        if ((request.domain as any) === "api-development") {
          deliverables.push(await this.createApiSpecification(request, context));
        } else if ((request.domain as any) === "database-design") {
          deliverables.push(await this.createDatabaseSchema(request, context));
        } else if ((request.domain as any) === "backend-development") {
          deliverables.push(await this.createServiceLayerSpec(request, context));
        }
        break;

      case "specify":
        if ((request.domain as any) === "api-development") {
          deliverables.push(await this.createApiContract(request, context));
        } else if ((request.domain as any) === "api-development" || (request.domain as any) === "backend-development") {
          deliverables.push(await this.createDtoSpec(request, context));
        } else if ((request.domain as any) === "backend-development") {
          deliverables.push(await this.createMiddlewareSpec(request, context));
        }
        break;

      case "design":
        if ((request.domain as any) === "backend-development") {
          deliverables.push(await this.createRepositoryLayerSpec(request, context));
        } else if ((request.domain as any) === "backend-development") {
          deliverables.push(await this.createControllerLayerSpec(request, context));
        } else if ((request.domain as any) === "backend-development") {
          deliverables.push(await this.createAuthenticationAuthorizationPlan(request, context));
        } else if ((request.domain as any) === "backend-development") {
          deliverables.push(await this.createErrorHandlingSpec(request, context));
        } else if ((request.domain as any) === "backend-development") {
          deliverables.push(await this.createLoggingMonitoringSpec(request, context));
        } else if ((request.domain as any) === "backend-development") {
          deliverables.push(await this.createCachingSpec(request, context));
        } else if ((request.domain as any) === "api-development") {
          deliverables.push(await this.createRateLimitingSpec(request, context));
        } else if ((request.domain as any) === "api-development") {
          deliverables.push(await this.createApiVersioningSpec(request, context));
        }
        break;

      case "analyze":
        if ((request.domain as any) === "backend-development") {
          deliverables.push(await this.createAsyncProcessingSpec(request, context));
        } else if ((request.domain as any) === "backend-development") {
          deliverables.push(await this.createIntegrationSpec(request, context));
        } else if ((request.domain as any) === "database-design") {
          deliverables.push(await this.createCodeGenerationSpec(request, context));
        }
        break;

      case "review":
        if ((request.domain as any) === "api-development") {
          deliverables.push(await this.reviewApiContract(request, context));
        } else if ((request.domain as any) === "database-design") {
          deliverables.push(await this.reviewDatabaseSchema(request, context));
        }
        break;

      case "audit":
        if (request.domain === "backend-development") {
          deliverables.push(await this.auditBackendImplementation(request, context));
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
   * Cria especificação de API (OpenAPI/REST)
   */
  private async createApiSpecification(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      apiTitle: string;
      apiVersion: string;
      baseUrl: string;
      description: string;
      protocol: "rest" | "graphql" | "grpc" | "websocket";
      authentication: "none" | "api-key" | "bearer-jwt" | "oauth2" | "basic";
      servers: Array<{
        url: string;
        description: string;
        variables?: Record<string, string>;
      }>;
      tags: Array<{
        name: string;
        description: string;
      }>;
      endpoints: Array<{
        path: string;
        method: "get" | "post" | "put" | "patch" | "delete" | "options" | "head";
        summary: string;
        description: string;
        operationId: string;
        tags: string[];
        parameters: Array<{
          name: string;
          in: "query" | "path" | "header" | "cookie";
          required: boolean;
          schema: { type: string; format?: string; example?: unknown };
          description: string;
        }>;
        requestBody?: {
          contentType: string;
          schema: { type: string; ref?: string; example?: unknown };
          required: boolean;
        };
        responses: Array<{
          statusCode: number;
          description: string;
          contentType: string;
          schema: { type: string; ref?: string; example?: unknown };
          headers?: Record<string, { type: string; description: string }>;
        }>;
        security: Array<Record<string, string[]>>;
        deprecated: boolean;
      }>;
      components: {
        schemas: Array<{
          name: string;
          type: "object" | "array" | "string" | "number" | "boolean" | "integer";
          properties?: Record<string, { type: string; format?: string; description?: string; example?: unknown }>;
          required?: string[];
          example?: unknown;
        }>;
        securitySchemes: Array<{
          name: string;
          type: "apiKey" | "http" | "oauth2" | "openIdConnect";
          scheme?: string;
          bearerFormat?: string;
          in?: "query" | "header";
          flows?: Record<string, unknown>;
        }>;
      };
      errorResponses: Array<{
        statusCode: number;
        code: string;
        message: string;
        fields?: Array<{ field: string; message: string }>;
      }>;
    };

    const content = await this.renderTemplate("api-specification", {
      projectId: context.projectId,
      specName: input.specName,
      apiTitle: input.apiTitle,
      apiVersion: input.apiVersion,
      baseUrl: input.baseUrl,
      description: input.description,
      protocol: input.protocol,
      authentication: input.authentication,
      servers: input.servers,
      tags: input.tags,
      endpoints: input.endpoints,
      components: input.components,
      errorResponses: input.errorResponses,
      timestamp: new Date().toISOString(),
      specification: this.generateApiSpecification(input),
    });

    return this.createDeliverable(
      "api-specification",
      `api-spec-${input.specName.toLowerCase().replace(/\s+/g, "-")}-v${input.apiVersion}-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", domain: "api-development", version: input.apiVersion }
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
      dialect: "postgresql" | "mysql" | "mariadb" | "sqlite" | "sqlserver" | "oracle" | "mongodb" | "dynamodb";
      orm: "prisma" | "typeorm" | "sequelize" | "mongoose" | "knex" | "raw-sql";
      tables: Array<{
        name: string;
        description: string;
        columns: Array<{
          name: string;
          type: string;
          nullable: boolean;
          unique: boolean;
          defaultValue?: unknown;
          comment?: string;
          autoIncrement: boolean;
          primaryKey: boolean;
          foreignKey?: { table: string; column: string; onDelete: "cascade" | "set-null" | "restrict" | "no-action"; onUpdate: "cascade" | "set-null" | "restrict" | "no-action" };
        }>;
        indexes: Array<{
          name: string;
          type: "btree" | "hash" | "gin" | "gist" | "brin" | "unique" | "fulltext";
          columns: string[];
          unique: boolean;
          concurrent: boolean;
        }>;
        constraints: Array<{
          name: string;
          type: "check" | "unique" | "primary-key" | "foreign-key";
          definition: string;
        }>;
      }>;
      views: Array<{
        name: string;
        definition: string;
        materialized: boolean;
      }>;
      functions: Array<{
        name: string;
        language: "sql" | "plpgsql" | "tsql";
        returns: string;
        definition: string;
        volatility: "immutable" | "stable" | "volatile";
      }>;
      triggers: Array<{
        name: string;
        table: string;
        timing: "before" | "after";
        events: Array<"insert" | "update" | "delete">;
        function: string;
      }>;
      seeds: Array<{
        table: string;
        records: Array<Record<string, unknown>>;
      }>;
      migrations: Array<{
        version: string;
        description: string;
        up: string;
        down: string;
      }>;
    };

    const content = await this.renderTemplate("database-schema", {
      projectId: context.projectId,
      schemaName: input.schemaName,
      dialect: input.dialect,
      orm: input.orm,
      tables: input.tables,
      views: input.views,
      functions: input.functions,
      triggers: input.triggers,
      seeds: input.seeds,
      migrations: input.migrations,
      timestamp: new Date().toISOString(),
      schema: this.generateDatabaseSchema(input),
    });

    return this.createDeliverable(
      "database-schema",
      `database-schema-${input.schemaName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", domain: "database-design" }
    );
  }

  /**
   * Cria especificação da camada de serviço
   */
  private async createServiceLayerSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      serviceName: string;
      module: string;
      description: string;
      dependencies: Array<{
        name: string;
        type: "repository" | "service" | "external-api" | "message-queue" | "cache" | "file-system";
        interface: string;
      }>;
      methods: Array<{
        name: string;
        description: string;
        signature: string;
        returnType: string;
        async: boolean;
        transactions: "required" | "requires-new" | "not-supported" | "mandatory" | "never";
        isolationLevel: "read-uncommitted" | "read-committed" | "repeatable-read" | "serializable";
        preConditions: string[];
        postConditions: string[];
        exceptions: Array<{ code: string; message: string; httpStatus: number }>;
        businessRules: string[];
      }>;
      dtoMappings: Array<{
        from: string;
        to: string;
        mappingLogic: string;
      }>;
      events: Array<{
        name: string;
        topic: string;
        payload: Record<string, unknown>;
        publishOn: "before-commit" | "after-commit" | "never";
      }>;
      caching: {
        enabled: boolean;
        strategy: "write-through" | "write-behind" | "write-around" | "cache-aside";
        ttl: number;
        keyPattern: string;
      };
    };

    const content = await this.renderTemplate("service-layer-spec", {
      projectId: context.projectId,
      specName: input.specName,
      serviceName: input.serviceName,
      module: input.module,
      description: input.description,
      dependencies: input.dependencies,
      methods: input.methods,
      dtoMappings: input.dtoMappings,
      events: input.events,
      caching: input.caching,
      timestamp: new Date().toISOString(),
      spec: this.generateServiceLayerSpec(input),
    });

    return this.createDeliverable(
      "service-layer-spec",
      `service-layer-${input.serviceName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", domain: "backend-development" }
    );
  }

  /**
   * Cria especificação da camada de repositório
   */
  private async createRepositoryLayerSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      repositoryName: string;
      entity: string;
      tableName: string;
      dialect: "postgresql" | "mysql" | "sqlite" | "sqlserver" | "oracle" | "mongodb";
      orm: "prisma" | "typeorm" | "sequelize" | "mongoose" | "knex" | "raw-sql";
      methods: Array<{
        name: string;
        description: string;
        signature: string;
        returnType: string;
        async: boolean;
        operation: "find" | "find-by-id" | "find-all" | "create" | "update" | "delete" | "upsert" | "count" | "exists" | "custom";
        query?: string;
        parameters: Array<{ name: string; type: string; required: boolean }>;
        pagination: boolean;
        sorting: boolean;
        filtering: boolean;
        includes: string[];
        exclusions: string[];
      }>;
      transactions: {
        enabled: boolean;
        propagation: "required" | "requires-new" | "nested" | "never";
        isolationLevel: "read-uncommitted" | "read-committed" | "repeatable-read" | "serializable";
      };
      softDelete: {
        enabled: boolean;
        column: string;
        filterByDefault: boolean;
      };
      auditing: {
        enabled: boolean;
        createdAtColumn: string;
        updatedAtColumn: string;
        createdByColumn: string;
        updatedByColumn: string;
      };
      indexes: Array<{ name: string; columns: string[]; unique: boolean }>;
    };

    const content = await this.renderTemplate("repository-layer-spec", {
      projectId: context.projectId,
      specName: input.specName,
      repositoryName: input.repositoryName,
      entity: input.entity,
      tableName: input.tableName,
      dialect: input.dialect,
      orm: input.orm,
      methods: input.methods,
      transactions: input.transactions,
      softDelete: input.softDelete,
      auditing: input.auditing,
      indexes: input.indexes,
      timestamp: new Date().toISOString(),
      spec: this.generateRepositoryLayerSpec(input),
    });

    return this.createDeliverable(
      "repository-layer-spec",
      `repository-layer-${input.repositoryName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", domain: "backend-development" }
    );
  }

  /**
   * Cria especificação da camada de controlador
   */
  private async createControllerLayerSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      controllerName: string;
      routePrefix: string;
      description: string;
      authentication: {
        required: boolean;
        roles: string[];
        scopes: string[];
      };
      endpoints: Array<{
        path: string;
        method: "get" | "post" | "put" | "patch" | "delete";
        summary: string;
        operationId: string;
        serviceMethod: string;
        requestDto: string;
        responseDto: string;
        queryParams: Array<{ name: string; type: string; required: boolean; description: string }>;
        pathParams: Array<{ name: string; type: string; required: boolean; description: string }>;
        bodyParams?: Array<{ name: string; type: string; required: boolean; description: string }>;
        headers: Array<{ name: string; required: boolean; description: string }>;
        responses: Array<{
          statusCode: number;
          description: string;
          dto: string;
        }>;
        middleware: string[];
        deprecated: boolean;
      }>;
      exceptionHandling: {
        global: boolean;
        customExceptions: Array<{ name: string; httpStatus: number; message: string }>;
      };
      validation: {
        enabled: boolean;
        library: "joi" | "zod" | "class-validator" | "yup" | "express-validator";
        rules: Array<{ field: string; rules: string[]; message: string }>;
      };
    };

    const content = await this.renderTemplate("controller-layer-spec", {
      projectId: context.projectId,
      specName: input.specName,
      controllerName: input.controllerName,
      routePrefix: input.routePrefix,
      description: input.description,
      authentication: input.authentication,
      endpoints: input.endpoints,
      exceptionHandling: input.exceptionHandling,
      validation: input.validation,
      timestamp: new Date().toISOString(),
      spec: this.generateControllerLayerSpec(input),
    });

    return this.createDeliverable(
      "controller-layer-spec",
      `controller-layer-${input.controllerName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", domain: "backend-development" }
    );
  }

  /**
   * Cria especificação de DTOs
   */
  private async createDtoSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      domain: string;
      dtos: Array<{
        name: string;
        type: "request" | "response" | "query" | "command" | "event" | "view-model";
        description: string;
        properties: Array<{
          name: string;
          type: string;
          nullable: boolean;
          optional: boolean;
          defaultValue?: unknown;
          validation: Array<{ rule: string; params: unknown[]; message: string }>;
          example?: unknown;
          description: string;
        }>;
        nested: Array<{ name: string; dto: string; array: boolean }>;
        inheritsFrom?: string;
      }>;
      mappings: Array<{
        from: string;
        to: string;
        mappingType: "manual" | "automapper" | "mapper-function";
        functionName?: string;
      }>;
      serialization: {
        strategy: "json" | "xml" | "msgpack" | "protobuf";
        excludeNulls: boolean;
        dateFormat: "iso-8601" | "unix-timestamp" | "custom";
        dateCustomFormat?: string;
      };
    };

    const content = await this.renderTemplate("dto-spec", {
      projectId: context.projectId,
      specName: input.specName,
      domain: input.domain,
      dtos: input.dtos,
      mappings: input.mappings,
      serialization: input.serialization,
      timestamp: new Date().toISOString(),
      spec: this.generateDtoSpec(input),
    });

    return this.createDeliverable(
      "dto-spec",
      `dto-spec-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", domain: "api-development" }
    );
  }

  /**
   * Cria especificação de middleware
   */
  private async createMiddlewareSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      middlewareName: string;
      type: "authentication" | "authorization" | "logging" | "error-handling" | "cors" | "rate-limiting" | "compression" | "validation" | "body-parsing" | "request-id" | "timeout";
      description: string;
      executionOrder: number;
      appliesTo: Array<{ method: string; pathPattern: string; exclude?: boolean }>;
      configuration: Record<string, unknown>;
      dependencies: Array<{ name: string; version: string; purpose: string }>;
      logging: {
        enabled: boolean;
        level: "error" | "warn" | "info" | "debug" | "trace";
        format: "json" | "text";
        fields: string[];
      };
      errorHandling: {
        catchErrors: boolean;
        rethrow: boolean;
        customErrorCodes: Array<{ code: string; httpStatus: number; message: string }>;
      };
    };

    const content = await this.renderTemplate("middleware-spec", {
      projectId: context.projectId,
      specName: input.specName,
      middlewareName: input.middlewareName,
      type: input.type,
      description: input.description,
      executionOrder: input.executionOrder,
      appliesTo: input.appliesTo,
      configuration: input.configuration,
      dependencies: input.dependencies,
      logging: input.logging,
      errorHandling: input.errorHandling,
      timestamp: new Date().toISOString(),
      spec: this.generateMiddlewareSpec(input),
    });

    return this.createDeliverable(
      "middleware-spec",
      `middleware-${input.middlewareName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", domain: "backend-development" }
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
        strategy: "session" | "jwt" | "oauth2" | "openid-connect" | "api-key" | "basic" | "saml";
        provider: string;
        loginEndpoints: Array<{ path: string; method: string; body: Record<string, unknown> }>;
        token: {
          type: "access" | "refresh" | "both";
          algorithm: "HS256" | "RS256" | "ES256";
          expiration: string;
          refreshExpiration?: string;
          secretStorage: "env" | "vault" | "kms" | "secrets-manager";
        };
        mfa: {
          enabled: boolean;
          methods: Array<"totp" | "sms" | "email" | "push" | "webauthn">;
          enforcement: "optional" | "required" | "admin-only";
        };
        passwordPolicy: {
          minLength: number;
          requireUppercase: boolean;
          requireLowercase: boolean;
          requireNumbers: boolean;
          requireSymbols: boolean;
          maxAge: string;
          history: number;
        };
        lockout: {
          maxAttempts: number;
          lockoutDuration: string;
          unlockMethod: "time-based" | "admin-reset" | "email-verification";
        };
      };
      authorization: {
        model: "rbac" | "abac" | "rebonac" | "acl";
        roles: Array<{
          name: string;
          description: string;
          permissions: string[];
          inheritsFrom?: string[];
        }>;
        resources: Array<{
          name: string;
          type: "api" | "database" | "file" | "service";
          actions: string[];
        }>;
        policies: Array<{
          name: string;
          effect: "allow" | "deny";
          principal: string[];
          action: string[];
          resource: string[];
          conditions: Record<string, unknown>;
        }>;
      };
      session: {
        enabled: boolean;
        store: "memory" | "redis" | "database" | "cookie";
        ttl: string;
        rollingRenewal: boolean;
      };
    };

    const content = await this.renderTemplate("authentication-authorization-plan", {
      projectId: context.projectId,
      planName: input.planName,
      authentication: input.authentication,
      authorization: input.authorization,
      session: input.session,
      timestamp: new Date().toISOString(),
      plan: this.generateAuthenticationAuthorizationPlan(input),
    });

    return this.createDeliverable(
      "authentication-authorization-plan",
      `authz-plan-${input.planName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", domain: "backend-development" }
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
      globalHandler: {
        enabled: boolean;
        format: "json" | "xml" | "text";
        includeStackTrace: boolean;
        environmentDependent: boolean;
      };
      errorCategories: Array<{
        name: string;
        code: string;
        httpStatus: number;
        logLevel: "error" | "warn" | "info" | "debug";
        notifyTeam: boolean;
        retryable: boolean;
        userMessage: string;
        developerMessage: string;
      }>;
      exceptionHierarchy: Array<{
        name: string;
        extends: string;
        code: string;
        httpStatus: number;
      }>;
      logging: {
        levels: Array<"error" | "warn" | "info" | "debug" | "trace">;
        destinations: Array<"console" | "file" | "elasticsearch" | "loki" | "datadog" | "cloudwatch">;
        correlationId: boolean;
        requestId: boolean;
        userId: boolean;
      };
      monitoring: {
        alerts: Array<{ name: string; condition: string; severity: "critical" | "high" | "medium" | "low"; channel: string }>;
        dashboards: string[];
      };
      clientHandling: {
        exposeDetails: boolean;
        localization: boolean;
        defaultLocale: string;
        fallbackMessage: string;
      };
    };

    const content = await this.renderTemplate("error-handling-spec", {
      projectId: context.projectId,
      specName: input.specName,
      globalHandler: input.globalHandler,
      errorCategories: input.errorCategories,
      exceptionHierarchy: input.exceptionHierarchy,
      logging: input.logging,
      monitoring: input.monitoring,
      clientHandling: input.clientHandling,
      timestamp: new Date().toISOString(),
      spec: this.generateErrorHandlingSpec(input),
    });

    return this.createDeliverable(
      "error-handling-spec",
      `error-handling-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", domain: "backend-development" }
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
      serviceName: string;
      logging: {
        level: "error" | "warn" | "info" | "debug" | "trace";
        format: "json" | "text" | "logfmt";
        destinations: Array<{
          name: string;
          type: "stdout" | "file" | "elasticsearch" | "loki" | "datadog" | "cloudwatch" | "splunk";
          level: string;
          rotation: { maxSize: string; maxFiles: number; maxAge: string };
        }>;
        structuredFields: Array<{
          name: string;
          source: "request" | "response" | "error" | "user" | "system";
          required: boolean;
        }>;
        correlationId: boolean;
        traceId: boolean;
        spanId: boolean;
        sensitiveDataMasking: {
          enabled: boolean;
          fields: string[];
          maskPattern: string;
        };
      };
      metrics: {
        enabled: boolean;
        registry: "prometheus" | "datadog" | "cloudwatch" | "influxdb";
        counters: Array<{ name: string; description: string; labels: string[] }>;
        gauges: Array<{ name: string; description: string; labels: string[] }>;
        histograms: Array<{ name: string; description: string; buckets: number[]; labels: string[] }>;
      };
      tracing: {
        enabled: boolean;
        provider: "jaeger" | "zipkin" | "x-ray" | "cloud-trace" | "datadog";
        samplingRate: number;
        propagation: "w3c" | "b3" | "cloud-trace";
      };
      healthChecks: {
        enabled: boolean;
        endpoint: string;
        checks: Array<{ name: string; type: "database" | "external-api" | "cache" | "disk" | "memory"; timeout: string }>;
        interval: string;
      };
      alerting: {
        enabled: boolean;
        channels: Array<"slack" | "email" | "pagerduty" | "teams" | "sms">;
        rules: Array<{ name: string; metric: string; threshold: number; duration: string; severity: "critical" | "warning" | "info" }>;
      };
    };

    const content = await this.renderTemplate("logging-monitoring-spec", {
      projectId: context.projectId,
      specName: input.specName,
      serviceName: input.serviceName,
      logging: input.logging,
      metrics: input.metrics,
      tracing: input.tracing,
      healthChecks: input.healthChecks,
      alerting: input.alerting,
      timestamp: new Date().toISOString(),
      spec: this.generateLoggingMonitoringSpec(input),
    });

    return this.createDeliverable(
      "logging-monitoring-spec",
      `logging-monitoring-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", domain: "backend-development" }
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
      database: string;
      currentVersion: string;
      targetVersion: string;
      tool: "prisma-migrate" | "typeorm-migrations" | "sequelize-migrations" | "flyway" | "liquibase" | "raw-sql";
      strategy: "big-bang" | "blue-green" | "canary" | "rolling" | "shadow";
      migrations: Array<{
        version: string;
        description: string;
        type: "create-table" | "alter-table" | "drop-table" | "add-index" | "drop-index" | "add-column" | "drop-column" | "data-migration" | "seed";
        up: string;
        down: string;
        estimatedDuration: string;
        requiresDowntime: boolean;
        lockTable: boolean;
        dataLossRisk: "none" | "low" | "medium" | "high";
        rollbackStrategy: "automatic" | "manual" | "point-in-time";
      }>;
      rollbackPlan: {
        strategy: "restore-backup" | "reverse-migrations" | "point-in-time-recovery";
        backupBeforeMigration: boolean;
        backupLocation: string;
        recoveryTimeObjective: string;
        recoveryPointObjective: string;
        validationQueries: string[];
      };
      validation: {
        preMigrationChecks: string[];
        postMigrationChecks: string[];
        dataIntegrityChecks: string[];
        performanceBaseline: Record<string, number>;
      };
      communication: {
        stakeholders: Array<{ name: string; role: string; contact: string }>;
        notificationChannels: string[];
        maintenanceWindow: string;
      };
    };

    const content = await this.renderTemplate("migration-plan", {
      projectId: context.projectId,
      planName: input.planName,
      database: input.database,
      currentVersion: input.currentVersion,
      targetVersion: input.targetVersion,
      tool: input.tool,
      strategy: input.strategy,
      migrations: input.migrations,
      rollbackPlan: input.rollbackPlan,
      validation: input.validation,
      communication: input.communication,
      timestamp: new Date().toISOString(),
      plan: this.generateMigrationPlan(input),
    });

    return this.createDeliverable(
      "migration-plan",
      `migration-plan-${input.planName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "database-design" }
    );
  }

  /**
   * Cria contrato de API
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
        path: string;
        method: string;
        requestSchema: Record<string, unknown>;
        responseSchema: Record<string, unknown>;
        statusCodes: number[];
        headers: Record<string, string>;
      }>;
      authentication: {
        required: boolean;
        type: "bearer" | "api-key" | "basic" | "oauth2";
        header: string;
      };
      rateLimiting: {
        enabled: boolean;
        requestsPerMinute: number;
        burst: number;
      };
      versioning: {
        strategy: "url" | "header" | "query-param" | "content-negotiation";
        currentVersion: string;
        deprecatedVersions: string[];
        sunsetDate?: string;
      };
      errorFormat: {
        code: string;
        message: string;
        details?: Record<string, unknown>;
      };
      changelog: Array<{ version: string; date: string; changes: string[] }>;
    };

    const content = await this.renderTemplate("api-contract", {
      projectId: context.projectId,
      contractName: input.contractName,
      provider: input.provider,
      consumer: input.consumer,
      version: input.version,
      endpoints: input.endpoints,
      authentication: input.authentication,
      rateLimiting: input.rateLimiting,
      versioning: input.versioning,
      errorFormat: input.errorFormat,
      changelog: input.changelog,
      timestamp: new Date().toISOString(),
      contract: this.generateApiContract(input),
    });

    return this.createDeliverable(
      "api-contract",
      `api-contract-${input.contractName.toLowerCase().replace(/\s+/g, "-")}-v${input.version}-${context.projectId}`,
      "markdown",
      content,
      { phase: "architecture", domain: "api-development", version: input.version }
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
      strategy: "offset-limit" | "cursor" | "page-number" | "seek";
      defaultPageSize: number;
      maxPageSize: number;
      responseFormat: {
        includeMetadata: boolean;
        metadataFields: Array<"total" | "page" | "pageSize" | "totalPages" | "hasNext" | "hasPrevious" | "nextCursor" | "previousCursor">;
      };
      queryParams: Array<{
        name: string;
        type: string;
        required: boolean;
        defaultValue?: unknown;
        description: string;
      }>;
      sorting: {
        enabled: boolean;
        defaultSort: string;
        allowedFields: string[];
        sortOrder: "asc" | "desc";
      };
      filtering: {
        enabled: boolean;
        operators: Array<"eq" | "neq" | "gt" | "gte" | "lt" | "lte" | "like" | "ilike" | "in" | "between" | "is-null" | "is-not-null">;
        allowedFields: string[];
      };
      cursorEncoding: "base64" | "base64url" | "hex" | "jwt";
    };

    const content = await this.renderTemplate("pagination-spec", {
      projectId: context.projectId,
      specName: input.specName,
      strategy: input.strategy,
      defaultPageSize: input.defaultPageSize,
      maxPageSize: input.maxPageSize,
      responseFormat: input.responseFormat,
      queryParams: input.queryParams,
      sorting: input.sorting,
      filtering: input.filtering,
      cursorEncoding: input.cursorEncoding,
      timestamp: new Date().toISOString(),
      spec: this.generatePaginationSpec(input),
    });

    return this.createDeliverable(
      "pagination-spec",
      `pagination-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", domain: "api-development" }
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
        strategy: "query-params" | "request-body" | "graphql-arguments";
        operators: Array<{
          name: string;
          sql: string;
          description: string;
          supportedTypes: string[];
        }>;
        logicalOperators: Array<"and" | "or" | "not">;
        nestedFilters: boolean;
        caseInsensitive: boolean;
        allowedFields: Array<{
          field: string;
          type: string;
          operators: string[];
          sortable: boolean;
          filterable: boolean;
        }>;
      };
      sorting: {
        enabled: boolean;
        defaultSortBy: string;
        defaultOrder: "asc" | "desc";
        multiSort: boolean;
        maxSortFields: number;
        allowedSortFields: string[];
        caseInsensitive: boolean;
        nullsPosition: "first" | "last";
      };
      performance: {
        indexes: Array<{ columns: string[]; unique: boolean; type: string }>;
        queryTimeout: string;
        maxResultSet: number;
      };
    };

    const content = await this.renderTemplate("filtering-sorting-spec", {
      projectId: context.projectId,
      specName: input.specName,
      filtering: input.filtering,
      sorting: input.sorting,
      performance: input.performance,
      timestamp: new Date().toISOString(),
      spec: this.generateFilteringSortingSpec(input),
    });

    return this.createDeliverable(
      "filtering-sorting-spec",
      `filtering-sorting-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", domain: "api-development" }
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
      strategy: "url-path" | "header" | "query-param" | "content-negotiation" | "media-type";
      currentVersion: string;
      supportedVersions: string[];
      deprecatedVersions: Array<{ version: string; deprecatedDate: string; sunsetDate: string; migrationGuide: string }>;
      versionHeaders: Array<{ name: string; value: string; description: string }>;
      breakingChanges: Array<{
        version: string;
        changeType: "endpoint-removed" | "parameter-removed" | "response-changed" | "status-code-changed" | "auth-changed";
        description: string;
        migrationPath: string;
      }>;
      compatibility: {
        backwardCompatible: boolean;
        forwardCompatible: boolean;
        deprecationPeriod: string;
        sunsetPolicy: string;
      };
      communication: {
        changelogUrl: string;
        migrationGuideUrl: string;
        notificationChannels: string[];
        announcementLeadTime: string;
      };
    };

    const content = await this.renderTemplate("api-versioning-spec", {
      projectId: context.projectId,
      specName: input.specName,
      strategy: input.strategy,
      currentVersion: input.currentVersion,
      supportedVersions: input.supportedVersions,
      deprecatedVersions: input.deprecatedVersions,
      versionHeaders: input.versionHeaders,
      breakingChanges: input.breakingChanges,
      compatibility: input.compatibility,
      communication: input.communication,
      timestamp: new Date().toISOString(),
      spec: this.generateApiVersioningSpec(input),
    });

    return this.createDeliverable(
      "api-versioning-spec",
      `api-versioning-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", domain: "api-development" }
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
      storage: "memory" | "redis" | "database";
      limits: Array<{
        name: string;
        scope: "global" | "per-ip" | "per-user" | "per-api-key" | "per-endpoint";
        requests: number;
        window: string;
        blockDuration: string;
        endpoints: string[];
        methods: string[];
      }>;
      keyGenerator: "ip" | "user-id" | "api-key" | "custom";
      customKeyFunction?: string;
      headers: {
        enabled: boolean;
        limitHeader: string;
        remainingHeader: string;
        resetHeader: string;
        retryAfterHeader: string;
      };
      response: {
        statusCode: number;
        format: "json" | "text";
        body: Record<string, unknown>;
      };
      bypass: {
        enabled: boolean;
        ips: string[];
        apiKeys: string[];
        roles: string[];
      };
    };

    const content = await this.renderTemplate("rate-limiting-spec", {
      projectId: context.projectId,
      specName: input.specName,
      strategy: input.strategy,
      storage: input.storage,
      limits: input.limits,
      keyGenerator: input.keyGenerator,
      customKeyFunction: input.customKeyFunction,
      headers: input.headers,
      response: input.response,
      bypass: input.bypass,
      timestamp: new Date().toISOString(),
      spec: this.generateRateLimitingSpec(input),
    });

    return this.createDeliverable(
      "rate-limiting-spec",
      `rate-limiting-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", domain: "api-development" }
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
      strategy: "cache-aside" | "write-through" | "write-behind" | "write-around" | "refresh-ahead";
      provider: "redis" | "memcached" | "memory" | "database" | "cdn";
      ttl: number;
      keyPattern: string;
      keyPrefix: string;
      serialization: "json" | "msgpack" | "string" | "protobuf";
      compression: {
        enabled: boolean;
        algorithm: "gzip" | "brotli" | "lz4";
        threshold: number;
      };
      eviction: {
        policy: "lru" | "lfu" | "fifo" | "random" | "ttl";
        maxSize: string;
        maxItems: number;
      };
      cacheLayers: Array<{
        name: string;
        provider: string;
        ttl: number;
        scope: "request" | "session" | "application" | "distributed";
        invalidation: "time-based" | "event-based" | "manual" | "dependency-based";
      }>;
      cacheInvalidation: {
        strategies: Array<{ name: string; trigger: string; targets: string[] }>;
        events: Array<{ name: string; payload: Record<string, unknown>; targetCaches: string[] }>;
      };
      monitoring: {
        hitRateTarget: number;
        missRateTarget: number;
        evictionRateTarget: number;
        alerts: Array<{ name: string; condition: string; severity: string }>;
      };
    };

    const content = await this.renderTemplate("caching-spec", {
      projectId: context.projectId,
      specName: input.specName,
      strategy: input.strategy,
      provider: input.provider,
      ttl: input.ttl,
      keyPattern: input.keyPattern,
      keyPrefix: input.keyPrefix,
      serialization: input.serialization,
      compression: input.compression,
      eviction: input.eviction,
      cacheLayers: input.cacheLayers,
      cacheInvalidation: input.cacheInvalidation,
      monitoring: input.monitoring,
      timestamp: new Date().toISOString(),
      spec: this.generateCachingSpec(input),
    });

    return this.createDeliverable(
      "caching-spec",
      `caching-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "design", domain: "backend-development" }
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
      pattern: "message-queue" | "event-bus" | "pub-sub" | "task-queue" | "stream-processing";
      provider: "rabbitmq" | "apache-kafka" | "aws-sqs" | "azure-service-bus" | "google-pubsub" | "redis-streams" | "database";
      topics: Array<{
        name: string;
        type: "command" | "event" | "query";
        partitions: number;
        replicationFactor: number;
        retention: string;
        cleanupPolicy: "delete" | "compact";
      }>;
      consumers: Array<{
        name: string;
        groupId: string;
        concurrency: number;
        prefetchCount: number;
        topics: string[];
        autoAck: boolean;
        retryPolicy: { maxRetries: number; backoff: string; deadLetter: boolean };
      }>;
      producers: Array<{
        name: string;
        topics: string[];
        serialization: "json" | "avro" | "protobuf" | "string";
        compression: "none" | "gzip" | "snappy" | "lz4";
        deliveryGuarantee: "at-most-once" | "at-least-once" | "exactly-once";
      }>;
      messageSchema: {
        format: "json" | "avro" | "protobuf";
        registry: string;
        versioning: "backward" | "forward" | "full";
      };
      errorHandling: {
        deadLetterQueue: boolean;
        maxRedeliveries: number;
        retryBackoff: string;
        circuitBreaker: { enabled: boolean; threshold: number; timeout: string };
      };
      monitoring: {
        lagThreshold: number;
        processingTimeTarget: string;
        errorRateThreshold: number;
      };
    };

    const content = await this.renderTemplate("async-processing-spec", {
      projectId: context.projectId,
      specName: input.specName,
      pattern: input.pattern,
      provider: input.provider,
      topics: input.topics,
      consumers: input.consumers,
      producers: input.producers,
      messageSchema: input.messageSchema,
      errorHandling: input.errorHandling,
      monitoring: input.monitoring,
      timestamp: new Date().toISOString(),
      spec: this.generateAsyncProcessingSpec(input),
    });

    return this.createDeliverable(
      "async-processing-spec",
      `async-processing-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "backend-development" }
    );
  }

  /**
   * Cria especificação de integração
   */
  private async createIntegrationSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      integrationName: string;
      externalSystem: string;
      type: "rest-api" | "soap-api" | "graphql-api" | "database" | "file-transfer" | "message-queue" | "sftp" | "graphql";
      authentication: {
        type: "none" | "api-key" | "bearer" | "basic" | "oauth2" | "mutual-tls";
        credentialsStorage: "env" | "vault" | "secrets-manager";
      };
      endpoints: Array<{
        url: string;
        method: string;
        timeout: string;
        retryPolicy: { maxRetries: number; backoff: string; retryableStatusCodes: number[] };
        requestFormat: "json" | "xml" | "form-data" | "binary";
        responseFormat: "json" | "xml" | "text" | "binary";
        headers: Record<string, string>;
        queryParams: Record<string, string>;
      }>;
      dataMapping: Array<{
        sourceField: string;
        targetField: string;
        transformation: string;
        required: boolean;
        defaultValue?: unknown;
      }>;
      errorHandling: {
        circuitBreaker: { enabled: boolean; failureThreshold: number; recoveryTimeout: string };
        fallback: { enabled: boolean; response: Record<string, unknown>; static: boolean };
        deadLetter: boolean;
      };
      scheduling: {
        enabled: boolean;
        cron: string;
        timezone: string;
        concurrentExecution: boolean;
        misfirePolicy: "ignore" | "fire-once" | "fire-all";
      };
      monitoring: {
        healthCheckEndpoint: string;
        responseTimeTarget: string;
        errorRateTarget: number;
        alerts: Array<{ name: string; condition: string; severity: string }>;
      };
    };

    const content = await this.renderTemplate("integration-spec", {
      projectId: context.projectId,
      specName: input.specName,
      integrationName: input.integrationName,
      externalSystem: input.externalSystem,
      type: input.type,
      authentication: input.authentication,
      endpoints: input.endpoints,
      dataMapping: input.dataMapping,
      errorHandling: input.errorHandling,
      scheduling: input.scheduling,
      monitoring: input.monitoring,
      timestamp: new Date().toISOString(),
      spec: this.generateIntegrationSpec(input),
    });

    return this.createDeliverable(
      "integration-spec",
      `integration-${input.integrationName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "backend-development" }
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
      tool: "prisma" | "typeorm" | "sequelize" | "mongoose" | "swagger-codegen" | "openapi-generator" | "graphql-codegen" | "custom";
      source: "database-schema" | "openapi-spec" | "graphql-schema" | "protobuf" | "json-schema";
      output: {
        language: "typescript" | "javascript" | "python" | "java" | "csharp" | "go";
        framework: string;
        directory: string;
        filePattern: string;
      };
      entities: Array<{
        name: string;
        table: string;
        fields: Array<{ name: string; type: string; nullable: boolean; defaultValue?: unknown }>;
        relationships: Array<{ type: "one-to-one" | "one-to-many" | "many-to-one" | "many-to-many"; target: string; field: string }>;
        indexes: Array<{ columns: string[]; unique: boolean }>;
        hooks: Array<{ event: "before-create" | "after-create" | "before-update" | "after-update" | "before-delete" | "after-delete"; handler: string }>;
      }>;
      templates: Array<{
        name: string;
        type: "entity" | "repository" | "service" | "controller" | "dto" | "migration" | "factory" | "seed";
        engine: "handlebars" | "ejs" | "mustache" | "liquid";
        outputPath: string;
      }>;
      hooks: {
        preGeneration: string[];
        postGeneration: string[];
      };
    };

    const content = await this.renderTemplate("code-generation-spec", {
      projectId: context.projectId,
      specName: input.specName,
      tool: input.tool,
      source: input.source,
      output: input.output,
      entities: input.entities,
      templates: input.templates,
      hooks: input.hooks,
      timestamp: new Date().toISOString(),
      spec: this.generateCodeGenerationSpec(input),
    });

    return this.createDeliverable(
      "code-generation-spec",
      `code-generation-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "database-design" }
    );
  }

  // ========== Review e Auditoria ==========

  /**
   * Review de contrato de API
   */
  private async reviewApiContract(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      contractId: string;
      contractName: string;
      provider: string;
      consumer: string;
      version: string;
      reviewCriteria: Array<"completeness" | "consistency" | "backward-compatibility" | "security" | "performance" | "documentation">;
      findings: Array<{
        criterion: string;
        status: "pass" | "fail" | "warning" | "na";
        description: string;
        recommendation: string;
        endpoint?: string;
      }>;
      breakingChanges: Array<{
        version: string;
        changeType: string;
        description: string;
        migrationPath: string;
      }>;
      score: number;
      approved: boolean;
      reviewer: string;
    };

    const content = await this.renderTemplate("api-contract-review", {
      projectId: context.projectId,
      contractId: input.contractId,
      contractName: input.contractName,
      provider: input.provider,
      consumer: input.consumer,
      version: input.version,
      reviewCriteria: input.reviewCriteria,
      findings: input.findings,
      breakingChanges: input.breakingChanges,
      score: input.score,
      approved: input.approved,
      reviewer: input.reviewer,
      timestamp: new Date().toISOString(),
      review: this.generateApiContractReview(input),
    });

    return this.createDeliverable(
      "api-contract-review",
      `api-contract-review-${input.contractId}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "api-development" }
    );
  }

  /**
   * Review de schema de banco de dados
   */
  private async reviewDatabaseSchema(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      schemaId: string;
      schemaName: string;
      dialect: string;
      orm: string;
      reviewCriteria: Array<"normalization" | "indexing" | "data-integrity" | "performance" | "naming-convention" | "migration-compatibility">;
      findings: Array<{
        criterion: string;
        status: "pass" | "fail" | "warning" | "na";
        table?: string;
        column?: string;
        description: string;
        recommendation: string;
        severity: "critical" | "high" | "medium" | "low";
      }>;
      indexes: Array<{ table: string; columns: string[]; missing: boolean; recommendation: string }>;
      foreignKeys: Array<{ table: string; column: string; referencedTable: string; referencedColumn: string; missing: boolean }>;
      score: number;
      approved: boolean;
      reviewer: string;
    };

    const content = await this.renderTemplate("database-schema-review", {
      projectId: context.projectId,
      schemaId: input.schemaId,
      schemaName: input.schemaName,
      dialect: input.dialect,
      orm: input.orm,
      reviewCriteria: input.reviewCriteria,
      findings: input.findings,
      indexes: input.indexes,
      foreignKeys: input.foreignKeys,
      score: input.score,
      approved: input.approved,
      reviewer: input.reviewer,
      timestamp: new Date().toISOString(),
      review: this.generateDatabaseSchemaReview(input),
    });

    return this.createDeliverable(
      "database-schema-review",
      `database-schema-review-${input.schemaId}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "database-design" }
    );
  }

  /**
   * Auditoria de implementação backend
   */
  private async auditBackendImplementation(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      scope: string[];
      language: "typescript" | "javascript" | "python" | "java" | "csharp" | "go";
      framework: string;
      findings: Array<{
        id: string;
        file: string;
        line?: number;
        severity: "critical" | "high" | "medium" | "low" | "info";
        category: "n-plus-one-query" | "sql-injection" | "missing-validation" | "missing-authentication" | "missing-authorization" | "sensitive-data-exposure" | "error-handling" | "performance" | "memory-leak" | "blocking-operation" | "best-practice";
        description: string;
        recommendation: string;
        codeSnippet?: string;
        reference: string;
      }>;
      metrics: {
        totalFiles: number;
        totalLines: number;
        endpointsCount: number;
        databaseQueriesCount: number;
        externalApiCallsCount: number;
        securityIssues: number;
        performanceIssues: number;
      };
    };

    const content = await this.renderTemplate("backend-implementation-audit", {
      projectId: context.projectId,
      scope: input.scope,
      language: input.language,
      framework: input.framework,
      findings: input.findings,
      metrics: input.metrics,
      timestamp: new Date().toISOString(),
      audit: this.generateBackendImplementationAudit(input),
    });

    return this.createDeliverable(
      "backend-implementation-audit",
      `backend-audit-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "backend-development" }
    );
  }

  // ========== Colaboração ==========

  /**
   * Colaboração cross-funcional
   */
  private async collaborate(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      topic: "api-design" | "database-design" | "service-layer" | "authentication" | "integration" | "performance" | "contract-definition" | "code-review";
      targetAgent: AgentId;
      context: string;
      questions: string[];
      proposedSolution?: string;
      artifacts: string[];
    };

    const content = await this.renderTemplate("collaboration-record", {
      projectId: context.projectId,
      topic: input.topic,
      targetAgent: input.targetAgent,
      context: input.context,
      questions: input.questions,
      proposedSolution: input.proposedSolution || "N/A",
      artifacts: input.artifacts,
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

  private generateApiSpecification(input: {
    apiTitle: string;
    apiVersion: string;
    protocol: string;
    authentication: string;
    endpoints: Array<{ method: string; path: string }>;
  }): Record<string, unknown> {
    return {
      summary: `${input.apiTitle} API specification v${input.apiVersion}`,
      protocol: input.protocol,
      authentication: input.authentication,
      endpointCount: input.endpoints.length,
      methods: [...new Set(input.endpoints.map(e => e.method))],
    };
  }

  private generateDatabaseSchema(input: {
    dialect: string;
    orm: string;
    tables: Array<{ name: string; columns: Array<unknown> }>;
    migrations: Array<unknown>;
  }): Record<string, unknown> {
    const totalColumns = input.tables.reduce((sum, t) => sum + t.columns.length, 0);
    return {
      dialect: input.dialect,
      orm: input.orm,
      tableCount: input.tables.length,
      totalColumns,
      migrationCount: input.migrations.length,
    };
  }

  private generateServiceLayerSpec(input: {
    serviceName: string;
    methods: Array<{ name: string; transactions: string }>;
    dependencies: Array<unknown>;
    events: Array<unknown>;
  }): Record<string, unknown> {
    const transactional = input.methods.filter(m => m.transactions !== "never").length;
    return {
      serviceName: input.serviceName,
      methodCount: input.methods.length,
      transactionalMethods: transactional,
      dependencyCount: input.dependencies.length,
      eventCount: input.events.length,
    };
  }

  private generateRepositoryLayerSpec(input: {
    repositoryName: string;
    entity: string;
    methods: Array<{ operation: string; pagination: boolean }>;
    indexes: Array<unknown>;
    softDelete: { enabled: boolean };
    auditing: { enabled: boolean };
  }): Record<string, unknown> {
    const findOperations = input.methods.filter(m => m.operation.startsWith("find")).length;
    return {
      repositoryName: input.repositoryName,
      entity: input.entity,
      methodCount: input.methods.length,
      findOperations: findOperations,
      indexes: input.indexes.length,
      softDelete: input.softDelete.enabled,
      auditing: input.auditing.enabled,
    };
  }

  private generateControllerLayerSpec(input: {
    controllerName: string;
    routePrefix: string;
    endpoints: Array<{ method: string; path: string; middleware: string[] }>;
    authentication: { required: boolean };
  }): Record<string, unknown> {
    const totalMiddleware = input.endpoints.reduce((sum, e) => sum + e.middleware.length, 0);
    return {
      controllerName: input.controllerName,
      routePrefix: input.routePrefix,
      endpointCount: input.endpoints.length,
      methods: [...new Set(input.endpoints.map(e => e.method))],
      totalMiddleware,
      authenticationRequired: input.authentication.required,
    };
  }

  private generateDtoSpec(input: {
    domain: string;
    dtos: Array<{ name: string; type: string; properties: Array<unknown> }>;
    mappings: Array<unknown>;
  }): Record<string, unknown> {
    const totalProperties = input.dtos.reduce((sum, d) => sum + d.properties.length, 0);
    return {
      domain: input.domain,
      dtoCount: input.dtos.length,
      types: [...new Set(input.dtos.map(d => d.type))],
      totalProperties,
      mappingCount: input.mappings.length,
    };
  }

  private generateMiddlewareSpec(input: {
    middlewareName: string;
    type: string;
    executionOrder: number;
    logging: { enabled: boolean };
    errorHandling: { catchErrors: boolean };
  }): Record<string, unknown> {
    return {
      middlewareName: input.middlewareName,
      type: input.type,
      executionOrder: input.executionOrder,
      loggingEnabled: input.logging.enabled,
      errorHandling: input.errorHandling.catchErrors,
    };
  }

  private generateAuthenticationAuthorizationPlan(input: {
    authentication: { strategy: string; mfa: { enabled: boolean }; passwordPolicy: { minLength: number } };
    authorization: { model: string; roles: Array<unknown>; policies: Array<unknown> };
    session: { enabled: boolean };
  }): Record<string, unknown> {
    return {
      authStrategy: input.authentication.strategy,
      mfaEnabled: input.authentication.mfa.enabled,
      minPasswordLength: input.authentication.passwordPolicy.minLength,
      authzModel: input.authorization.model,
      roleCount: input.authorization.roles.length,
      policyCount: input.authorization.policies.length,
      sessionEnabled: input.session.enabled,
    };
  }

  private generateErrorHandlingSpec(input: {
    globalHandler: { enabled: boolean; format: string };
    errorCategories: Array<{ code: string; httpStatus: number; retryable: boolean }>;
    exceptionHierarchy: Array<unknown>;
    logging: { levels: string[]; destinations: string[] };
    monitoring: { alerts: Array<{ severity: string }>; dashboards: string[] };
  }): Record<string, unknown> {
    const critical = input.errorCategories.filter(c => c.httpStatus >= 500).length;
    const retryable = input.errorCategories.filter(c => c.retryable).length;
    return {
      globalHandler: input.globalHandler.enabled,
      responseFormat: input.globalHandler.format,
      errorCategoryCount: input.errorCategories.length,
      criticalErrors: critical,
      retryableErrors: retryable,
      logLevels: input.logging.levels.length,
      logDestinations: input.logging.destinations.length,
      alertCount: input.monitoring.alerts.length,
      dashboardCount: input.monitoring.dashboards.length,
    };
  }

  private generateLoggingMonitoringSpec(input: {
    serviceName: string;
    logging: { level: string; destinations: Array<unknown>; correlationId: boolean; sensitiveDataMasking: { enabled: boolean } };
    metrics: { enabled: boolean; counters: Array<unknown>; gauges: Array<unknown>; histograms: Array<unknown> };
    tracing: { enabled: boolean; provider: string; samplingRate: number };
    healthChecks: { enabled: boolean; checks: Array<unknown> };
    alerting: { enabled: boolean; channels: string[]; rules: Array<unknown> };
  }): Record<string, unknown> {
    return {
      serviceName: input.serviceName,
      logLevel: input.logging.level,
      logDestinations: input.logging.destinations.length,
      correlationId: input.logging.correlationId,
      sensitiveDataMasking: input.logging.sensitiveDataMasking.enabled,
      metricsEnabled: input.metrics.enabled,
      metricTypes: {
        counters: input.metrics.counters.length,
        gauges: input.metrics.gauges.length,
        histograms: input.metrics.histograms.length,
      },
      tracingEnabled: input.tracing.enabled,
      tracingProvider: input.tracing.provider,
      healthCheckEnabled: input.healthChecks.enabled,
      healthCheckCount: input.healthChecks.checks.length,
      alertingEnabled: input.alerting.enabled,
      alertChannels: input.alerting.channels.length,
      alertRules: input.alerting.rules.length,
    };
  }

  private generateMigrationPlan(input: {
    database: string;
    currentVersion: string;
    targetVersion: string;
    strategy: string;
    migrations: Array<{ requiresDowntime: boolean; dataLossRisk: string }>;
    rollbackPlan: { backupBeforeMigration: boolean; recoveryTimeObjective: string; recoveryPointObjective: string };
    validation: { preMigrationChecks: string[]; postMigrationChecks: string[] };
  }): Record<string, unknown> {
    const downtime = input.migrations.filter(m => m.requiresDowntime).length;
    const highRisk = input.migrations.filter(m => m.dataLossRisk === "high").length;
    return {
      database: input.database,
      currentVersion: input.currentVersion,
      targetVersion: input.targetVersion,
      strategy: input.strategy,
      migrationCount: input.migrations.length,
      requiresDowntime: downtime > 0,
      highRiskMigrations: highRisk,
      backupBeforeMigration: input.rollbackPlan.backupBeforeMigration,
      rto: input.rollbackPlan.recoveryTimeObjective,
      rpo: input.rollbackPlan.recoveryPointObjective,
      preMigrationChecks: input.validation.preMigrationChecks.length,
      postMigrationChecks: input.validation.postMigrationChecks.length,
    };
  }

  private generateApiContract(input: {
    contractName: string;
    provider: string;
    consumer: string;
    version: string;
    endpoints: Array<unknown>;
    authentication: { required: boolean };
    rateLimiting: { enabled: boolean };
    versioning: { strategy: string; currentVersion: string };
  }): Record<string, unknown> {
    return {
      contractName: input.contractName,
      provider: input.provider,
      consumer: input.consumer,
      version: input.version,
      endpointCount: input.endpoints.length,
      authenticationRequired: input.authentication.required,
      rateLimitingEnabled: input.rateLimiting.enabled,
      versioningStrategy: input.versioning.strategy,
      currentVersion: input.versioning.currentVersion,
    };
  }

  private generatePaginationSpec(input: {
    strategy: string;
    defaultPageSize: number;
    maxPageSize: number;
    sorting: { enabled: boolean; defaultSort: string };
    filtering: { enabled: boolean };
  }): Record<string, unknown> {
    return {
      strategy: input.strategy,
      defaultPageSize: input.defaultPageSize,
      maxPageSize: input.maxPageSize,
      sortingEnabled: input.sorting.enabled,
      defaultSort: input.sorting.defaultSort,
      filteringEnabled: input.filtering.enabled,
    };
  }

  private generateFilteringSortingSpec(input: {
    filtering: { enabled: boolean; operators: Array<unknown>; allowedFields: Array<unknown> };
    sorting: { enabled: boolean; defaultSortBy: string; defaultOrder: string; multiSort: boolean };
    performance: { indexes: Array<unknown>; maxResultSet: number };
  }): Record<string, unknown> {
    return {
      filteringEnabled: input.filtering.enabled,
      filterOperators: input.filtering.operators.length,
      filterableFields: input.filtering.allowedFields.length,
      sortingEnabled: input.sorting.enabled,
      defaultSortBy: input.sorting.defaultSortBy,
      defaultOrder: input.sorting.defaultOrder,
      multiSort: input.sorting.multiSort,
      indexCount: input.performance.indexes.length,
      maxResultSet: input.performance.maxResultSet,
    };
  }

  private generateApiVersioningSpec(input: {
    strategy: string;
    currentVersion: string;
    supportedVersions: string[];
    deprecatedVersions: Array<unknown>;
    breakingChanges: Array<unknown>;
    compatibility: { backwardCompatible: boolean; forwardCompatible: boolean };
  }): Record<string, unknown> {
    return {
      strategy: input.strategy,
      currentVersion: input.currentVersion,
      supportedVersions: input.supportedVersions.length,
      deprecatedVersions: input.deprecatedVersions.length,
      breakingChanges: input.breakingChanges.length,
      backwardCompatible: input.compatibility.backwardCompatible,
      forwardCompatible: input.compatibility.forwardCompatible,
    };
  }

  private generateRateLimitingSpec(input: {
    strategy: string;
    storage: string;
    limits: Array<{ requests: number; window: string }>;
    keyGenerator: string;
    bypass: { enabled: boolean };
  }): Record<string, unknown> {
    return {
      strategy: input.strategy,
      storage: input.storage,
      limitCount: input.limits.length,
      totalRequestsPerWindow: input.limits.reduce((sum, l) => sum + l.requests, 0),
      keyGenerator: input.keyGenerator,
      bypassEnabled: input.bypass.enabled,
    };
  }

  private generateCachingSpec(input: {
    strategy: string;
    provider: string;
    ttl: number;
    cacheLayers: Array<unknown>;
    monitoring: { hitRateTarget: number; missRateTarget: number };
  }): Record<string, unknown> {
    return {
      strategy: input.strategy,
      provider: input.provider,
      ttl: input.ttl,
      cacheLayerCount: input.cacheLayers.length,
      hitRateTarget: input.monitoring.hitRateTarget,
      missRateTarget: input.monitoring.missRateTarget,
    };
  }

  private generateAsyncProcessingSpec(input: {
    pattern: string;
    provider: string;
    topics: Array<unknown>;
    consumers: Array<{ concurrency: number }>;
    producers: Array<unknown>;
    errorHandling: { deadLetterQueue: boolean; maxRedeliveries: number };
    monitoring: { lagThreshold: number; errorRateThreshold: number };
  }): Record<string, unknown> {
    return {
      pattern: input.pattern,
      provider: input.provider,
      topicCount: input.topics.length,
      consumerCount: input.consumers.length,
      totalConcurrency: input.consumers.reduce((sum, c) => sum + c.concurrency, 0),
      producerCount: input.producers.length,
      deadLetterQueue: input.errorHandling.deadLetterQueue,
      maxRedeliveries: input.errorHandling.maxRedeliveries,
      lagThreshold: input.monitoring.lagThreshold,
      errorRateThreshold: input.monitoring.errorRateThreshold,
    };
  }

  private generateIntegrationSpec(input: {
    integrationName: string;
    externalSystem: string;
    type: string;
    endpoints: Array<unknown>;
    scheduling: { enabled: boolean; cron: string };
    monitoring: { responseTimeTarget: string; errorRateTarget: number };
  }): Record<string, unknown> {
    return {
      integrationName: input.integrationName,
      externalSystem: input.externalSystem,
      type: input.type,
      endpointCount: input.endpoints.length,
      schedulingEnabled: input.scheduling.enabled,
      cron: input.scheduling.cron,
      responseTimeTarget: input.monitoring.responseTimeTarget,
      errorRateTarget: input.monitoring.errorRateTarget,
    };
  }

  private generateCodeGenerationSpec(input: {
    tool: string;
    source: string;
    output: { language: string; framework: string };
    entities: Array<{ name: string; fields: Array<unknown>; relationships: Array<unknown> }>;
    templates: Array<{ type: string }>;
  }): Record<string, unknown> {
    const totalFields = input.entities.reduce((sum, e) => sum + e.fields.length, 0);
    const totalRelationships = input.entities.reduce((sum, e) => sum + e.relationships.length, 0);
    return {
      tool: input.tool,
      source: input.source,
      language: outputLanguage(input.output.language),
      framework: input.output.framework,
      entityCount: input.entities.length,
      totalFields,
      totalRelationships,
      templateCount: input.templates.length,
      templateTypes: [...new Set(input.templates.map(t => t.type))],
    };
  }

  private generateApiContractReview(input: {
    contractName: string;
    version: string;
    findings: Array<{ status: string }>;
    score: number;
    approved: boolean;
  }): Record<string, unknown> {
    const passed = input.findings.filter(f => f.status === "pass").length;
    const failed = input.findings.filter(f => f.status === "fail").length;
    return {
      contractName: input.contractName,
      version: input.version,
      totalCriteria: input.findings.length,
      passed,
      failed,
      score: input.score,
      approved: input.approved,
    };
  }

  private generateDatabaseSchemaReview(input: {
    schemaName: string;
    dialect: string;
    findings: Array<{ status: string; severity: string }>;
    indexes: Array<{ missing: boolean }>;
    foreignKeys: Array<{ missing: boolean }>;
    score: number;
    approved: boolean;
  }): Record<string, unknown> {
    const passed = input.findings.filter(f => f.status === "pass").length;
    const failed = input.findings.filter(f => f.status === "fail").length;
    const warnings = input.findings.filter(f => f.status === "warning").length;
    const missingIndexes = input.indexes.filter(i => i.missing).length;
    const missingFks = input.foreignKeys.filter(f => f.missing).length;
    return {
      schemaName: input.schemaName,
      dialect: input.dialect,
      totalCriteria: input.findings.length,
      passed,
      failed,
      warnings,
      score: input.score,
      approved: input.approved,
      missingIndexes,
      missingForeignKeys: missingFks,
    };
  }

  private generateBackendImplementationAudit(input: {
    language: string;
    framework: string;
    findings: Array<{ severity: string; category: string }>;
    metrics: { endpointsCount: number; securityIssues: number; performanceIssues: number };
  }): Record<string, unknown> {
    const bySeverity: Record<string, number> = {};
    for (const f of input.findings) {
      bySeverity[f.severity] = (bySeverity[f.severity] || 0) + 1;
    }
    return {
      language: input.language,
      framework: input.framework,
      totalFindings: input.findings.length,
      bySeverity,
      endpointsCount: input.metrics.endpointsCount,
      securityIssues: input.metrics.securityIssues,
      performanceIssues: input.metrics.performanceIssues,
    };
  }

  private generateCollaborationRecord(input: {
    topic: string;
    targetAgent: string;
    questions: Array<unknown>;
    artifacts: Array<unknown>;
  }): Record<string, unknown> {
    return {
      topic: input.topic,
      targetAgent: input.targetAgent,
      questionsAsked: input.questions.length,
      artifactsShared: input.artifacts.length,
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
    return `# ${templateName}

**Project ID:** ${data["projectId"]}
**Timestamp:** ${data["timestamp"]}

---

Conteúdo gerado automaticamente pelo Backend Developer Agent.
Template: ${templateName}

\`\`\`json
${JSON.stringify(data, null, 2)}
\`\`\``;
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
 * Helper para normalizar linguagem de output
 */
function outputLanguage(language: string): string {
  const map: Record<string, string> = {
    typescript: "TypeScript",
    javascript: "JavaScript",
    python: "Python",
    java: "Java",
    csharp: "C#",
    go: "Go",
  };
  return map[language] || language;
}

/**
 * Factory function para criar instância do Backend Developer Agent
 */
export function createBackendDeveloperAgent(): BackendDeveloperAgent {
  return new BackendDeveloperAgent();
}

export { BACKEND_DEVELOPER_GUARD };

export default BackendDeveloperAgent;
