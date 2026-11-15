import { SimulationExecutor } from '../types/simulation';
import { SimulationStep } from '../types/step';
import { BinarySearchState } from '../types/states';

export interface BinarySearchInput {
  array: number[];
  target: number;
}

export interface BinarySearchMetrics {
  comparisons: number;
  searchSpaceSize: number;
  stepsCount: number;
  found: boolean;
}

export class BinarySearchExecutor
  implements SimulationExecutor<BinarySearchInput, BinarySearchState, BinarySearchMetrics>
{
  public readonly simulationId = 'binary-search';
  public readonly maxInputSize = 16;

  public validateInput(input: BinarySearchInput): { isValid: boolean; error?: string } {
    if (!input || !Array.isArray(input.array)) {
      return { isValid: false, error: 'Input must include an array of numbers.' };
    }
    if (typeof input.target !== 'number' || isNaN(input.target)) {
      return { isValid: false, error: 'Target must be a valid number.' };
    }
    if (input.array.some((n) => typeof n !== 'number' || isNaN(n))) {
      return { isValid: false, error: 'All array elements must be valid numbers.' };
    }
    if (input.array.length > this.maxInputSize) {
      return {
        isValid: false,
        error: `Array size exceeds maximum display capacity of ${this.maxInputSize} items.`,
      };
    }
    return { isValid: true };
  }

  public execute(input: BinarySearchInput): SimulationStep<BinarySearchState, BinarySearchMetrics>[] {
    const steps: SimulationStep<BinarySearchState, BinarySearchMetrics>[] = [];
    // Ensure array is sorted in ascending order for binary search
    const array = [...input.array].sort((a, b) => a - b);
    const target = input.target;
    const n = array.length;

    let comparisons = 0;
    let stepNumber = 0;
    const eliminatedIndices: number[] = [];

    const recordStep = (
      state: BinarySearchState,
      operation: string,
      explanation: string,
      pseudocodeLine: number,
      found: boolean = false,
      status: 'running' | 'completed' = 'running',
    ) => {
      const searchSpaceSize =
        state.low <= state.high && state.low >= 0 && state.high < n
          ? state.high - state.low + 1
          : 0;

      steps.push({
        stepNumber: stepNumber++,
        state: {
          ...state,
          array: [...state.array],
          eliminatedIndices: [...state.eliminatedIndices],
        },
        operation,
        explanation,
        pseudocodeLine,
        metrics: {
          comparisons,
          searchSpaceSize,
          stepsCount: stepNumber,
          found,
        },
        status,
      });
    };

    // Edge case: Empty array
    if (n === 0) {
      recordStep(
        {
          type: 'binary-search',
          array: [],
          target,
          low: 0,
          mid: -1,
          high: -1,
          activeRange: [0, -1],
          foundIndex: -1,
          status: 'not_found',
          eliminatedIndices: [],
        },
        'EMPTY_ARRAY',
        `The search array is empty. Target ${target} cannot be found.`,
        1,
        false,
        'completed',
      );
      return steps;
    }

    let low = 0;
    let high = n - 1;

    // Step 0: Initial State
    recordStep(
      {
        type: 'binary-search',
        array,
        target,
        low,
        mid: Math.floor((low + high) / 2),
        high,
        activeRange: [low, high],
        foundIndex: -1,
        status: 'searching',
        eliminatedIndices: [],
      },
      'INITIALIZE',
      `Searching for target ${target} across sorted array of ${n} elements. Initial search window: [0..${n - 1}].`,
      2,
    );

    while (low <= high) {
      const mid = Math.floor(low + (high - low) / 2);
      const midVal = array[mid];

      // Calculate midpoint step
      recordStep(
        {
          type: 'binary-search',
          array,
          target,
          low,
          mid,
          high,
          activeRange: [low, high],
          foundIndex: -1,
          status: 'searching',
          eliminatedIndices: [...eliminatedIndices],
        },
        'CALCULATE_MID',
        `Computed middle index mid = ${low} + (${high} - ${low}) / 2 = ${mid}. Element at mid is A[${mid}] = ${midVal}.`,
        4,
      );

      comparisons++;

      // Compare midVal with target
      if (midVal === target) {
        recordStep(
          {
            type: 'binary-search',
            array,
            target,
            low,
            mid,
            high,
            activeRange: [mid, mid],
            foundIndex: mid,
            status: 'found',
            eliminatedIndices: [...eliminatedIndices],
          },
          'TARGET_FOUND',
          `Match found! A[${mid}] = ${midVal} is equal to target ${target} in ${comparisons} comparison(s).`,
          5,
          true,
          'completed',
        );
        return steps;
      } else if (midVal < target) {
        // Target must be in the right subarray; eliminate left subarray [low..mid]
        for (let idx = low; idx <= mid; idx++) {
          if (!eliminatedIndices.includes(idx)) eliminatedIndices.push(idx);
        }

        recordStep(
          {
            type: 'binary-search',
            array,
            target,
            low,
            mid,
            high,
            activeRange: [low, high],
            foundIndex: -1,
            status: 'searching',
            eliminatedIndices: [...eliminatedIndices],
          },
          'SEARCH_RIGHT',
          `Since A[${mid}]=${midVal} < target (${target}), target must lie to the right. Discarding left range [${low}..${mid}]. Updating low = ${mid + 1}.`,
          6,
        );

        low = mid + 1;
      } else {
        // Target must be in the left subarray; eliminate right subarray [mid..high]
        for (let idx = mid; idx <= high; idx++) {
          if (!eliminatedIndices.includes(idx)) eliminatedIndices.push(idx);
        }

        recordStep(
          {
            type: 'binary-search',
            array,
            target,
            low,
            mid,
            high,
            activeRange: [low, high],
            foundIndex: -1,
            status: 'searching',
            eliminatedIndices: [...eliminatedIndices],
          },
          'SEARCH_LEFT',
          `Since A[${mid}]=${midVal} > target (${target}), target must lie to the left. Discarding right range [${mid}..${high}]. Updating high = ${mid - 1}.`,
          7,
        );

        high = mid - 1;
      }
    }

    // Target not found
    recordStep(
      {
        type: 'binary-search',
        array,
        target,
        low,
        mid: -1,
        high,
        activeRange: [low, high],
        foundIndex: -1,
        status: 'not_found',
        eliminatedIndices: Array.from({ length: n }, (_, i) => i),
      },
      'NOT_FOUND',
      `Search exhausted. low (${low}) > high (${high}). Target ${target} does not exist in the array. Total comparisons: ${comparisons}.`,
      8,
      false,
      'completed',
    );

    return steps;
  }
}
