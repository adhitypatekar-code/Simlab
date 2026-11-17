import { SimulationExecutor } from '../types/simulation';
import { SimulationStep } from '../types/step';
import { ArrayState } from '../types/states';
import { SortingMetrics } from './BubbleSortExecutor';

export class SelectionSortExecutor implements SimulationExecutor<number[], ArrayState, SortingMetrics> {
  public readonly simulationId = 'selection-sort';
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

    // Step 0: Initialization
    recordStep(
      {
        type: 'array',
        array: [...array],
        sortedIndices: [],
      },
      'INITIALIZE',
      n === 0
        ? 'The array is empty. Sorting is trivial.'
        : n === 1
        ? `Array has only 1 element (${array[0]}). Already sorted by definition.`
        : `Initialized array with ${n} items. Selection sort will perform ${n - 1} passes to find the minimum for each position.`,
      1,
      n <= 1 ? 'completed' : 'running',
    );

    if (n <= 1) {
      if (n === 1) {
        sortedIndices.push(0);
        steps[0].state.sortedIndices = [0];
        steps[0].status = 'completed';
      }
      return steps;
    }

    // Outer Loop: For each position i from 0 to n - 2
    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      arrayAccesses++; // reading array[i] as initial min candidate

      recordStep(
        {
          type: 'array',
          array: [...array],
          minIndex: minIdx,
          sortedIndices: [...sortedIndices],
          activeIndices: [i, n - 1],
        },
        `START_PASS_${i + 1}`,
        `Pass ${i + 1}: Finding minimum element for slot ${i}. Initially assume A[${i}]=${array[i]} is the minimum.`,
        4,
      );

      // Inner Loop: Compare minIdx with j from i + 1 to n - 1
      for (let j = i + 1; j < n; j++) {
        comparisons++;
        arrayAccesses += 2; // reading array[j] and array[minIdx]

        const currentVal = array[j];
        const minVal = array[minIdx];

        recordStep(
          {
            type: 'array',
            array: [...array],
            minIndex: minIdx,
            comparingIndices: [minIdx, j],
            sortedIndices: [...sortedIndices],
          },
          'COMPARE',
          `Comparing candidate minimum A[${minIdx}]=${minVal} with A[${j}]=${currentVal}.`,
          6,
        );

        if (currentVal < minVal) {
          minIdx = j;
          recordStep(
            {
              type: 'array',
              array: [...array],
              minIndex: minIdx,
              comparingIndices: [minIdx, j],
              sortedIndices: [...sortedIndices],
            },
            'NEW_MINIMUM',
            `Found smaller element ${currentVal} < ${minVal}. Updated current minimum pointer to index ${minIdx}.`,
            7,
          );
        }
      }

      // After scanning unsorted subarray, swap if minIdx !== i
      if (minIdx !== i) {
        swaps++;
        arrayAccesses += 2; // swap writes
        const temp = array[i];
        array[i] = array[minIdx];
        array[minIdx] = temp;

        recordStep(
          {
            type: 'array',
            array: [...array],
            swappingIndices: [i, minIdx],
            minIndex: minIdx,
            sortedIndices: [...sortedIndices],
          },
          'SWAP',
          `Swapping minimum element ${array[i]} from index ${minIdx} into sorted position ${i} (displacing ${temp}).`,
          9,
        );
      } else {
        recordStep(
          {
            type: 'array',
            array: [...array],
            sortedIndices: [...sortedIndices],
          },
          'NO_SWAP_NEEDED',
          `Element A[${i}]=${array[i]} is already the minimum in the remaining unsorted subarray. No swap needed.`,
          9,
        );
      }

      sortedIndices.push(i);

      recordStep(
        {
          type: 'array',
          array: [...array],
          sortedIndices: [...sortedIndices],
        },
        `END_PASS_${i + 1}`,
        `Pass ${i + 1} complete. Position ${i} is now permanently sorted with value ${array[i]}.`,
        10,
      );
    }

    // Last remaining element at n - 1 is sorted by elimination
    if (!sortedIndices.includes(n - 1)) {
      sortedIndices.push(n - 1);
    }

    recordStep(
      {
        type: 'array',
        array: [...array],
        sortedIndices: [...sortedIndices],
      },
      'COMPLETE',
      `Selection Sort complete! Sorted array: [${array.join(', ')}]. Total comparisons: ${comparisons}, Total swaps: ${swaps}.`,
      11,
      'completed',
    );

    return steps;
  }
}

