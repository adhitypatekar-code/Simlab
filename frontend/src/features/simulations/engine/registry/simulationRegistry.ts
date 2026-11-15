import { SimulationDefinition } from '../types/simulation';
import { ArrayState } from '../types/states';
import { BubbleSortExecutor, SortingMetrics } from '../executors/BubbleSortExecutor';

export const BUBBLE_SORT_DEFINITION: SimulationDefinition<number[], ArrayState, SortingMetrics> = {
  id: 'bubble-sort',
  slug: 'bubble-sort',
  title: 'Bubble Sort Algorithm',
  subject: 'Data Structures & Algorithms',
  subjectId: 'dsa',
  category: 'Sorting Algorithms',
  difficulty: 'Beginner',
  visualizationType: 'array',
  defaultInput: [5, 3, 8, 1, 2],
  description:
    'Step through adjacent element comparisons and swaps as larger items "bubble" up to their sorted terminal positions.',
  complexity: {
    timeBest: 'O(n) with early break',
    timeAverage: 'O(n²)',
    timeWorst: 'O(n²)',
    spaceComplexity: 'O(1) auxiliary',
  },
  learningObjectives: [
    'Understand pairwise adjacent comparison mechanics.',
    'Trace how the maximum element in each pass settles at the rightmost boundary.',
    'Observe early termination optimization using the swap flag.',
    'Connect empirical swap and comparison metrics with O(n²) theoretical bounds.',
  ],
  pseudocode: [
    { lineNumber: 1, code: 'procedure bubbleSort(A : list of sortable items)', indent: 0 },
    { lineNumber: 2, code: 'n := length(A)', indent: 1 },
    { lineNumber: 3, code: 'for i := 0 to n - 2 do', indent: 1 },
    { lineNumber: 4, code: 'swapped := false', indent: 2 },
    { lineNumber: 5, code: 'for j := 0 to n - i - 2 do', indent: 2 },
    { lineNumber: 6, code: 'if A[j] > A[j+1] then', indent: 3 },
    { lineNumber: 7, code: 'swap(A[j], A[j+1])', indent: 4 },
    { lineNumber: 8, code: 'swapped := true', indent: 4 },
    { lineNumber: 9, code: 'if not swapped then break', indent: 2 },
    { lineNumber: 10, code: 'return A', indent: 1 },
  ],
  executor: new BubbleSortExecutor(),
};

/**
 * Registry storing all registered simulation definitions.
 */
class SimulationRegistry {
  private registry: Map<string, SimulationDefinition<any, any, any>> = new Map();

  constructor() {
    this.register(BUBBLE_SORT_DEFINITION);
  }

  public register<TInput, TState, TMetrics>(
    definition: SimulationDefinition<TInput, TState, TMetrics>,
  ): void {
    this.registry.set(definition.id, definition);
    this.registry.set(definition.slug, definition);
  }

  public get<TInput = any, TState = any, TMetrics = any>(
    idOrSlug: string,
  ): SimulationDefinition<TInput, TState, TMetrics> | undefined {
    return this.registry.get(idOrSlug);
  }

  public has(idOrSlug: string): boolean {
    return this.registry.has(idOrSlug);
  }

  public getAll(): SimulationDefinition<any, any, any>[] {
    // Unique definitions
    const unique = new Map<string, SimulationDefinition<any, any, any>>();
    for (const def of this.registry.values()) {
      unique.set(def.id, def);
    }
    return Array.from(unique.values());
  }
}

export const simulationRegistry = new SimulationRegistry();

