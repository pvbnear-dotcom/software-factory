/**
 * BaseFlow - Classe base para definições de fluxo de orquestração
 *
 * Um fluxo define a sequência de etapas, quais agentes participam de cada uma,
 * se são sequenciais ou paralelas, e quais dependências existem entre etapas.
 */

import {
  AgentId,
  Domain,
  Action,
  ProjectPhase,
} from "@software-factory/agents-core";
import { FlowStep, FlowStepDefinition, StepMode } from "../types";

export abstract class BaseFlow {
  protected readonly steps: Map<FlowStep, FlowStepDefinition> = new Map();

  /**
   * Retorna todas as definições de etapa em ordem de execução
   * (respeitando dependências)
   */
  getOrderedSteps(): FlowStepDefinition[] {
    const result: FlowStepDefinition[] = [];
    const visited = new Set<FlowStep>();

    const visit = (stepId: FlowStep) => {
      if (visited.has(stepId)) return;
      const step = this.steps.get(stepId);
      if (!step) return;

      // Visitar dependências primeiro
      for (const dep of step.dependsOn) {
        visit(dep);
      }

      visited.add(stepId);
      result.push(step);
    };

    for (const stepId of this.steps.keys()) {
      visit(stepId);
    }

    return result;
  }

  /**
   * Retorna etapas que podem ser executadas em paralelo (mesmo nível)
   */
  getParallelGroups(): FlowStepDefinition[][] {
    const ordered = this.getOrderedSteps();
    const groups: FlowStepDefinition[][] = [];
    const assigned = new Set<FlowStep>();

    // Agrupa etapas por nível de dependência
    let remaining = [...ordered];
    while (remaining.length > 0) {
      const currentGroup: FlowStepDefinition[] = [];
      const nextRemaining: FlowStepDefinition[] = [];

      for (const step of remaining) {
        const depsSatisfied = step.dependsOn.every((d) => assigned.has(d));
        if (depsSatisfied) {
          currentGroup.push(step);
          assigned.add(step.id);
        } else {
          nextRemaining.push(step);
        }
      }

      if (currentGroup.length === 0) {
        // Evita loop infinito se houver dependência circular
        break;
      }

      groups.push(currentGroup);
      remaining = nextRemaining;
    }

    return groups;
  }

  getStep(stepId: FlowStep): FlowStepDefinition | undefined {
    return this.steps.get(stepId);
}

  hasStep(stepId: FlowStep): boolean {
    return this.steps.has(stepId);
}

  getAllSteps(): FlowStepDefinition[] {
    return Array.from(this.steps.values());
  }

  protected registerStep(step: FlowStepDefinition): void {
    this.steps.set(step.id, step);
  }
}
