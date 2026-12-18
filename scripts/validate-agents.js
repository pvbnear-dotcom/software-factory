#!/usr/bin/env node
/**
 * Script de Validação de Integridade dos Agentes
 * Verifica consistência de configurações, travas de competência e templates
 */

const fs = require("fs");
const path = require("path");
const { sync: globSync } = require("glob");

const AGENTS_DIR = path.join(__dirname, "..", "packages");
const CORE_DIR = path.join(AGENTS_DIR, "agents-core");

const colors = {
  reset: "\x1b[0m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
  gray: "\x1b[90m",
};

function log(level, message) {
  const prefix = {
    info: `${colors.blue}[INFO]${colors.reset}`,
    warn: `${colors.yellow}[WARN]${colors.reset}`,
    error: `${colors.red}[ERROR]${colors.reset}`,
    success: `${colors.green}[OK]${colors.reset}`,
    debug: `${colors.gray}[DEBUG]${colors.reset}`,
  }[level];
  console.log(`${prefix} ${message}`);
}

async function validateAgents() {
  let hasErrors = false;
  let warnings = 0;

  log("info", "Iniciando validação dos agentes da Software Factory...\n");

  // 1. Descobrir agentes
  const agentDirs = globSync("agent-*", { cwd: AGENTS_DIR, onlyDirectories: true });
  log("info", `Agentes encontrados: ${agentDirs.join(", ")}`);

  // 2. Carregar tipos do core (simulado - em produção importaria do pacote compilado)
  const coreTypes = loadCoreTypes();

  // 3. Validar cada agente
  for (const agentDir of agentDirs) {
    const agentPath = path.join(AGENTS_DIR, agentDir);
    const agentErrors = await validateAgent(agentDir, agentPath, coreTypes);
    hasErrors = hasErrors || agentErrors.hasErrors;
    warnings += agentErrors.warnings;
  }

  // 4. Validar cruzado (domínios sobrepostos, etc.)
  const crossErrors = await validateCrossAgent(agentDirs);
  hasErrors = hasErrors || crossErrors.hasErrors;
  warnings += crossErrors.warnings;

  // 5. Validar templates
  const templateErrors = await validateTemplates(agentDirs);
  hasErrors = hasErrors || templateErrors.hasErrors;
  warnings += templateErrors.warnings;

  // Resumo
  console.log("\n" + "=".repeat(60));
  if (hasErrors) {
    log("error", "❌ VALIDAÇÃO FALHOU - Erros encontrados");
    process.exit(1);
  } else if (warnings > 0) {
    log("warn", `⚠️ VALIDAÇÃO PASSOU com ${warnings} avisos`);
    process.exit(0);
  } else {
    log("success", "✅ VALIDAÇÃO PASSOU - Todos os agentes íntegros");
    process.exit(0);
  }
}

function loadCoreTypes() {
  // Em produção, importaria do @software-factory/agents-core compilado
  // Aqui simulamos os tipos essenciais para validação
  return {
    domains: [
      "ux-research", "ui-design", "design-system", "accessibility", "usability-testing", "design-tokens",
      "system-architecture", "tech-stack-selection", "code-standards", "adr", "performance-engineering",
      "security-engineering", "testing-strategy", "ci-cd", "technical-debt",
      "product-strategy", "requirements-engineering", "backlog-management", "stakeholder-management",
      "metrics-kpis", "roadmap-planning",
      "infrastructure", "deployment", "monitoring", "incident-response",
      "test-planning", "test-automation", "quality-gates",
      "threat-modeling", "vulnerability-assessment", "compliance",
      "backend-development", "frontend-development", "api-development", "database-design",
    ],
    actions: [
      "research", "analyze", "audit", "interview", "design", "specify", "wireframe", "prototype",
      "create-design-tokens", "define-component-spec", "architect", "define-stack", "write-adr",
      "define-coding-standards", "define-testing-strategy", "configure-pipeline", "model-threats",
      "write-code", "refactor", "implement-api", "implement-ui", "write-tests", "configure-infrastructure",
      "prioritize", "plan-roadmap", "define-kpis", "manage-stakeholders",
      "review", "validate", "test", "security-scan", "handoff", "clarify", "collaborate", "report",
      "design-visual", "define-colors", "define-typography", "create-wireframes",
      "user-research", "define-personas", "write-ux-copy", "create-mockups",
      "define-design-tokens", "define-database-schema", "define-api-contracts",
      "implement-business-logic", "manage-infrastructure", "prioritize-backlog",
      "read-code", "review-rfc",
    ],
    agentIds: [
      "ux-designer", "tech-lead", "product-manager", "devops", "qa", "security",
      "backend-developer", "frontend-developer",
    ],
  };
}

async function validateAgent(agentName, agentPath, coreTypes) {
  let hasErrors = false;
  let warnings = 0;

  log("info", `\n📦 Validando agente: ${agentName}`);

  // 1. Verificar agent.config.json
  const configPath = path.join(agentPath, "agent.config.json");
  if (!fs.existsSync(configPath)) {
    log("error", `  agent.config.json não encontrado`);
    hasErrors = true;
  } else {
    try {
      const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
      const configErrors = validateAgentConfig(agentName, config, coreTypes);
      hasErrors = hasErrors || configErrors.hasErrors;
      warnings += configErrors.warnings;
    } catch (e) {
      log("error", `  agent.config.json inválido: ${e.message}`);
      hasErrors = true;
    }
  }

  // 2. Verificar estrutura de pastas
  const requiredDirs = ["src", "src/templates"];
  for (const dir of requiredDirs) {
    const dirPath = path.join(agentPath, dir);
    if (!fs.existsSync(dirPath)) {
      log("warn", `  Diretório opcional não encontrado: ${dir}`);
      warnings++;
    }
  }

  // 3. Verificar agent.ts principal
  const agentTsPath = path.join(agentPath, "src", "agent.ts");
  if (!fs.existsSync(agentTsPath)) {
    log("warn", `  src/agent.ts não encontrado (pode estar em outro local)`);
    warnings++;
  } else {
    const agentTsContent = fs.readFileSync(agentTsPath, "utf-8");
    if (!agentTsContent.includes("buildCompetenceGuard")) {
      log("warn", `  buildCompetenceGuard não encontrado em agent.ts`);
      warnings++;
    }
  }

  // 4. Verificar package.json
  const pkgPath = path.join(agentPath, "package.json");
  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));
    if (!pkg.dependencies?.["@software-factory/agents-core"]) {
      log("warn", `  Dependência @software-factory/agents-core não declarada`);
      warnings++;
    }
    if (pkg.name !== `@software-factory/${agentName}`) {
      log("warn", `  Nome do package não segue convenção: esperado @software-factory/${agentName}, encontrado ${pkg.name}`);
      warnings++;
    }
  }

  return { hasErrors, warnings };
}

function validateAgentConfig(agentName, config, coreTypes) {
  let hasErrors = false;
  let warnings = 0;

  // Campos obrigatórios
  const requiredFields = [
    "agentId", "name", "version", "description",
    "allowedDomains", "forbiddenActions",
    "contextualPermissions", "softRedirects",
    "deliverableTemplates", "requiredApprovals",
  ];

  for (const field of requiredFields) {
    if (!(field in config)) {
      log("error", `  Campo obrigatório ausente: ${field}`);
      hasErrors = true;
    }
  }

  // Validar agentId corresponde ao nome da pasta
  if (config.agentId !== agentName.replace("agent-", "")) {
    log("error", `  agentId (${config.agentId}) não corresponde ao nome da pasta (${agentName})`);
    hasErrors = true;
  }

  // Validar allowedDomains
  if (config.allowedDomains) {
    for (const domain of config.allowedDomains) {
      if (!coreTypes.domains.includes(domain)) {
        log("warn", `  Domínio desconhecido em allowedDomains: ${domain}`);
        warnings++;
      }
    }
    if (config.allowedDomains.length === 0) {
      log("warn", `  allowedDomains está vazio`);
      warnings++;
    }
  }

  // Validar forbiddenActions
  if (config.forbiddenActions) {
    for (const action of config.forbiddenActions) {
      if (!coreTypes.actions.includes(action)) {
        log("warn", `  Ação desconhecida em forbiddenActions: ${action}`);
        warnings++;
      }
    }
  }

  // Validar contextualPermissions
  if (config.contextualPermissions) {
    for (const perm of config.contextualPermissions) {
      if (!perm.id || !perm.condition || !perm.constraints || !perm.description) {
        log("error", `  Permissão contextual incompleta: ${perm.id || "sem id"}`);
        hasErrors = true;
      }
      // Validar sintaxe da condição (básico)
      try {
        new Function("action", "context", `return ${perm.condition};`);
      } catch {
        log("warn", `  Condição pode ter erro de sintaxe: ${perm.condition}`);
        warnings++;
      }
    }
  }

  // Validar softRedirects
  if (config.softRedirects) {
    for (const [key, targetAgent] of Object.entries(config.softRedirects)) {
      if (!coreTypes.agentIds.includes(targetAgent)) {
        log("warn", `  Agente de redirecionamento desconhecido: ${targetAgent} (em ${key})`);
        warnings++;
      }
    }
  }

  // Validar deliverableTemplates
  if (config.deliverableTemplates) {
    for (const template of config.deliverableTemplates) {
      const templatesDir = path.join(__dirname, "..", "packages", agentName, "src", "templates");
      // Buscar arquivo com qualquer extensão
      const existingTemplates = globSync("*", { cwd: templatesDir, nodir: true });
      const found = existingTemplates.some(t => {
        const baseName = path.basename(t, path.extname(t));
        return baseName === template || t === template;
      });
      if (!found) {
        log("warn", `  Template referenciado não encontrado: ${template} (procurado em ${templatesDir})`);
        warnings++;
      }
    }
  }

  // Validar requiredApprovals
  if (config.requiredApprovals) {
    for (const [deliverable, agents] of Object.entries(config.requiredApprovals)) {
      for (const agent of agents) {
        if (!coreTypes.agentIds.includes(agent)) {
          log("warn", `  Agente aprovador desconhecido: ${agent} (para ${deliverable})`);
          warnings++;
        }
      }
    }
  }

  // Verificar conflitos: domínio permitido mas ação proibida que requer esse domínio
  const guardedActions = [
    "write-code", "implement-api", "implement-ui", "configure-infrastructure",
    "define-stack", "architect", "write-adr", "configure-pipeline", "model-threats",
    "define-coding-standards", "define-testing-strategy",
  ];

  for (const domain of config.allowedDomains || []) {
    for (const action of config.forbiddenActions || []) {
      if (guardedActions.includes(action)) {
        log("warn", `  Ação guardada '${action}' proibida mas domínio '${domain}' permitido - pode ser intencional`);
        warnings++;
      }
    }
  }

  // Verificar model config
  if (config.model) {
    if (!config.model.provider || !config.model.model) {
      log("warn", `  Configuração de modelo incompleta`);
      warnings++;
    }
  }

  // Verificar systemPrompt
  if (!config.systemPrompt || config.systemPrompt.length < 50) {
    log("warn", `  systemPrompt ausente ou muito curto`);
    warnings++;
  }

  // Verificar permissões de arquivo
  if (config.permissions) {
    if (config.permissions.allow && config.permissions.deny) {
      // Verificar se allow e deny não se contradizem diretamente
      for (const allow of config.permissions.allow) {
        for (const deny of config.permissions.deny) {
          if (minimatch(allow, deny) || minimatch(deny, allow)) {
            log("warn", `  Permissão allow/deny pode conflitar: ${allow} vs ${deny}`);
            warnings++;
          }
        }
      }
    }
  }

  return { hasErrors, warnings };
}

function minimatch(pattern, string) {
  // Simple glob matching for validation
  const regex = new RegExp("^" + pattern.replace(/\*/g, ".*").replace(/\?/g, ".") + "$");
  return regex.test(string);
}

async function validateCrossAgent(agentDirs) {
  let hasErrors = false;
  let warnings = 0;

  log("info", "\n🔗 Validando consistência entre agentes...");

  // Carregar todas configs
  const configs = {};
  for (const agentDir of agentDirs) {
    const configPath = path.join(__dirname, "..", "packages", agentDir, "agent.config.json");
    if (fs.existsSync(configPath)) {
      const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
      // Usar agentId como chave para validação cruzada
      configs[config.agentId] = { ...config, dirName: agentDir };
    }
  }

  // 1. Verificar domínios sobrepostos sem regra de colaboração
  const domainToAgents = {};
  for (const [agentName, config] of Object.entries(configs)) {
    for (const domain of config.allowedDomains || []) {
      if (!domainToAgents[domain]) domainToAgents[domain] = [];
      domainToAgents[domain].push(agentName);
    }
  }

  for (const [domain, agents] of Object.entries(domainToAgents)) {
    if (agents.length > 1) {
      // Verificar se há permissão contextual de colaboração
      let hasCollab = false;
      for (const agent of agents) {
        const config = configs[agent];
        for (const perm of config.contextualPermissions || []) {
          if (perm.condition.includes(domain) || perm.description.toLowerCase().includes("collab")) {
            hasCollab = true;
            break;
          }
        }
      }
      if (!hasCollab) {
        log("warn", `  Domínio '${domain}' compartilhado por ${agents.join(", ")} sem regra explícita de colaboração`);
        warnings++;
      }
    }
  }

  // 2. Verificar se todo domínio tem pelo menos um agente dono
  const coreDomains = [
    "ux-research", "ui-design", "design-system", "accessibility", "usability-testing", "design-tokens",
    "system-architecture", "tech-stack-selection", "code-standards", "adr", "performance-engineering",
    "security-engineering", "testing-strategy", "ci-cd", "technical-debt",
  ];

  for (const domain of coreDomains) {
    const owners = domainToAgents[domain] || [];
    if (owners.length === 0) {
      log("warn", `  Domínio '${domain}' não tem agente dono (owner)`);
      warnings++;
    }
  }

  // 3. Verificar ações guardadas têm dono claro
  const guardedActions = [
    "write-code", "implement-api", "implement-ui", "configure-infrastructure",
    "define-stack", "architect", "write-adr", "configure-pipeline", "model-threats",
    "define-coding-standards", "define-testing-strategy",
  ];

  for (const action of guardedActions) {
    let hasOwner = false;
    for (const [agentName, config] of Object.entries(configs)) {
      if (!config.forbiddenActions?.includes(action)) {
        // Este agente PODE executar esta ação
        hasOwner = true;
        break;
      }
    }
    if (!hasOwner) {
      log("warn", `  Ação guardada '${action}' não tem agente permitido (todos proíbem)`);
      warnings++;
    }
  }

  return { hasErrors, warnings };
}

async function validateTemplates(agentDirs) {
  let hasErrors = false;
  let warnings = 0;

  log("info", "\n📄 Validando templates...");

  for (const agentDir of agentDirs) {
    const templatesDir = path.join(__dirname, "..", "packages", agentDir, "src", "templates");
    if (!fs.existsSync(templatesDir)) {
      log("debug", `  ${agentDir}: sem diretório de templates`);
      continue;
    }

    // Buscar todos os arquivos de template (não apenas .md)
    const templates = globSync("*", { cwd: templatesDir, nodir: true });
    log("debug", `  ${agentDir}: ${templates.length} templates encontrados`);

    for (const template of templates) {
      const templatePath = path.join(templatesDir, template);
      const content = fs.readFileSync(templatePath, "utf-8");

      // Verificar placeholders básicos
      if (!content.includes("{{")) {
        log("warn", `  ${agentDir}/${template}: sem placeholders Handlebars ({{...}})`);
        warnings++;
      }

      // Verificar frontmatter básico (para markdown)
      if (template.endsWith(".md") && !content.startsWith("# ")) {
        log("warn", `  ${agentDir}/${template}: não começa com heading nível 1`);
        warnings++;
      }

      // Verificar se tem metadata básica
      const hasProjectId = content.includes("{{projectId}}") || content.includes("projectId");
      const hasTimestamp = content.includes("{{timestamp}}") || content.includes("timestamp");
      if (!hasProjectId || !hasTimestamp) {
        log("debug", `  ${agentDir}/${template}: pode estar faltando projectId/timestamp`);
      }
    }
  }

  return { hasErrors, warnings };
}

// Executar
validateAgents().catch((err) => {
  log("error", `Erro fatal: ${err.message}`);
  console.error(err);
  process.exit(1);
});