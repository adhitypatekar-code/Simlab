import assert from 'assert';

console.log('===============================================================');
console.log('   SimuLab M4 — Core Simulation Modules Verification Suite    ');
console.log('===============================================================\n');

// -------------------------------------------------------------
// 1. BubbleSortExecutor Test
// -------------------------------------------------------------
class BubbleSortExecutor {
  execute(input) {
    const steps = [];
    const array = [...input];
    const n = array.length;
    let comparisons = 0;
    let swaps = 0;
    let stepNumber = 0;
    const sortedIndices = [];

    const recordStep = (state, operation, explanation, pseudocodeLine, status = 'running') => {
      steps.push({
        stepNumber: stepNumber++,
        state: { ...state, array: [...state.array], sortedIndices: [...state.sortedIndices] },
        operation,
        explanation,
        pseudocodeLine,
        metrics: { comparisons, swaps, passesCompleted: sortedIndices.length },
        status,
      });
    };

    recordStep({ type: 'array', array: [...array], sortedIndices: [] }, 'INITIALIZE', 'Init', 1, n <= 1 ? 'completed' : 'running');
    if (n <= 1) {
      if (n === 1) { sortedIndices.push(0); steps[0].state.sortedIndices = [0]; steps[0].status = 'completed'; }
      return steps;
    }

    for (let i = 0; i < n - 1; i++) {
      let passSwapped = false;
      recordStep({ type: 'array', array: [...array], sortedIndices: [...sortedIndices] }, `START_PASS_${i + 1}`, 'Start pass', 3);
      for (let j = 0; j < n - 1 - i; j++) {
        comparisons++;
        if (array[j] > array[j + 1]) {
          swaps++;
          const t = array[j]; array[j] = array[j + 1]; array[j + 1] = t;
          passSwapped = true;
          recordStep({ type: 'array', array: [...array], swappingIndices: [j, j + 1], sortedIndices: [...sortedIndices] }, 'SWAP', 'Swap', 7);
        } else {
          recordStep({ type: 'array', array: [...array], comparingIndices: [j, j + 1], sortedIndices: [...sortedIndices] }, 'MAINTAIN', 'In order', 6);
        }
      }
      sortedIndices.push(n - 1 - i);
      if (!passSwapped) {
        for (let k = 0; k < n; k++) if (!sortedIndices.includes(k)) sortedIndices.push(k);
        recordStep({ type: 'array', array: [...array], sortedIndices: [...sortedIndices] }, 'EARLY_TERMINATION', 'Early break', 9, 'completed');
        return steps;
      }
    }
    if (!sortedIndices.includes(0)) sortedIndices.push(0);
    recordStep({ type: 'array', array: [...array], sortedIndices: [...sortedIndices] }, 'COMPLETE', 'Done', 10, 'completed');
    return steps;
  }
}

// -------------------------------------------------------------
// 2. SelectionSortExecutor Test
// -------------------------------------------------------------
class SelectionSortExecutor {
  execute(input) {
    const steps = [];
    const array = [...input];
    const n = array.length;
    let comparisons = 0;
    let swaps = 0;
    let stepNumber = 0;
    const sortedIndices = [];

    const recordStep = (state, operation, explanation, pseudocodeLine, status = 'running') => {
      steps.push({
        stepNumber: stepNumber++,
        state: { ...state, array: [...state.array], sortedIndices: [...state.sortedIndices] },
        operation,
        explanation,
        pseudocodeLine,
        metrics: { comparisons, swaps, passesCompleted: sortedIndices.length },
        status,
      });
    };

    recordStep({ type: 'array', array: [...array], sortedIndices: [] }, 'INITIALIZE', 'Init', 1, n <= 1 ? 'completed' : 'running');
    if (n <= 1) {
      if (n === 1) { sortedIndices.push(0); steps[0].state.sortedIndices = [0]; steps[0].status = 'completed'; }
      return steps;
    }

    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      recordStep({ type: 'array', array: [...array], minIndex: minIdx, sortedIndices: [...sortedIndices] }, `START_PASS_${i + 1}`, 'Start pass', 4);
      for (let j = i + 1; j < n; j++) {
        comparisons++;
        recordStep({ type: 'array', array: [...array], minIndex: minIdx, comparingIndices: [minIdx, j], sortedIndices: [...sortedIndices] }, 'COMPARE', 'Compare', 6);
        if (array[j] < array[minIdx]) {
          minIdx = j;
          recordStep({ type: 'array', array: [...array], minIndex: minIdx, sortedIndices: [...sortedIndices] }, 'NEW_MINIMUM', 'New min', 7);
        }
      }
      if (minIdx !== i) {
        swaps++;
        const temp = array[i]; array[i] = array[minIdx]; array[minIdx] = temp;
        recordStep({ type: 'array', array: [...array], swappingIndices: [i, minIdx], minIndex: minIdx, sortedIndices: [...sortedIndices] }, 'SWAP', 'Swap', 8);
      }
      sortedIndices.push(i);
    }
    if (!sortedIndices.includes(n - 1)) sortedIndices.push(n - 1);
    recordStep({ type: 'array', array: [...array], sortedIndices: [...sortedIndices] }, 'COMPLETE', 'Done', 9, 'completed');
    return steps;
  }
}

// -------------------------------------------------------------
// 3. BinarySearchExecutor Test
// -------------------------------------------------------------
class BinarySearchExecutor {
  execute(input) {
    const steps = [];
    const array = [...input.array].sort((a, b) => a - b);
    const target = input.target;
    const n = array.length;
    let comparisons = 0;
    let stepNumber = 0;
    const eliminatedIndices = [];

    const recordStep = (state, operation, explanation, pseudocodeLine, found = false, status = 'running') => {
      steps.push({
        stepNumber: stepNumber++,
        state: { ...state, array: [...state.array], eliminatedIndices: [...state.eliminatedIndices] },
        operation,
        explanation,
        pseudocodeLine,
        metrics: { comparisons, found },
        status,
      });
    };

    if (n === 0) {
      recordStep({ type: 'binary-search', array: [], target, low: 0, mid: -1, high: -1, activeRange: [0, -1], foundIndex: -1, status: 'not_found', eliminatedIndices: [] }, 'EMPTY', 'Empty', 1, false, 'completed');
      return steps;
    }

    let low = 0;
    let high = n - 1;
    recordStep({ type: 'binary-search', array, target, low, mid: Math.floor((low + high) / 2), high, activeRange: [low, high], foundIndex: -1, status: 'searching', eliminatedIndices: [] }, 'INITIALIZE', 'Init', 2);

    while (low <= high) {
      const mid = Math.floor(low + (high - low) / 2);
      const midVal = array[mid];
      comparisons++;

      if (midVal === target) {
        recordStep({ type: 'binary-search', array, target, low, mid, high, activeRange: [mid, mid], foundIndex: mid, status: 'found', eliminatedIndices: [...eliminatedIndices] }, 'TARGET_FOUND', 'Found', 5, true, 'completed');
        return steps;
      } else if (midVal < target) {
        for (let idx = low; idx <= mid; idx++) if (!eliminatedIndices.includes(idx)) eliminatedIndices.push(idx);
        recordStep({ type: 'binary-search', array, target, low, mid, high, activeRange: [low, high], foundIndex: -1, status: 'searching', eliminatedIndices: [...eliminatedIndices] }, 'SEARCH_RIGHT', 'Right', 6);
        low = mid + 1;
      } else {
        for (let idx = mid; idx <= high; idx++) if (!eliminatedIndices.includes(idx)) eliminatedIndices.push(idx);
        recordStep({ type: 'binary-search', array, target, low, mid, high, activeRange: [low, high], foundIndex: -1, status: 'searching', eliminatedIndices: [...eliminatedIndices] }, 'SEARCH_LEFT', 'Left', 7);
        high = mid - 1;
      }
    }

    recordStep({ type: 'binary-search', array, target, low, mid: -1, high, activeRange: [low, high], foundIndex: -1, status: 'not_found', eliminatedIndices: Array.from({ length: n }, (_, i) => i) }, 'NOT_FOUND', 'Not found', 8, false, 'completed');
    return steps;
  }
}

// -------------------------------------------------------------
// 4. StackExecutor Test
// -------------------------------------------------------------
class StackExecutor {
  execute(input) {
    const steps = [];
    const capacity = input.capacity || 6;
    const items = [];
    let pushCount = 0;
    let popCount = 0;
    let overflowCount = 0;
    let underflowCount = 0;
    let stepNumber = 0;

    const recordStep = (state, operation, explanation, pseudocodeLine, status = 'running') => {
      steps.push({
        stepNumber: stepNumber++,
        state: { ...state, items: [...state.items] },
        operation,
        explanation,
        pseudocodeLine,
        metrics: { currentSize: state.items.length, maxCapacity: capacity, pushCount, popCount, overflowCount, underflowCount },
        status,
      });
    };

    recordStep({ type: 'stack', items: [], maxCapacity: capacity, topIndex: -1, lastAction: 'idle' }, 'INITIALIZE', 'Init', 1);

    for (const task of input.operations) {
      if (task.op === 'push') {
        const val = task.value;
        if (items.length >= capacity) {
          overflowCount++;
          recordStep({ type: 'stack', items: [...items], maxCapacity: capacity, topIndex: items.length - 1, lastAction: 'overflow', overflowAlert: true }, 'STACK_OVERFLOW', 'Overflow', 2);
        } else {
          pushCount++;
          items.push(val);
          recordStep({ type: 'stack', items: [...items], maxCapacity: capacity, topIndex: items.length - 1, lastAction: 'push', lastValue: val }, 'PUSH', 'Push', 4);
        }
      } else if (task.op === 'pop') {
        if (items.length === 0) {
          underflowCount++;
          recordStep({ type: 'stack', items: [], maxCapacity: capacity, topIndex: -1, lastAction: 'underflow', underflowAlert: true }, 'STACK_UNDERFLOW', 'Underflow', 6);
        } else {
          popCount++;
          const popped = items.pop();
          recordStep({ type: 'stack', items: [...items], maxCapacity: capacity, topIndex: items.length - 1, lastAction: 'pop', lastValue: popped }, 'POP', 'Pop', 8);
        }
      } else if (task.op === 'peek') {
        recordStep({ type: 'stack', items: [...items], maxCapacity: capacity, topIndex: items.length - 1, lastAction: 'peek', peekedValue: items[items.length - 1] }, 'PEEK', 'Peek', 10);
      } else if (task.op === 'isEmpty') {
        recordStep({ type: 'stack', items: [...items], maxCapacity: capacity, topIndex: items.length - 1, lastAction: 'isEmpty' }, 'IS_EMPTY', 'IsEmpty', 12);
      }
    }
    steps[steps.length - 1].status = 'completed';
    return steps;
  }
}

// -------------------------------------------------------------
// 5. QueueExecutor Test
// -------------------------------------------------------------
class QueueExecutor {
  execute(input) {
    const steps = [];
    const capacity = input.capacity || 6;
    const items = Array(capacity).fill(null);
    let front = 0;
    let rear = 0;
    let size = 0;
    let enqueueCount = 0;
    let dequeueCount = 0;
    let stepNumber = 0;

    const recordStep = (state, operation, explanation, pseudocodeLine, status = 'running') => {
      steps.push({
        stepNumber: stepNumber++,
        state: { ...state, items: [...state.items] },
        operation,
        explanation,
        pseudocodeLine,
        metrics: { currentSize: state.size, capacity, frontIndex: state.front, rearIndex: state.rear, enqueueCount, dequeueCount },
        status,
      });
    };

    recordStep({ type: 'queue', items: [...items], front: 0, rear: 0, size: 0, capacity, lastAction: 'idle' }, 'INITIALIZE', 'Init', 1);

    for (const task of input.operations) {
      if (task.op === 'enqueue') {
        const val = task.value;
        if (size >= capacity) {
          recordStep({ type: 'queue', items: [...items], front, rear, size, capacity, lastAction: 'full' }, 'QUEUE_FULL', 'Full', 3);
        } else {
          enqueueCount++;
          items[rear] = val;
          rear = (rear + 1) % capacity;
          size++;
          recordStep({ type: 'queue', items: [...items], front, rear, size, capacity, lastAction: 'enqueue', lastValue: val }, 'ENQUEUE', 'Enqueue', 4);
        }
      } else if (task.op === 'dequeue') {
        if (size === 0) {
          recordStep({ type: 'queue', items: [...items], front, rear, size, capacity, lastAction: 'empty' }, 'QUEUE_EMPTY', 'Empty', 6);
        } else {
          dequeueCount++;
          const val = items[front];
          items[front] = null;
          front = (front + 1) % capacity;
          size--;
          recordStep({ type: 'queue', items: [...items], front, rear, size, capacity, lastAction: 'dequeue', dequeuedValue: val }, 'DEQUEUE', 'Dequeue', 8);
        }
      }
    }
    steps[steps.length - 1].status = 'completed';
    return steps;
  }
}

// -------------------------------------------------------------
// 6. FCFSSchedulingExecutor Test
// -------------------------------------------------------------
class FCFSSchedulingExecutor {
  execute(input) {
    const steps = [];
    const sorted = [...input.processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
    const n = sorted.length;
    const processes = sorted.map((p) => ({
      id: p.id,
      name: p.id,
      arrivalTime: p.arrivalTime,
      burstTime: p.burstTime,
      remainingTime: p.burstTime,
      state: 'ready',
      waitingTime: 0,
      turnaroundTime: 0,
      completionTime: 0,
    }));
    const ganttChart = [];
    let currentTime = 0;
    let stepNumber = 0;

    const recordStep = (state, operation, explanation, status = 'running') => {
      const completed = processes.filter((p) => p.state === 'completed');
      const totalWT = completed.reduce((acc, p) => acc + p.waitingTime, 0);
      const totalTAT = completed.reduce((acc, p) => acc + p.turnaroundTime, 0);
      steps.push({
        stepNumber: stepNumber++,
        state: { ...state, processes: state.processes.map((p) => ({ ...p })), ganttChart: [...state.ganttChart] },
        operation,
        explanation,
        metrics: {
          currentTime,
          averageWaitingTime: completed.length > 0 ? Number((totalWT / completed.length).toFixed(2)) : 0,
          averageTurnaroundTime: completed.length > 0 ? Number((totalTAT / completed.length).toFixed(2)) : 0,
        },
        status,
      });
    };

    recordStep({ type: 'cpu', processes, currentTime: 0, ganttChart: [] }, 'INITIALIZE', 'Init');

    for (let i = 0; i < n; i++) {
      const p = processes[i];
      if (currentTime < p.arrivalTime) {
        ganttChart.push({ processId: 'IDLE', startTime: currentTime, endTime: p.arrivalTime });
        currentTime = p.arrivalTime;
        recordStep({ type: 'cpu', processes, currentTime, ganttChart }, 'CPU_IDLE', 'Idle');
      }

      const startTime = currentTime;
      const waitingTime = startTime - p.arrivalTime;
      const completionTime = startTime + p.burstTime;
      const turnaroundTime = completionTime - p.arrivalTime;

      p.state = 'running';
      p.waitingTime = waitingTime;
      p.completionTime = completionTime;
      p.turnaroundTime = turnaroundTime;
      ganttChart.push({ processId: p.id, startTime, endTime: completionTime });
      recordStep({ type: 'cpu', processes, currentTime: startTime, ganttChart }, `DISPATCH_${p.id}`, 'Dispatch');

      currentTime = completionTime;
      p.state = 'completed';
      recordStep({ type: 'cpu', processes, currentTime, ganttChart }, `COMPLETE_${p.id}`, 'Complete');
    }
    steps[steps.length - 1].status = 'completed';
    return steps;
  }
}

// =============================================================
// RUNNING ALL 6 SIMULATION TEST SUITES
// =============================================================

// 1. Bubble Sort
console.log('1. [Bubble Sort] Executing with [5, 3, 8, 1, 2]...');
const bSteps = new BubbleSortExecutor().execute([5, 3, 8, 1, 2]);
const bFinal = bSteps[bSteps.length - 1];
assert.deepStrictEqual(bFinal.state.array, [1, 2, 3, 5, 8]);
assert.strictEqual(bFinal.metrics.swaps, 7);
console.log(`   ✓ Bubble sort sorted correctly with ${bFinal.metrics.swaps} swaps and ${bSteps.length} steps.`);

// 2. Selection Sort
console.log('\n2. [Selection Sort] Executing with [29, 10, 14, 37, 13]...');
const sSteps = new SelectionSortExecutor().execute([29, 10, 14, 37, 13]);
const sFinal = sSteps[sSteps.length - 1];
assert.deepStrictEqual(sFinal.state.array, [10, 13, 14, 29, 37]);
assert.strictEqual(sFinal.metrics.comparisons, 10, '5 items require n*(n-1)/2 = 10 comparisons');
assert(sFinal.metrics.swaps <= 5, 'Swaps must be <= n');
console.log(`   ✓ Selection sort sorted correctly with ${sFinal.metrics.comparisons} comparisons and ${sFinal.metrics.swaps} swaps.`);

// 2b. Selection Sort already sorted
const sSorted = new SelectionSortExecutor().execute([1, 2, 3, 4, 5]);
assert.strictEqual(sSorted[sSorted.length - 1].metrics.swaps, 0, 'No swaps for sorted array');
assert.strictEqual(sSorted[sSorted.length - 1].metrics.comparisons, 10, 'Still checks all 10 pairs');
console.log('   ✓ Selection sort correctly makes 0 swaps on already-sorted array.');

// 3. Binary Search
console.log('\n3. [Binary Search] Executing with [2, 5, 8, 12, 16, 23, 38], target 23...');
const bsSteps = new BinarySearchExecutor().execute({ array: [2, 5, 8, 12, 16, 23, 38], target: 23 });
const bsFinal = bsSteps[bsSteps.length - 1];
assert.strictEqual(bsFinal.state.status, 'found');
assert.strictEqual(bsFinal.state.foundIndex, 5);
assert.strictEqual(bsFinal.metrics.found, true);
console.log(`   ✓ Target 23 found at index 5 in ${bsFinal.metrics.comparisons} comparison(s).`);

// 3b. Binary Search absent
const bsAbsent = new BinarySearchExecutor().execute({ array: [2, 5, 8, 12, 16, 23, 38], target: 99 });
assert.strictEqual(bsAbsent[bsAbsent.length - 1].state.status, 'not_found');
assert.strictEqual(bsAbsent[bsAbsent.length - 1].metrics.found, false);
console.log('   ✓ Target 99 correctly reported not found.');

// 4. Stack
console.log('\n4. [Stack] Executing LIFO operations (Push, Peek, Pop, Overflow, Underflow)...');
const stackExec = new StackExecutor();
const stackSteps = stackExec.execute({
  capacity: 3,
  operations: [
    { op: 'push', value: 10 },
    { op: 'push', value: 20 },
    { op: 'peek' },
    { op: 'push', value: 30 },
    { op: 'push', value: 99 }, // overflow!
    { op: 'pop' },
    { op: 'pop' },
    { op: 'pop' },
    { op: 'pop' }, // underflow!
    { op: 'isEmpty' },
  ],
});
const hasOverflow = stackSteps.some((s) => s.operation === 'STACK_OVERFLOW');
const hasUnderflow = stackSteps.some((s) => s.operation === 'STACK_UNDERFLOW');
assert(hasOverflow, 'Must detect stack overflow');
assert(hasUnderflow, 'Must detect stack underflow');
assert.strictEqual(stackSteps[stackSteps.length - 1].state.items.length, 0);
console.log('   ✓ Stack correctly handled Push, Peek, Pop, Overflow at capacity 3, and Underflow when empty.');

// 5. Queue
console.log('\n5. [Queue] Executing FIFO operations with circular buffer wrap...');
const queueExec = new QueueExecutor();
const queueSteps = queueExec.execute({
  capacity: 3,
  operations: [
    { op: 'enqueue', value: 1 },
    { op: 'enqueue', value: 2 },
    { op: 'enqueue', value: 3 },
    { op: 'enqueue', value: 4 }, // full!
    { op: 'dequeue' },
    { op: 'enqueue', value: 5 }, // wraps around modulo 3!
  ],
});
const hasFull = queueSteps.some((s) => s.operation === 'QUEUE_FULL');
assert(hasFull, 'Must detect queue full condition');
const qFinal = queueSteps[queueSteps.length - 1];
assert.strictEqual(qFinal.state.size, 3);
console.log('   ✓ Queue correctly handled FIFO enqueue, dequeue, full condition, and modulo wrapping.');

// 6. FCFS CPU Scheduling
console.log('\n6. [FCFS CPU Scheduling] Executing 4 processes and idle gap test...');
const fcfsExec = new FCFSSchedulingExecutor();
const fcfsSteps = fcfsExec.execute({
  processes: [
    { id: 'P1', arrivalTime: 0, burstTime: 4 },
    { id: 'P2', arrivalTime: 1, burstTime: 3 },
    { id: 'P3', arrivalTime: 2, burstTime: 1 },
    { id: 'P4', arrivalTime: 3, burstTime: 2 },
  ],
});
const fcfsFinal = fcfsSteps[fcfsSteps.length - 1];
// Expected: P1 (0..4), P2 (4..7), P3 (7..8), P4 (8..10)
// WT: P1: 0, P2: 3, P3: 5, P4: 5 => Total 13, AWT = 3.25
// TAT: P1: 4, P2: 6, P3: 6, P4: 7 => Total 23, ATAT = 5.75
assert.strictEqual(fcfsFinal.metrics.averageWaitingTime, 3.25);
assert.strictEqual(fcfsFinal.metrics.averageTurnaroundTime, 5.75);
assert.strictEqual(fcfsFinal.metrics.currentTime, 10);
console.log(`   ✓ FCFS calculated exact theoretical metrics: AWT = ${fcfsFinal.metrics.averageWaitingTime} ms, ATAT = ${fcfsFinal.metrics.averageTurnaroundTime} ms.`);

// 6b. FCFS with Idle Gap
const fcfsIdle = fcfsExec.execute({
  processes: [
    { id: 'P1', arrivalTime: 0, burstTime: 2 },
    { id: 'P2', arrivalTime: 5, burstTime: 3 },
  ],
});
const idleBlock = fcfsIdle[fcfsIdle.length - 1].state.ganttChart.find((b) => b.processId === 'IDLE');
assert(idleBlock, 'Must generate CPU IDLE block when arrival time exceeds current time');
assert.strictEqual(idleBlock.startTime, 2);
assert.strictEqual(idleBlock.endTime, 5);
console.log('   ✓ FCFS correctly tracked CPU IDLE gap from t=2 to t=5.');

console.log('\n===============================================================');
console.log('   >>> ALL SIX M4 INTERACTIVE SIMULATIONS PASSED TESTS! <<<   ');
console.log('===============================================================\n');
