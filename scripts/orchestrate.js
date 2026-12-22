#!/usr/bin/env node
/**
 * scripts/orchestrate.js
 *
 * Ponto de entrada para o Orquestrador da Software Factory.
 * Chamado pelo agente "Orquestrador de Software" do Opencode.
 *
 * Uso:
 *   node scripts/orchestrate.js "Crie um app de finanças pessoais"
 *   node scripts/orchestrate.js "Crie um app de finanças" --dry-run
 *   node scripts/orchestrate.js "Crie um app de finanças" --project-name "Minhas Finanças"
 */

const { runOrchestration } = require("../packages/agent-orchestrator/dist/index.js");

function parseArgs(argv) {
  const args = { request: "", dryRun: false, projectName: undefined };
  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      args.dryRun = true;
    } else if (arg === "--project-name" && argv[i + 1]) {
      args.projectName = argv[i + 1];
      i++;
    } else if (!arg.startsWith("--")) {
      args.request += (args.request ? " " : "") + arg;
    }
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv);

  if (!args.request) {
    console.log("\n🏭 Software Factory - Orquestrador");
    console.log("\nUso: node scripts/orchestrate.js \"sua requisição\"");
    console.log('\nExemplo: node scripts/orchestrate.js "crie um app de finanças pessoais"\n');
    process.exit(1);
  }

  console.log("\n🏭 Software Factory - Orquestrador");
  console.log("=".repeat(50));
  console.log(`📋 Requisição: ${args.request}`);
  if (args.projectName) console.log(`📁 Projeto: ${args.projectName}`);
  console.log(`🧪 Modo: ${args.dryRun ? "DRY-RUN (simulado)" : "REAL"}`);
  console.log("=".repeat(50));
  console.log("");

  try {
    const summary = await runOrchestration(args.request, {
      projectName: args.projectName,
      dryRun: args.dryRun,
    });

    console.log("");
    console.log("=".repeat(50));
    console.log("✅ Orquestração concluída!");
    console.log("=".repeat(50));
    console.log(`📊 Etapas: ${summary.completedSteps}/${summary.totalSteps} concluídas`);
    console.log(`📦 Deliverables: ${summary.totalDeliverables}`);
    console.log(`👥 Agentes envolvidos: ${summary.agentsUsed.join(", ")}`);
    console.log(`⏱️  Tempo total: ${summary.totalExecutionTimeMs}ms`);
    console.log(`🎯 Status: ${summary.status}`);
    console.log("=".repeat(50));

    if (summary.status === "failed" || summary.status === "partial") {
      console.log(`\n⚠️  ${summary.failedSteps} etapa(s) com falha.`);
      process.exit(1);
    }
  } catch (err) {
    console.error("\n❌ Erro na orquestração:");
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}

main();
