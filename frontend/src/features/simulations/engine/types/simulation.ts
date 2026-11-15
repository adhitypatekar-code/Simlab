import { SimulationStep } from './step';

export type VisualizationCategory =
  | 'array'
  | 'graph'
  | 'tree'
  | 'timeline'
  | 'memory'
  | 'network';

export interface ComplexityInfo {
  timeBest: string;
  timeAverage: string;
  timeWorst: string;
  spaceComplexity: string;
}

export interface PseudocodeLine {
  lineNumber: number;
  code: string;
  indent: number;
  explanation?: string;
}

/**
 * Interface that all deterministic algorithm executors must implement.
 * The executor executes the actual algorithm and produces an array of immutable steps.
 * It has zero dependencies on React or DOM rendering.
 */
export interface SimulationExecutor<TInput, TState, TMetrics = Record<string, number>> {
  readonly simulationId: string;
  execute(input: TInput): SimulationStep<TState, TMetrics>[];
  validateInput?(input: TInput): { isValid: boolean; error?: string };
}

/**
 * Complete definition of an interactive simulation.
 */
export interface SimulationDefinition<TInput, TState, TMetrics = Record<string, number>> {
  id: string;
  title: string;
  slug: string;
  subject: string;
  subjectId: 'dsa' | 'os' | 'oop' | 'cn';
  category: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  visualizationType: VisualizationCategory;
  defaultInput: TInput;
  complexity: ComplexityInfo;
  learningObjectives: string[];
  pseudocode: PseudocodeLine[];
  executor: SimulationExecutor<TInput, TState, TMetrics>;
}

