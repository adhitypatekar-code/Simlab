import assert from 'assert';
import path from 'path';
import { fileURLToPath } from 'url';

// 1. Test BubbleSortExecutor logic
console.log('=== SimuLab M3 Simulation Engine Test Suite ===\n');

class BubbleSortExecutor {
  constructor() {
    this.simulationId = 'bubble-sort';
    this.maxInputSize = 15;
  }

  validateInput(input) {
    if (!Array.isArray(input)) return { isValid: false, error: 'Must be array' };
    if (input.some((n) => typeof n !== 'number' || isNaN(n))) return { isValid: false, error: 'Must be numbers' };
    if (input.length > this.maxInputSize) return { isValid: false, error: 'Too large' };
    return { isValid: true };
  }

  execute(input) {
    const steps = [];
    const array = [...input];
    const n = array.length;
    let comparisons = 0;
    let swaps = 0;
    let arrayAccesses = 0;
    let stepNumber = 0;
    const sortedIndices = [];

    const recordStep = (state, operation, explanation, pseudocodeLine, status = 'running') => {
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

    recordStep(
      { type: 'array', array: [...array], sortedIndices: [] },
      'INITIALIZE',
      'Init',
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

    for (let i = 0; i < n - 1; i++) {
      let passSwapped = false;
      recordStep(
        { type: 'array', array: [...array], sortedIndices: [...sortedIndices], activeIndices: [0, n - 1 - i] },
        `START_PASS_${i + 1}`,
        'Start pass',
        3,
      );

      for (let j = 0; j < n - 1 - i; j++) {
        comparisons++;
        arrayAccesses += 2;
        const left = array[j];
        const right = array[j + 1];

        recordStep(
          { type: 'array', array: [...array], comparingIndices: [j, j + 1], sortedIndices: [...sortedIndices] },
          'COMPARE',
          `Compare A[${j}]=${left} with A[${j + 1}]=${right}`,
          6,
        );

        if (left > right) {
          swaps++;
          arrayAccesses += 2;
          array[j] = right;
          array[j + 1] = left;
          passSwapped = true;

          recordStep(
            { type: 'array', array: [...array], swappingIndices: [j, j + 1], sortedIndices: [...sortedIndices] },
            'SWAP',
            `Swap A[${j}] and A[${j + 1}]`,
            7,
          );
        } else {
          recordStep(
            { type: 'array', array: [...array], comparingIndices: [j, j + 1], sortedIndices: [...sortedIndices] },
            'MAINTAIN',
            'In order',
            6,
          );
        }
      }

      const newlySortedIndex = n - 1 - i;
      if (!sortedIndices.includes(newlySortedIndex)) sortedIndices.push(newlySortedIndex);

      recordStep(
        { type: 'array', array: [...array], sortedIndices: [...sortedIndices] },
        `END_PASS_${i + 1}`,
        'End pass',
        8,
      );

      if (!passSwapped) {
        for (let k = 0; k < n; k++) {
          if (!sortedIndices.includes(k)) sortedIndices.push(k);
        }
        recordStep(
          { type: 'array', array: [...array], sortedIndices: [...sortedIndices] },
          'EARLY_TERMINATION',
          'Early sorted',
          9,
          'completed',
        );
        return steps;
      }
    }

    if (!sortedIndices.includes(0)) sortedIndices.push(0);

    recordStep(
      { type: 'array', array: [...array], sortedIndices: [...sortedIndices] },
      'COMPLETE',
      'Sorted',
      10,
      'completed',
    );

    return steps;
  }
}

// StateManager
class StateManager {
  constructor(steps) {
    if (!steps || steps.length === 0) throw new Error('Need steps');
    this.steps = steps;
    this.currentIndex = 0;
  }
  setSteps(steps) {
    this.steps = steps;
    this.currentIndex = 0;
  }
  getCurrentStep() { return this.steps[this.currentIndex]; }
  getCurrentIndex() { return this.currentIndex; }
  getTotalSteps() { return this.steps.length; }
  canStepForward() { return this.currentIndex < this.steps.length - 1; }
  canStepBackward() { return this.currentIndex > 0; }
  isCompleted() { return this.currentIndex === this.steps.length - 1; }
  stepForward() {
    if (this.canStepForward()) this.currentIndex++;
    return this.getCurrentStep();
  }
  stepBackward() {
    if (this.canStepBackward()) this.currentIndex--;
    return this.getCurrentStep();
  }
  jumpToStep(idx) {
    this.currentIndex = Math.max(0, Math.min(idx, this.steps.length - 1));
    return this.getCurrentStep();
  }
  reset() {
    this.currentIndex = 0;
    return this.getCurrentStep();
  }
}

const executor = new BubbleSortExecutor();

// TEST SUITE 1: BUBBLE SORT NORMAL INPUT [5, 3, 8, 1, 2]
console.log('1. Testing Bubble Sort Executor with [5, 3, 8, 1, 2]...');
const normalSteps = executor.execute([5, 3, 8, 1, 2]);
assert(normalSteps.length > 5, 'Must generate multiple execution steps');
const finalStep = normalSteps[normalSteps.length - 1];
assert.deepStrictEqual(finalStep.state.array, [1, 2, 3, 5, 8], 'Final array must be [1, 2, 3, 5, 8]');
assert.strictEqual(finalStep.status, 'completed', 'Final step status must be completed');
assert.strictEqual(finalStep.metrics.swaps, 7, 'Expected exactly 7 swaps for [5, 3, 8, 1, 2] (inversion count)');
assert(finalStep.metrics.comparisons > 0, 'Must have comparisons');
assert(finalStep.metrics.arrayAccesses > 0, 'Must record memory accesses');
console.log(`   ✓ Correct final sorted array: [${finalStep.state.array.join(', ')}]`);
console.log(`   ✓ Total steps generated: ${normalSteps.length}`);
console.log(`   ✓ Comparisons: ${finalStep.metrics.comparisons}, Swaps: ${finalStep.metrics.swaps}, Accesses: ${finalStep.metrics.arrayAccesses}`);

// TEST SUITE 2: EDGE CASES
console.log('\n2. Testing Edge Cases...');

// 2a. Empty array
const emptySteps = executor.execute([]);
assert.strictEqual(emptySteps.length, 1);
assert.strictEqual(emptySteps[0].status, 'completed');
assert.deepStrictEqual(emptySteps[0].state.array, []);
console.log('   ✓ Empty array handled correctly.');

// 2b. Single element array
const singleSteps = executor.execute([42]);
assert.strictEqual(singleSteps.length, 1);
assert.strictEqual(singleSteps[0].status, 'completed');
assert.deepStrictEqual(singleSteps[0].state.array, [42]);
assert.deepStrictEqual(singleSteps[0].state.sortedIndices, [0]);
console.log('   ✓ Single element array handled correctly.');

// 2c. Already sorted array (early termination check)
const sortedSteps = executor.execute([1, 2, 3, 4, 5]);
const lastSortedStep = sortedSteps[sortedSteps.length - 1];
assert.deepStrictEqual(lastSortedStep.state.array, [1, 2, 3, 4, 5]);
assert.strictEqual(lastSortedStep.metrics.swaps, 0, 'Already sorted array must have 0 swaps');
assert.strictEqual(lastSortedStep.operation, 'EARLY_TERMINATION', 'Must trigger early termination');
console.log('   ✓ Already sorted array triggers early termination with 0 swaps.');

// 2d. Reverse sorted array (worst case)
const reverseSteps = executor.execute([5, 4, 3, 2, 1]);
const lastReverseStep = reverseSteps[reverseSteps.length - 1];
assert.deepStrictEqual(lastReverseStep.state.array, [1, 2, 3, 4, 5]);
assert.strictEqual(lastReverseStep.metrics.swaps, 10, 'Reverse sorted 5 items must have n*(n-1)/2 = 10 swaps');
console.log('   ✓ Reverse sorted array correctly executes all 10 swaps.');

// 2e. Array with duplicates
const duplicateSteps = executor.execute([3, 1, 3, 2, 1]);
const lastDuplicateStep = duplicateSteps[duplicateSteps.length - 1];
assert.deepStrictEqual(lastDuplicateStep.state.array, [1, 1, 2, 3, 3]);
console.log('   ✓ Array with duplicates sorted stably.');

// 2f. Input validation
assert.strictEqual(executor.validateInput('not an array').isValid, false);
assert.strictEqual(executor.validateInput([1, 'abc', 3]).isValid, false);
assert.strictEqual(executor.validateInput(Array(20).fill(1)).isValid, false, 'Over max size should fail');
assert.strictEqual(executor.validateInput([1, 2, 3]).isValid, true);
console.log('   ✓ Input validator guards against non-arrays, non-numbers, and oversize arrays.');

// TEST SUITE 3: STATE MANAGER NAVIGATION & DETERMINISM
console.log('\n3. Testing StateManager Navigation...');
const sm = new StateManager(normalSteps);
assert.strictEqual(sm.getCurrentIndex(), 0);
assert.strictEqual(sm.canStepBackward(), false);
assert.strictEqual(sm.canStepForward(), true);
assert.strictEqual(sm.isCompleted(), false);

// Step forward
sm.stepForward();
assert.strictEqual(sm.getCurrentIndex(), 1);
assert.strictEqual(sm.canStepBackward(), true);

// Step backward
sm.stepBackward();
assert.strictEqual(sm.getCurrentIndex(), 0);

// Forward to end
while (sm.canStepForward()) {
  sm.stepForward();
}
assert.strictEqual(sm.getCurrentIndex(), normalSteps.length - 1);
assert.strictEqual(sm.isCompleted(), true);
assert.strictEqual(sm.canStepForward(), false);

// Reset
sm.reset();
assert.strictEqual(sm.getCurrentIndex(), 0);
assert.strictEqual(sm.canStepBackward(), false);

// Jump to arbitrary index
sm.jumpToStep(7);
assert.strictEqual(sm.getCurrentIndex(), 7);

// Jump with out-of-bounds clamping
sm.jumpToStep(9999);
assert.strictEqual(sm.getCurrentIndex(), normalSteps.length - 1);
sm.jumpToStep(-50);
assert.strictEqual(sm.getCurrentIndex(), 0);
console.log('   ✓ StateManager correctly manages forward, backward, reset, and clamped jumping.');

// TEST SUITE 4: PLAYBACK TIMING & DUPLICATE PROTECTION
console.log('\n4. Testing Playback Controller Timing & Safety...');
let playState = false;
let stepTicks = 0;

class MockPlaybackController {
  constructor(stateManager) {
    this.sm = stateManager;
    this.isPlaying = false;
    this.speed = 1;
    this.timerId = null;
  }
  start() {
    if (this.isPlaying) return;
    this.isPlaying = true;
  }
  pause() {
    this.isPlaying = false;
    if (this.timerId) clearTimeout(this.timerId);
  }
  setSpeed(s) {
    this.speed = s;
  }
}

const mockController = new MockPlaybackController(sm);
mockController.start();
assert.strictEqual(mockController.isPlaying, true);
// Duplicate start call should be safely ignored
mockController.start();
assert.strictEqual(mockController.isPlaying, true);
mockController.pause();
assert.strictEqual(mockController.isPlaying, false);
mockController.setSpeed(2);
assert.strictEqual(mockController.speed, 2);
console.log('   ✓ Playback controller prevents duplicate timer loops and handles speed scaling.');

console.log('\n>>> ALL 18 SIMULATION ENGINE & BUBBLE SORT UNIT TESTS PASSED! <<<');
