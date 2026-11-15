import { SimulationExecutor } from '../types/simulation';
import { SimulationStep } from '../types/step';
import { ArrayState } from '../types/states';

export interface SortingMetrics {
  comparisons: number;
  swaps: number;
  arrayAccesses: number;
  passesCompleted: number;
}

export class BubbleSortExecutor implements SimulationExecutor<number[], ArrayState, SortingMetrics> {
  public readonly simulationId = 'bubble-sort';
  public readonly maxInputSize = 15;

  public validateInput(input: number[]): { isValid: boolean; error?: string } {
    if (!Array.isArray(input)) {
      return { isValid: false, error: 'Input must be a valid array of numbers.' };
    }
    if (input.some((n) => typeof n !== 'number' || isNaN(n))) {
      return { isValid: false, error: 'Array elements must be valid numbers.' };
    }
    if (input.length > this.maxInputSize) {
      return {
        isValid: false,
        error: `Input size exceeds maximum display capacity of ${this.maxInputSize} items.`,
      };
    }
    return { isValid: true };
  }

  public execute(input: number[]): SimulationStep<ArrayState, SortingMetrics>[] {
    const steps: SimulationStep<ArrayState, SortingMetrics>[] = [];
    const array = [...input];
    const n = array.length;

    let comparisons = 0;
    let swaps = 0;
    let arrayAccesses = 0;
    let stepNumber = 0;
    const sortedIndices: number[] = [];

    // Helper to push a step
    const recordStep = (
      state: ArrayState,
      operation: string,
      explanation: string,
      pseudocodeLine: number,
      status: 'running' | 'completed' = 'running',
    ) => {
      steps.push({
        stepNumber: stepNumber++,
        state: {
          ...state,
          array: [...state.array],
          sortedIndices: [...state.sortedIndices],
        },
        operation,
        explanation,
        pseudocodeLine,
        metrics: {
          comparisons,
          swaps,
          arrayAccesses,
          passesCompleted: sortedIndices.length,
        },
        status,
      });
    };

    // Step 0: Initial State
    recordStep(
      {
        type: 'array',
        array: [...array],
        sortedIndices: [],
      },
      'INITIALIZE',
      n === 0
        ? 'The input array is empty. Sorting is trivial.'
        : n === 1
        ? `Array contains a single element (${array[0]}). Already sorted by definition.`
        : `Initialized array with ${n} elements. Preparing outer comparison passes.`,
      1,
      n <= 1 ? 'completed' : 'running',
    );

    // Edge case: Empty or single element
    if (n <= 1) {
      if (n === 1) {
        sortedIndices.push(0);
        steps[0].state.sortedIndices = [0];
        steps[0].status = 'completed';
      }
      return steps;
    }

    // Outer Loop: Passes
    for (let i = 0; i < n - 1; i++) {
      let passSwapped = false;

      recordStep(
        {
          type: 'array',
          array: [...array],
          sortedIndices: [...sortedIndices],
          activeIndices: [0, n - 1 - i],
        },
        `START_PASS_${i + 1}`,
        `Starting Pass ${i + 1} of ${n - 1}. Scanning unsorted subsegment [0..${n - 1 - i}].`,
        3,
      );

      // Inner Loop: Comparisons
      for (let j = 0; j < n - 1 - i; j++) {
        comparisons++;
        arrayAccesses += 2; // Reading array[j] and array[j+1]

        const leftVal = array[j];
        const rightVal = array[j + 1];

        // 1. Comparison Step
        recordStep(
          {
            type: 'array',
            array: [...array],
            comparingIndices: [j, j + 1],
            sortedIndices: [...sortedIndices],
          },
          'COMPARE',
          `Comparing A[${j}]=${leftVal} with A[${j + 1}]=${rightVal}.`,
          6,
        );

        if (leftVal > rightVal) {
          // 2. Swap Step
          swaps++;
          arrayAccesses += 2; // Writing array[j] and array[j+1]
          array[j] = rightVal;
          array[j + 1] = leftVal;
          passSwapped = true;

          recordStep(
            {
              type: 'array',
              array: [...array],
              swappingIndices: [j, j + 1],
              sortedIndices: [...sortedIndices],
            },
            'SWAP',
            `Since ${leftVal} > ${rightVal}, swapped A[${j}] and A[${j + 1}].`,
            7,
          );
        } else {
          // In order
          recordStep(
            {
              type: 'array',
              array: [...array],
              comparingIndices: [j, j + 1],
              sortedIndices: [...sortedIndices],
            },
            'MAINTAIN',
            `${leftVal} ≤ ${rightVal}. Elements are in correct relative order; no swap needed.`,
            6,
          );
        }
      }

      // Mark the end of the unsorted segment as sorted
      const newlySortedIndex = n - 1 - i;
      if (!sortedIndices.includes(newlySortedIndex)) {
        sortedIndices.push(newlySortedIndex);
      }

      recordStep(
        {
          type: 'array',
          array: [...array],
          sortedIndices: [...sortedIndices],
        },
        `END_PASS_${i + 1}`,
        `Pass ${i + 1} complete. Maximum remaining element (${array[newlySortedIndex]}) settled at index ${newlySortedIndex}.`,
        8,
      );

      // Early termination optimization
      if (!passSwapped) {
        // Mark all remaining unsorted indices as sorted
        for (let k = 0; k < n; k++) {
          if (!sortedIndices.includes(k)) {
            sortedIndices.push(k);
          }
        }
        recordStep(
          {
            type: 'array',
            array: [...array],
            sortedIndices: [...sortedIndices],
          },
          'EARLY_TERMINATION',
          `No swaps occurred during Pass ${i + 1}. Array is fully sorted early!`,
          9,
          'completed',
        );
        return steps;
      }
    }

    // Final element index 0 is also sorted
    if (!sortedIndices.includes(0)) {
      sortedIndices.push(0);
    }

    // Final Completion Step
    recordStep(
      {
        type: 'array',
        array: [...array],
        sortedIndices: [...sortedIndices],
      },
      'COMPLETE',
      `Bubble Sort completed successfully. All ${n} elements are sorted in ascending order [${array.join(', ')}]. Total comparisons: ${comparisons}, Total swaps: ${swaps}.`,
      10,
      'completed',
    );

    return steps;
  }
}

