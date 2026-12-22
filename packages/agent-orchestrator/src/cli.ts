/**
 * CLI do Orquestrador da Software Factory
 *
 * Uso:
 *   node dist/cli.js --request "Crie um app de finanças pessoais"
 *   node dist/cli.js --request "..." --project-name "Minhas Finanças" --dry-run
 */

import { runOrchestration, Orchestrator } from "./orchestrator";

function parseArgs(argv: string[]): Record<string, string> {
  const args: Record<string, string> = {};
  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("--")) {
        args[key] = next;
        i++;
      } else {
        args[key] = "true";
      }
    }
  }
  return args;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv);

  const userRequest = args["request"] || args["r"];
  if (!userRequest) {
    console.error("Uso: node dist/cli.js --request '<sua requisição>' [--project-name '<nome>'] [--dry-run]");
    process.exit(1);
  }

  const opts = {
    projectName: args["project-name"] || args["n"],
    dryRun: args["dry-run"] === "true",
    storageDir: args["storage-dir"],
  };

  console.log(`🏭 Software Factory - Orquestrador`);
  console.log(`📋 Requisição: ${userRequest}`);
  console.log(`🧪 Modo: ${opts.dryRun ? "DRY-RUN (simulado)" : "REAL"}`);
  console.log("");

  try {
    const summary = await runOrchestration(userRequest, opts);

    console.log("");
    console.log("✅ Orquestração concluída!");
    console.log(`📁 Projeto: ${summary.projectId}`);
    console.log(`📊 Etapas: ${summary.completedSteps}/${summary.totalSteps} concluídas`);
    console.log(`📦 Deliverables: ${summary.totalDeliverables}`);
    console.log(`👥 Agentes usados: ${summary.agentsUsed.join(", ")}`);
    console.log(`⏱️  Tempo total: ${summary.totalExecutionTimeMs}ms`);
    console.log(`🎯 Status: ${summary.status}`);

    if (summary.status === "failed" || summary.status === "partial") {
      console.log(`⚠️  Etapas com falha: ${summary.failedSteps}`);
      process.exit(1);
    }
  } catch (err: unknown) {
    console.error("❌ Erro na orquestração:", err);
    process.exit(1);
  }
}

main();
