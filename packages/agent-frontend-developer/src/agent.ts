/**
 * Agente Frontend Developer - Especialista em implementação frontend,
 * interfaces de usuário, gerenciamento de estado e integração com APIs do lado do cliente.
 * Implementa competências de frontend-development, ui-implementation, state-management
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
 * Configuração da guarda de competência do Frontend Developer
 * (espelha agent.config.json: domínios permitidos, travas HARD/SOFT/CONTEXTUAL)
 */
export const FRONTEND_GUARD: CompetenceGuard = {
  agentId: "frontend-developer",
  allowedDomains: [
    "frontend-development",
    "ui-implementation",
    "state-management",
  ],
  forbiddenActions: [
    "implement-api",
    "implement-business-logic",
    "configure-infrastructure",
    "manage-infrastructure",
    "define-database-schema",
    "define-api-contracts",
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
      id: "review-component-design",
      condition: "action.type === 'review' && action.topic === 'component-design'",
      constraints: ["design-fidelity-only", "no-visual-decisions", "accessibility-focus"],
      description: "Permite revisar design de componentes para validação de fidelidade vs especificação UX",
    },
    {
      id: "review-ui-implementation",
      condition: "action.type === 'review' && action.topic === 'ui-implementation'",
      constraints: ["code-quality-only", "responsive-design-only", "no-architectural-decisions"],
      description: "Permite revisar implementação de UI para qualidade de código e responsividade",
    },
    {
      id: "collaborate-frontend-rfc",
      condition: "action.type === 'review-rfc' && action.topic === 'frontend-development'",
      constraints: ["implementation-feasibility-only", "no-technical-debt-approval", "performance-focus"],
      description: "Permite colaborar em RFCs de desenvolvimento frontend apenas na viabilidade de implementação",
    },
    {
      id: "validate-css-performance",
      condition: "action.type === 'validate' && action.domain === 'frontend-development'",
      constraints: ["style-analysis-only", "no-design-changes", "bundle-size-focus"],
      description: "Permite validar performance de CSS e tamanho de bundle sem alterar design",
    },
    {
      id: "read-code-for-implementation",
      condition: "action.type === 'read-code' && action.purpose === 'implementation-context'",
      constraints: ["read-only", "implementation-context-only", "no-modifications"],
      description: "Permite ler código de aplicação para entender contexto de implementação frontend",
    },
    {
      id: "audit-frontend-implementation",
      condition: "action.type === 'audit' && action.domain === 'frontend-development'",
      constraints: ["read-only", "code-quality-only", "report-findings-only"],
      description: "Permite auditar código frontend para qualidade, performance, acessibilidade e boas práticas",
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
    "api-design": "backend-developer",
    "backend-implementation": "backend-developer",
    "database-design": "backend-developer",
    "ui-design": "ux-designer",
  },
  deliverableTemplates: [
    "component-spec",
    "page-spec",
    "layout-spec",
    "design-tokens-implementation",
    "state-management-spec",
    "routing-spec",
    "form-spec",
    "api-integration-spec",
    "frontend-performance-spec",
    "accessibility-implementation-spec",
    "frontend-testing-spec",
    "build-config-spec",
    "collaboration-record",
    "component-design-review",
    "frontend-implementation-audit",
  ],
  requiredApprovals: {
    "component-spec": ["tech-lead", "ux-designer"],
    "page-spec": ["ux-designer"],
    "layout-spec": ["tech-lead"],
    "design-tokens-implementation": ["ux-designer", "tech-lead"],
    "state-management-spec": ["tech-lead"],
    "routing-spec": ["tech-lead"],
    "form-spec": ["qa"],
    "api-integration-spec": ["backend-developer"],
    "frontend-performance-spec": ["tech-lead"],
    "accessibility-implementation-spec": ["ux-designer"],
    "frontend-testing-spec": ["qa"],
  },
};

/**
 * Agente Frontend Developer
 */
export class FrontendDeveloperAgent extends BaseAgent {
  private templatesDir: string;
  private outputDir: string;
  private templateCache: Map<string, HandlebarsTemplateDelegate> = new Map();

  constructor() {
    super(
      "frontend-developer",
      "Frontend Developer",
      "1.0.0",
      "Especialista em implementação frontend, interfaces de usuário, gerenciamento de estado e integração com APIs do lado do cliente (componentes, páginas, layouts, rotas, estado, formulários, APIs, performance, acessibilidade, testes, build)"
    );
    this.templatesDir = path.join(__dirname, "templates");
    this.outputDir = path.join(process.cwd(), "docs", "frontend");
  }

  /**
   * Constrói guarda de competência
   */
  protected buildCompetenceGuard(): CompetenceGuard {
    return FRONTEND_GUARD;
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
        if (request.domain === "frontend-development") {
          deliverables.push(await this.createComponentSpec(request, context));
        } else if (request.domain === "ui-implementation") {
          deliverables.push(await this.createPageSpec(request, context));
        } else if (request.domain === "state-management") {
          deliverables.push(await this.createStateManagementSpec(request, context));
        }
        break;

      case "specify":
        if (request.domain === "frontend-development") {
          deliverables.push(await this.createComponentSpec(request, context));
        } else if (request.domain === "ui-implementation") {
          deliverables.push(await this.createLayoutSpec(request, context));
        } else if (request.domain === "state-management") {
          deliverables.push(await this.createRoutingSpec(request, context));
        }
        break;

      case "design":
        if (request.domain === "frontend-development") {
          deliverables.push(
            await this.createFormSpec(request, context),
            await this.createApiIntegrationSpec(request, context),
            await this.createBuildConfigSpec(request, context)
          );
        } else if (request.domain === "ui-implementation") {
          deliverables.push(
            await this.createDesignTokensImplementation(request, context),
            await this.createAccessibilityImplementationSpec(request, context)
          );
        }
        break;

      case "analyze":
        if (request.domain === "frontend-development") {
          deliverables.push(await this.analyzeFrontendPerformance(request, context));
        } else if (request.domain === "ui-implementation") {
          deliverables.push(await this.analyzeUiImplementation(request, context));
        } else if (request.domain === "state-management") {
          deliverables.push(await this.analyzeStateManagement(request, context));
        }
        break;

      case "review":
        if (
          request.domain === "ui-implementation" &&
          (request as { topic?: string }).topic === "component-design"
        ) {
          deliverables.push(await this.reviewComponentDesign(request, context));
        }
        break;

      case "validate":
        if (request.domain === "frontend-development") {
          deliverables.push(await this.validateCssPerformance(request, context));
        } else if (request.domain === "state-management") {
          deliverables.push(await this.validateFormSpec(request, context));
        }
        break;

      case "audit":
        if (request.domain === "frontend-development") {
          deliverables.push(await this.auditFrontendImplementation(request, context));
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
   * Cria especificação de componente frontend
   */
  private async createComponentSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      componentName: string;
      type: "atomic" | "molecular" | "organism" | "template" | "page";
      framework: "react" | "vue" | "angular" | "svelte" | "solid";
      description: string;
      props: Array<{
        name: string;
        type: string;
        required: boolean;
        defaultValue?: unknown;
        description: string;
      }>;
      events: Array<{
        name: string;
        description: string;
        payloadType: string;
      }>;
      children?: string;
      styling: { approach: "css-modules" | "styled-components" | "tailwind" | "emotion"; scoped: boolean };
      accessibility: { ariaLabels: Record<string, string>; keyboardNav: boolean; focusManagement: boolean };
      testing: { unitTests: boolean; snapshotTests: boolean; storybook: boolean };
    };

    const content = await this.renderTemplate("component-spec", {
      projectId: context.projectId,
      componentName: input.componentName,
      type: input.type,
      framework: input.framework,
      description: input.description,
      props: input.props,
      events: input.events,
      children: input.children,
      styling: input.styling,
      accessibility: input.accessibility,
      testing: input.testing,
      timestamp: new Date().toISOString(),
      component: this.generateComponentSpec(input),
    });

    return this.createDeliverable(
      "component-spec",
      `component-${input.componentName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "frontend-development", framework: input.framework }
    );
  }

  /**
   * Cria especificação de página/tela
   */
  private async createPageSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      pageName: string;
      route: string;
      description: string;
      layout: string;
      sections: Array<{
        name: string;
        component: string;
        props?: Record<string, unknown>;
        order: number;
      }>;
      dataRequirements: { fetches: string[]; mutations: string[]; subscriptions: string[] };
      permissions: { roles: string[]; conditions: string[] };
      seo: { title: string; description: string; keywords: string[]; openGraph: boolean };
      responsive: { breakpoints: string[]; mobileFirst: boolean };
    };

    const content = await this.renderTemplate("page-spec", {
      projectId: context.projectId,
      pageName: input.pageName,
      route: input.route,
      description: input.description,
      layout: input.layout,
      sections: input.sections,
      dataRequirements: input.dataRequirements,
      permissions: input.permissions,
      seo: input.seo,
      responsive: input.responsive,
      timestamp: new Date().toISOString(),
      page: this.generatePageSpec(input),
    });

    return this.createDeliverable(
      "page-spec",
      `page-${input.pageName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "ui-implementation", route: input.route }
    );
  }

  /**
   * Cria especificação de layout
   */
  private async createLayoutSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      layoutName: string;
      type: "dashboard" | "auth" | "document" | "sidebar" | "header-footer" | "fullscreen";
      breakpoints: Array<{
        name: string;
        minWidth: number;
        maxWidth?: number;
        columns: number;
        gutter: string;
      }>;
      gridSystem: { columns: number; gutter: string; margin: string };
      components: Array<{ name: string; position: string; span: number; visibleOn: string[] }>;
      navigation: { type: "top" | "side" | "bottom" | "none"; sticky: boolean; items: string[] };
      footer: { enabled: boolean; content: string[]; sticky: boolean };
    };

    const content = await this.renderTemplate("layout-spec", {
      projectId: context.projectId,
      layoutName: input.layoutName,
      type: input.type,
      breakpoints: input.breakpoints,
      gridSystem: input.gridSystem,
      components: input.components,
      navigation: input.navigation,
      footer: input.footer,
      timestamp: new Date().toISOString(),
      layout: this.generateLayoutSpec(input),
    });

    return this.createDeliverable(
      "layout-spec",
      `layout-${input.layoutName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "ui-implementation", type: input.type }
    );
  }

  /**
   * Cria implementação de design tokens
   */
  private async createDesignTokensImplementation(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      tokensetName: string;
      source: string; // Figma link or design system spec
      categories: Array<{
        name: string;
        tokens: Array<{
          name: string;
          value: string;
          type: "color" | "typography" | "spacing" | "border" | "shadow" | "motion" | "z-index";
          description: string;
        }>;
      }>;
      outputFormat: "css-variables" | "scss" | "less" | "js" | "json";
      theming: { enabled: boolean; themes: string[]; strategy: "class" | "variable" | "provider" };
    };

    const content = await this.renderTemplate("design-tokens-implementation", {
      projectId: context.projectId,
      tokensetName: input.tokensetName,
      source: input.source,
      categories: input.categories,
      outputFormat: input.outputFormat,
      theming: input.theming,
      timestamp: new Date().toISOString(),
      tokens: this.generateDesignTokensImplementation(input),
    });

    return this.createDeliverable(
      "design-tokens-implementation",
      `design-tokens-${input.tokensetName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "ui-implementation", format: input.outputFormat }
    );
  }

  /**
   * Cria especificação de gerenciamento de estado
   */
  private async createStateManagementSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      storeName: string;
      library: "zustand" | "redux" | "context" | "recoil" | "jotai" | "valtio" | "pinia" | "vuex";
      slices: Array<{
        name: string;
        state: Record<string, unknown>;
        actions: Array<{ name: string; params: string[]; async: boolean }>;
        selectors: string[];
        persist: boolean;
      }>;
      persistence: { enabled: boolean; strategy: "localStorage" | "sessionStorage" | "indexedDB" | "cookies"; key: string };
      devtools: boolean;
      middleware: string[];
    };

    const content = await this.renderTemplate("state-management-spec", {
      projectId: context.projectId,
      storeName: input.storeName,
      library: input.library,
      slices: input.slices,
      persistence: input.persistence,
      devtools: input.devtools,
      middleware: input.middleware,
      timestamp: new Date().toISOString(),
      state: this.generateStateManagementSpec(input),
    });

    return this.createDeliverable(
      "state-management-spec",
      `state-management-${input.storeName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "state-management", library: input.library }
    );
  }

  /**
   * Cria especificação de roteamento/navegação
   */
  private async createRoutingSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      routerName: string;
      library: "react-router" | "vue-router" | "angular-router" | "next-router" | "svelte-routing";
      mode: "hash" | "history" | "memory";
      routes: Array<{
        path: string;
        component: string;
        name: string;
        children?: Array<{ path: string; component: string; name: string }>;
        guards: string[];
        lazy: boolean;
        preload: boolean;
      }>;
      navigation: { type: "declarative" | "programmatic" | "both"; historyApi: boolean };
      redirects: Array<{ from: string; to: string; permanent: boolean }>;
      notFound: { component: string; paths: string[] };
    };

    const content = await this.renderTemplate("routing-spec", {
      projectId: context.projectId,
      routerName: input.routerName,
      library: input.library,
      mode: input.mode,
      routes: input.routes,
      navigation: input.navigation,
      redirects: input.redirects,
      notFound: input.notFound,
      timestamp: new Date().toISOString(),
      routing: this.generateRoutingSpec(input),
    });

    return this.createDeliverable(
      "routing-spec",
      `routing-${input.routerName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "state-management", library: input.library }
    );
  }

  /**
   * Cria especificação de formulários
   */
  private async createFormSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      formName: string;
      purpose: "create" | "edit" | "search" | "login" | "signup" | "checkout" | "contact";
      library: "react-hook-form" | "formik" | "vee-validate" | "angular-forms" | "native";
      validation: { library: "zod" | "yup" | "joi" | "ajv" | "native"; schema: string };
      fields: Array<{
        name: string;
        label: string;
        type: "text" | "email" | "password" | "number" | "date" | "select" | "multiselect" | "checkbox" | "radio" | "textarea" | "file";
        required: boolean;
        placeholder?: string;
        options?: Array<{ label: string; value: string }>;
        validationRules: string[];
        dependencies: string[];
      }>;
      submission: { method: string; endpoint: string; successHandler: string; errorHandler: string };
      layout: { columns: number; grouping: string[]; responsive: boolean };
    };

    const content = await this.renderTemplate("form-spec", {
      projectId: context.projectId,
      formName: input.formName,
      purpose: input.purpose,
      library: input.library,
      validation: input.validation,
      fields: input.fields,
      submission: input.submission,
      layout: input.layout,
      timestamp: new Date().toISOString(),
      form: this.generateFormSpec(input),
    });

    return this.createDeliverable(
      "form-spec",
      `form-${input.formName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "frontend-development", library: input.library }
    );
  }

  /**
   * Cria especificação de integração com APIs (frontend side)
   */
  private async createApiIntegrationSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      integrationName: string;
      baseUrl: string;
      protocol: "rest" | "graphql" | "websocket" | "sse";
      client: "axios" | "fetch" | "urql" | "apollo" | "swr" | "react-query" | "vue-use";
      authentication: { type: "none" | "bearer" | "api-key" | "oauth2" | "cookie"; header: string; storage: string };
      endpoints: Array<{
        name: string;
        method: string;
        path: string;
        requestSchema: string;
        responseSchema: string;
        timeout: string;
        retries: number;
        cache: { enabled: boolean; ttl: string; strategy: "stale-while-revalidate" | "cache-first" | "network-first" };
      }>;
      errorHandling: { global: boolean; retryOn: number[]; fallback: string };
      loading: { states: string[]; skeletons: boolean; optimistic: boolean };
    };

    const content = await this.renderTemplate("api-integration-spec", {
      projectId: context.projectId,
      integrationName: input.integrationName,
      baseUrl: input.baseUrl,
      protocol: input.protocol,
      client: input.client,
      authentication: input.authentication,
      endpoints: input.endpoints,
      errorHandling: input.errorHandling,
      loading: input.loading,
      timestamp: new Date().toISOString(),
      integration: this.generateApiIntegrationSpec(input),
    });

    return this.createDeliverable(
      "api-integration-spec",
      `api-integration-${input.integrationName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "frontend-development", client: input.client }
    );
  }

  /**
   * Cria especificação de performance frontend
   */
  private async createFrontendPerformanceSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      coreWebVitals: { lcp: number; cls: number; fid: number; inp: number };
      bundle: { maxSize: string; codeSplitting: boolean; lazyLoading: boolean; treeShaking: boolean };
      images: { optimization: boolean; formats: string[]; lazyLoading: boolean; responsive: boolean };
      fonts: { strategy: "system" | "google" | "custom" | "variable"; preload: boolean; swap: boolean };
      caching: { strategy: "cache-first" | "network-first" | "stale-while-revalidate"; ttl: string; precache: string[] };
      monitoring: { enabled: boolean; provider: string; thresholds: Record<string, number> };
    };

    const content = await this.renderTemplate("frontend-performance-spec", {
      projectId: context.projectId,
      specName: input.specName,
      coreWebVitals: input.coreWebVitals,
      bundle: input.bundle,
      images: input.images,
      fonts: input.fonts,
      caching: input.caching,
      monitoring: input.monitoring,
      timestamp: new Date().toISOString(),
      performance: this.generateFrontendPerformanceSpec(input),
    });

    return this.createDeliverable(
      "frontend-performance-spec",
      `frontend-performance-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "frontend-development" }
    );
  }

  /**
   * Cria especificação de implementação de acessibilidade
   */
  private async createAccessibilityImplementationSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      wcagLevel: "A" | "AA" | "AAA";
      semanticHtml: { enabled: boolean; landmarks: string[]; headingStructure: boolean };
      aria: { labels: Record<string, string>; descriptions: Record<string, string>; liveRegions: string[] };
      keyboard: { navigation: boolean; focusTrap: boolean; skipLinks: boolean; focusOrder: number[] };
      color: { contrastRatio: number; colorBlindSafe: boolean; notColorOnly: boolean };
      focus: { visibleIndicator: boolean; indicatorColor: string; indicatorWidth: number };
      screenReader: { enabled: boolean; announcements: string[]; landmarkRoles: string[] };
      testing: { axe: boolean; lighthouse: boolean; manual: boolean; users: boolean };
    };

    const content = await this.renderTemplate("accessibility-implementation-spec", {
      projectId: context.projectId,
      specName: input.specName,
      wcagLevel: input.wcagLevel,
      semanticHtml: input.semanticHtml,
      aria: input.aria,
      keyboard: input.keyboard,
      color: input.color,
      focus: input.focus,
      screenReader: input.screenReader,
      testing: input.testing,
      timestamp: new Date().toISOString(),
      accessibility: this.generateAccessibilityImplementationSpec(input),
    });

    return this.createDeliverable(
      "accessibility-implementation-spec",
      `accessibility-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "ui-implementation", wcagLevel: input.wcagLevel }
    );
  }

  /**
   * Cria especificação de testes frontend
   */
  private async createFrontendTestingSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      specName: string;
      framework: "vitest" | "jest" | "mocha" | "jasmine";
      testingLibrary: "react-testing-library" | "vue-test-utils" | "angular-testing" | "svelte-testing";
      e2e: { enabled: boolean; tool: "playwright" | "cypress"; browsers: string[] };
      unit: { coverageThreshold: number; mockStrategy: string; testPerComponent: boolean };
      integration: { enabled: boolean; scenarios: string[]; apiMocking: boolean };
      snapshot: { enabled: boolean; updateStrategy: string };
      accessibility: { axe: boolean; wcagLevel: string };
      performance: { lighthouse: boolean; bundleSize: boolean };
    };

    const content = await this.renderTemplate("frontend-testing-spec", {
      projectId: context.projectId,
      specName: input.specName,
      framework: input.framework,
      testingLibrary: input.testingLibrary,
      e2e: input.e2e,
      unit: input.unit,
      integration: input.integration,
      snapshot: input.snapshot,
      accessibility: input.accessibility,
      performance: input.performance,
      timestamp: new Date().toISOString(),
      testing: this.generateFrontendTestingSpec(input),
    });

    return this.createDeliverable(
      "frontend-testing-spec",
      `frontend-testing-${input.specName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "frontend-development", framework: input.framework }
    );
  }

  /**
   * Cria especificação de configuração de build
   */
  private async createBuildConfigSpec(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      buildName: string;
      bundler: "vite" | "webpack" | "esbuild" | "rollup" | "parcel" | "next";
      entryPoints: string[];
      output: { path: string; filenamePattern: string; sourcemaps: boolean; minify: boolean };
      plugins: string[];
      env: { variables: Record<string, string>; validation: boolean };
      optimization: { codeSplitting: boolean; treeShaking: boolean; chunking: Record<string, string[]>; compression: boolean };
      devServer: { port: number; hotReload: boolean; proxy: Record<string, string>; openBrowser: boolean };
      buildSteps: string[];
    };

    const content = await this.renderTemplate("build-config-spec", {
      projectId: context.projectId,
      buildName: input.buildName,
      bundler: input.bundler,
      entryPoints: input.entryPoints,
      output: input.output,
      plugins: input.plugins,
      env: input.env,
      optimization: input.optimization,
      devServer: input.devServer,
      buildSteps: input.buildSteps,
      timestamp: new Date().toISOString(),
      build: this.generateBuildConfigSpec(input),
    });

    return this.createDeliverable(
      "build-config-spec",
      `build-config-${input.buildName.toLowerCase().replace(/\s+/g, "-")}-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "frontend-development", bundler: input.bundler }
    );
  }

  // ========== Ações Contextuais ==========

  /**
   * Revisa design de componente (contexto: review + component-design)
   */
  private async reviewComponentDesign(
    request: TaskRequest,
    context: ExecutionContext
  ): Promise<Deliverable> {
    const input = request.input as {
      reviewId: string;
      componentName: string;
      reviewer: string;
      designSource: string; // Figma link
      fidelity: { layout: boolean; colors: boolean; typography: boolean; spacing: boolean; components: boolean };
      issues: Array<{
        id: string;
        severity: "critical" | "high" | "medium" | "low";
        category: "layout" | "color" | "typography" | "spacing" | "component" | "accessibility";
        description: string;
        figmaReference: string;
        recommendation: string;
      }>;
      compliance: { designSystem: boolean; responsive: boolean; accessibility: boolean };
      recommendations: string[];
    };

    const content = await this.renderTemplate("component-design-review", {
      projectId: context.projectId,
      reviewId: input.reviewId,
      componentName: input.componentName,
      reviewer: input.reviewer,
      designSource: input.designSource,
      fidelity: input.fidelity,
      issues: input.issues,
      compliance: input.compliance,
      recommendations: input.recommendations,
      timestamp: new Date().toISOString(),
      review: this.generateComponentDesignReview(input),
    });

    return this.createDeliverable(
      "component-design-review",
      `component-design-review-${input.reviewId}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "ui-implementation", component: input.componentName }
    );
  }

  /**
   * Audita implementação frontend (contexto: audit + frontend-development)
   */
  private async auditFrontendImplementation(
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
        category: "code-quality" | "performance" | "accessibility" | "maintainability" | "reliability" | "bundle-size";
        description: string;
        file: string;
        line: number;
        component: string;
        recommendation: string;
        reference: string;
        status: "open" | "mitigated" | "accepted" | "false-positive";
      }>;
      summary: {
        totalFindings: number;
        bySeverity: Record<string, number>;
        byCategory: Record<string, number>;
        codeQualityScore: number;
        bundleSizeKb: number;
        lighthouseScore: number;
      };
    };

    const content = await this.renderTemplate("frontend-implementation-audit", {
      projectId: context.projectId,
      scope: input.scope,
      auditId: input.auditId,
      auditor: input.auditor,
      findings: input.findings,
      summary: input.summary,
      timestamp: new Date().toISOString(),
      audit: this.generateFrontendImplementationAudit(input),
    });

    return this.createDeliverable(
      "frontend-implementation-audit",
      `frontend-audit-${input.auditId}-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "frontend-development", auditor: input.auditor }
    );
  }

  // ========== Métodos de suporte (análise, validação, leitura, colaboração) ==========

  private async analyzeFrontendPerformance(request: TaskRequest, context: ExecutionContext): Promise<Deliverable> {
    const content = await this.renderTemplate("frontend-performance-spec", {
      projectId: context.projectId,
      specName: `frontend-performance-analysis-${Date.now()}`,
      coreWebVitals: { lcp: 0, cls: 0, fid: 0, inp: 0 },
      bundle: { maxSize: "", codeSplitting: false, lazyLoading: false, treeShaking: false },
      images: { optimization: false, formats: [], lazyLoading: false, responsive: false },
      fonts: { strategy: "system", preload: false, swap: false },
      caching: { strategy: "cache-first", ttl: "", precache: [] },
      monitoring: { enabled: false, provider: "", thresholds: {} },
      timestamp: new Date().toISOString(),
      performance: { analysis: "Análise de performance frontend executada", recommendations: [] },
    });
    return this.createDeliverable(
      "frontend-performance-spec",
      `frontend-performance-analysis-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "frontend-development" }
    );
  }

  private async analyzeUiImplementation(request: TaskRequest, context: ExecutionContext): Promise<Deliverable> {
    const content = await this.renderTemplate("layout-spec", {
      projectId: context.projectId,
      layoutName: "ui-implementation-analysis",
      type: "document",
      breakpoints: [],
      gridSystem: { columns: 12, gutter: "1rem", margin: "1rem" },
      components: [],
      navigation: { type: "top", sticky: false, items: [] },
      footer: { enabled: false, content: [], sticky: false },
      timestamp: new Date().toISOString(),
      layout: { analysis: "Análise de implementação de UI executada", recommendations: [] },
    });
    return this.createDeliverable(
      "layout-spec",
      `ui-implementation-analysis-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "ui-implementation" }
    );
  }

  private async analyzeStateManagement(request: TaskRequest, context: ExecutionContext): Promise<Deliverable> {
    const content = await this.renderTemplate("state-management-spec", {
      projectId: context.projectId,
      storeName: "state-management-analysis",
      library: "zustand",
      slices: [],
      persistence: { enabled: false, strategy: "localStorage", key: "" },
      devtools: false,
      middleware: [],
      timestamp: new Date().toISOString(),
      state: { analysis: "Análise de gerenciamento de estado executada", recommendations: [] },
    });
    return this.createDeliverable(
      "state-management-spec",
      `state-management-analysis-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "state-management" }
    );
  }

  private async validateCssPerformance(request: TaskRequest, context: ExecutionContext): Promise<Deliverable> {
    const content = await this.renderTemplate("frontend-performance-spec", {
      projectId: context.projectId,
      specName: `css-performance-validation-${Date.now()}`,
      coreWebVitals: { lcp: 0, cls: 0, fid: 0, inp: 0 },
      bundle: { maxSize: "", codeSplitting: false, lazyLoading: false, treeShaking: false },
      images: { optimization: false, formats: [], lazyLoading: false, responsive: false },
      fonts: { strategy: "system", preload: false, swap: false },
      caching: { strategy: "cache-first", ttl: "", precache: [] },
      monitoring: { enabled: false, provider: "", thresholds: {} },
      timestamp: new Date().toISOString(),
      performance: { validation: "Validação de performance CSS executada", recommendations: [] },
    });
    return this.createDeliverable(
      "frontend-performance-spec",
      `css-performance-validation-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "frontend-development" }
    );
  }

  private async validateFormSpec(request: TaskRequest, context: ExecutionContext): Promise<Deliverable> {
    const content = await this.renderTemplate("form-spec", {
      projectId: context.projectId,
      formName: "form-validation",
      purpose: "create",
      library: "react-hook-form",
      validation: { library: "zod", schema: "" },
      fields: [],
      submission: { method: "POST", endpoint: "", successHandler: "", errorHandler: "" },
      layout: { columns: 1, grouping: [], responsive: true },
      timestamp: new Date().toISOString(),
      form: { validation: "Validação de especificação de formulário executada", recommendations: [] },
    });
    return this.createDeliverable(
      "form-spec",
      `form-validation-${context.projectId}`,
      "markdown",
      content,
      { phase: "validation", domain: "state-management" }
    );
  }

  private async readCodeForImplementation(request: TaskRequest, context: ExecutionContext): Promise<Deliverable> {
    const content = `# Leitura de Código para Implementação Frontend\n\n**Projeto:** ${context.projectId}\n**Gerado em:** ${new Date().toISOString()}\n\nContexto de leitura para implementação frontend registrado.`;
    return this.createDeliverable(
      "collaboration-record",
      `read-code-frontend-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "frontend-development" }
    );
  }

  private async collaborate(request: TaskRequest, context: ExecutionContext): Promise<Deliverable> {
    const content = `# Colaboração Frontend Developer\n\n**Projeto:** ${context.projectId}\n**Gerado em:** ${new Date().toISOString()}\n\nRegistro de colaboração entre agentes para desenvolvimento frontend.`;
    return this.createDeliverable(
      "collaboration-record",
      `collaboration-frontend-${context.projectId}`,
      "markdown",
      content,
      { phase: "implementation", domain: "frontend-development" }
    );
  }

  // ========== Geradores de conteúdo (placeholders para templates Handlebars) ==========

  private generateComponentSpec(input: unknown): string {
    return `Especificação de componente: ${(input as { componentName?: string }).componentName || "N/A"}`;
  }

  private generatePageSpec(input: unknown): string {
    return `Especificação de página: ${(input as { pageName?: string }).pageName || "N/A"}`;
  }

  private generateLayoutSpec(input: unknown): string {
    return `Especificação de layout: ${(input as { layoutName?: string }).layoutName || "N/A"}`;
  }

  private generateDesignTokensImplementation(input: unknown): string {
    return `Implementação de design tokens: ${(input as { tokensetName?: string }).tokensetName || "N/A"}`;
  }

  private generateStateManagementSpec(input: unknown): string {
    return `Especificação de gerenciamento de estado: ${(input as { storeName?: string }).storeName || "N/A"}`;
  }

  private generateRoutingSpec(input: unknown): string {
    return `Especificação de roteamento: ${(input as { routerName?: string }).routerName || "N/A"}`;
  }

  private generateFormSpec(input: unknown): string {
    return `Especificação de formulário: ${(input as { formName?: string }).formName || "N/A"}`;
  }

  private generateApiIntegrationSpec(input: unknown): string {
    return `Especificação de integração com API: ${(input as { integrationName?: string }).integrationName || "N/A"}`;
  }

  private generateFrontendPerformanceSpec(input: unknown): string {
    return `Especificação de performance frontend: ${(input as { specName?: string }).specName || "N/A"}`;
  }

  private generateAccessibilityImplementationSpec(input: unknown): string {
    return `Especificação de acessibilidade: ${(input as { specName?: string }).specName || "N/A"}`;
  }

  private generateFrontendTestingSpec(input: unknown): string {
    return `Especificação de testes frontend: ${(input as { specName?: string }).specName || "N/A"}`;
  }

  private generateBuildConfigSpec(input: unknown): string {
    return `Especificação de build: ${(input as { buildName?: string }).buildName || "N/A"}`;
  }

  private generateComponentDesignReview(input: unknown): string {
    return `Revisão de design de componente: ${(input as { componentName?: string }).componentName || "N/A"}`;
  }

  private generateFrontendImplementationAudit(input: unknown): string {
    return `Auditoria de implementação frontend: ${(input as { auditId?: string }).auditId || "N/A"}`;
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
    return `# ${templateName}\n\nProjeto: ${data["projectId"]}\nTimestamp: ${data["timestamp"]}\n\n---\n\nConteúdo gerado automaticamente pelo Frontend Developer Agent.\nTemplate: ${templateName}\n\n\`\`\`json\n${JSON.stringify(data, null, 2)}\n\`\`\``;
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
 * Factory function para criar o Frontend Developer Agent
 */
export function createFrontendDeveloperAgent(): FrontendDeveloperAgent {
  return new FrontendDeveloperAgent();
}
