/**
 * Generic simulation step abstraction.
 * Every step represents an immutable snapshot of state during algorithm execution.
 */

export type StepStatus = 'running' | 'completed';

export interface SimulationStep<TState, TMetrics = Record<string, number>> {
  stepNumber: number;
  state: TState;
  operation: string;
  explanation: string;
  highlightedElements?: number[];
  pseudocodeLine?: number;
  metrics?: TMetrics;
  status: StepStatus;
}

