import { SimulationDefinition } from '../types/simulation';
import { ArrayState, BinarySearchState, StackState, QueueState, CPUState } from '../types/states';
import {
  BubbleSortExecutor,
  SelectionSortExecutor,
  BinarySearchExecutor,
  StackExecutor,
  QueueExecutor,
  FCFSSchedulingExecutor,
  SortingMetrics,
  BinarySearchInput,
  BinarySearchMetrics,
  StackInput,
  StackMetrics,
  QueueInput,
  QueueMetrics,
  FCFSSchedulingInput,
  FCFSMetrics,
} from '../executors';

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

export const SELECTION_SORT_DEFINITION: SimulationDefinition<number[], ArrayState, SortingMetrics> = {
  id: 'selection-sort',
  slug: 'selection-sort',
  title: 'Selection Sort Algorithm',
  subject: 'Data Structures & Algorithms',
  subjectId: 'dsa',
  category: 'Sorting Algorithms',
  difficulty: 'Beginner',
  visualizationType: 'array',
  defaultInput: [29, 10, 14, 37, 13],
  description:
    'Trace how the algorithm divides the array into sorted and unsorted subarrays, iteratively finding the minimum remaining element.',
  complexity: {
    timeBest: 'O(n²)',
    timeAverage: 'O(n²)',
    timeWorst: 'O(n²)',
    spaceComplexity: 'O(1) auxiliary',
  },
  learningObjectives: [
    'Understand how an array is partitioned into sorted (left) and unsorted (right) segments.',
    'Observe the linear scan to find the minimum element in the unsorted subarray.',
    'Verify that selection sort performs at most O(n) swaps overall.',
    'Analyze why time complexity remains O(n²) even on an already-sorted array.',
  ],
  pseudocode: [
    { lineNumber: 1, code: 'procedure selectionSort(A : list of sortable items)', indent: 0 },
    { lineNumber: 2, code: 'n := length(A)', indent: 1 },
    { lineNumber: 3, code: 'for i := 0 to n - 2 do', indent: 1 },
    { lineNumber: 4, code: 'minIdx := i', indent: 2 },
    { lineNumber: 5, code: 'for j := i + 1 to n - 1 do', indent: 2 },
    { lineNumber: 6, code: 'if A[j] < A[minIdx] then minIdx := j', indent: 3 },
    { lineNumber: 7, code: 'if minIdx != i then', indent: 2 },
    { lineNumber: 8, code: 'swap(A[i], A[minIdx])', indent: 3 },
    { lineNumber: 9, code: 'return A', indent: 1 },
  ],
  executor: new SelectionSortExecutor(),
};

export const BINARY_SEARCH_DEFINITION: SimulationDefinition<
  BinarySearchInput,
  BinarySearchState,
  BinarySearchMetrics
> = {
  id: 'binary-search',
  slug: 'binary-search',
  title: 'Binary Search Algorithm',
  subject: 'Data Structures & Algorithms',
  subjectId: 'dsa',
  category: 'Searching Algorithms',
  difficulty: 'Beginner',
  visualizationType: 'array',
  defaultInput: {
    array: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91],
    target: 23,
  },
  description:
    'Watch logarithmic divide-and-conquer searching unfold across a sorted array by halving the search space on each comparison.',
  complexity: {
    timeBest: 'O(1)',
    timeAverage: 'O(log n)',
    timeWorst: 'O(log n)',
    spaceComplexity: 'O(1) auxiliary',
  },
  learningObjectives: [
    'Understand why monotonic sorting is a mandatory precondition for binary search.',
    'Observe how low, mid, and high pointers narrow the search boundary.',
    'Witness logarithmic halving of the search space on each comparison.',
    'Trace how mid is calculated without 32-bit integer overflow.',
  ],
  pseudocode: [
    { lineNumber: 1, code: 'function binarySearch(A, target):', indent: 0 },
    { lineNumber: 2, code: 'low := 0, high := length(A) - 1', indent: 1 },
    { lineNumber: 3, code: 'while low <= high do', indent: 1 },
    { lineNumber: 4, code: 'mid := low + (high - low) / 2', indent: 2 },
    { lineNumber: 5, code: 'if A[mid] == target then return mid', indent: 2 },
    { lineNumber: 6, code: 'else if A[mid] < target then low := mid + 1', indent: 2 },
    { lineNumber: 7, code: 'else high := mid - 1', indent: 2 },
    { lineNumber: 8, code: 'return -1 // target not found', indent: 1 },
  ],
  executor: new BinarySearchExecutor(),
};

export const STACK_DEFINITION: SimulationDefinition<StackInput, StackState, StackMetrics> = {
  id: 'stack-operations',
  slug: 'stack-operations',
  title: 'Stack Operations (LIFO)',
  subject: 'Data Structures & Algorithms',
  subjectId: 'dsa',
  category: 'Stacks (LIFO)',
  difficulty: 'Beginner',
  visualizationType: 'memory',
  defaultInput: {
    capacity: 6,
    operations: [
      { op: 'push', value: 15 },
      { op: 'push', value: 42 },
      { op: 'push', value: 88 },
      { op: 'peek' },
      { op: 'pop' },
      { op: 'push', value: 99 },
      { op: 'push', value: 33 },
      { op: 'push', value: 71 },
      { op: 'push', value: 50 },
      { op: 'push', value: 100 }, // Overflow test
      { op: 'isEmpty' },
    ],
  },
  description:
    'Visualize Last-In First-Out (LIFO) stack mechanisms, top pointer movement, and push/pop overflow and underflow boundaries.',
  complexity: {
    timeBest: 'O(1) push/pop/peek',
    timeAverage: 'O(1) amortized',
    timeWorst: 'O(1) push/pop',
    spaceComplexity: 'O(n) bounded storage',
  },
  learningObjectives: [
    'Observe the LIFO (Last-In First-Out) discipline where insertions and removals occur solely at TOP.',
    'Trace how the top index increments on push and decrements on pop.',
    'Understand stack overflow boundary conditions when capacity is exceeded.',
    'Understand stack underflow conditions when popping from an empty stack.',
  ],
  pseudocode: [
    { lineNumber: 1, code: 'class Stack(capacity):', indent: 0 },
    { lineNumber: 2, code: 'if isFull() then throw StackOverflow', indent: 1 },
    { lineNumber: 3, code: 'top := top + 1', indent: 1 },
    { lineNumber: 4, code: 'elements[top] := value', indent: 1 },
    { lineNumber: 5, code: 'if isEmpty() then throw StackUnderflow', indent: 1 },
    { lineNumber: 6, code: 'val := elements[top]', indent: 1 },
    { lineNumber: 7, code: 'top := top - 1', indent: 1 },
    { lineNumber: 8, code: 'return val', indent: 1 },
  ],
  executor: new StackExecutor(),
};

export const QUEUE_DEFINITION: SimulationDefinition<QueueInput, QueueState, QueueMetrics> = {
  id: 'queue-operations',
  slug: 'queue-operations',
  title: 'Queue Operations (FIFO)',
  subject: 'Data Structures & Algorithms',
  subjectId: 'dsa',
  category: 'Queues (FIFO)',
  difficulty: 'Beginner',
  visualizationType: 'timeline',
  defaultInput: {
    capacity: 6,
    operations: [
      { op: 'enqueue', value: 10 },
      { op: 'enqueue', value: 20 },
      { op: 'enqueue', value: 30 },
      { op: 'front' },
      { op: 'rear' },
      { op: 'dequeue' },
      { op: 'enqueue', value: 40 },
      { op: 'enqueue', value: 50 },
      { op: 'dequeue' },
      { op: 'enqueue', value: 60 },
      { op: 'isEmpty' },
    ],
  },
  description:
    'Observe First-In First-Out (FIFO) queue dynamics with dual FRONT and REAR pointer tracking across a bounded circular buffer.',
  complexity: {
    timeBest: 'O(1) enqueue/dequeue',
    timeAverage: 'O(1) amortized',
    timeWorst: 'O(1) operations',
    spaceComplexity: 'O(n) bounded storage',
  },
  learningObjectives: [
    'Observe the FIFO (First-In First-Out) discipline: enqueue at REAR, dequeue at FRONT.',
    'Trace independent movements of FRONT and REAR index pointers.',
    'Learn how modulo arithmetic (rear + 1) % size allows circular buffer wrapping.',
    'Examine boundary states: queue full vs queue empty conditions.',
  ],
  pseudocode: [
    { lineNumber: 1, code: 'class CircularQueue(capacity):', indent: 0 },
    { lineNumber: 2, code: 'if isFull() then throw QueueFull', indent: 1 },
    { lineNumber: 3, code: 'elements[rear] := value', indent: 1 },
    { lineNumber: 4, code: 'rear := (rear + 1) % capacity', indent: 1 },
    { lineNumber: 5, code: 'if isEmpty() then throw QueueEmpty', indent: 1 },
    { lineNumber: 6, code: 'val := elements[front]', indent: 1 },
    { lineNumber: 7, code: 'front := (front + 1) % capacity', indent: 1 },
    { lineNumber: 8, code: 'return val', indent: 1 },
  ],
  executor: new QueueExecutor(),
};

export const FCFS_DEFINITION: SimulationDefinition<FCFSSchedulingInput, CPUState, FCFSMetrics> = {
  id: 'fcfs-scheduling',
  slug: 'fcfs-scheduling',
  title: 'FCFS CPU Scheduling',
  subject: 'Operating Systems',
  subjectId: 'os',
  category: 'CPU Scheduling',
  difficulty: 'Intermediate',
  visualizationType: 'timeline',
  defaultInput: {
    processes: [
      { id: 'P1', arrivalTime: 0, burstTime: 4 },
      { id: 'P2', arrivalTime: 1, burstTime: 3 },
      { id: 'P3', arrivalTime: 2, burstTime: 1 },
      { id: 'P4', arrivalTime: 3, burstTime: 2 },
    ],
  },
  description:
    'Simulate non-preemptive First-Come First-Served process dispatching on a multi-process timeline, calculating CT, TAT, WT, and the Convoy Effect.',
  complexity: {
    timeBest: 'O(n log n) sorting by AT',
    timeAverage: 'O(n log n)',
    timeWorst: 'O(n log n)',
    spaceComplexity: 'O(n) process table',
  },
  learningObjectives: [
    'Understand non-preemptive scheduling where a process retains the CPU until completion.',
    'Calculate Completion Time (CT), Turnaround Time (TAT = CT - AT), and Waiting Time (WT = TAT - BT).',
    'Evaluate system throughput, Average Waiting Time (AWT), and Average Turnaround Time (ATAT).',
    'Observe CPU idle time gaps when no processes have arrived at current time t.',
  ],
  pseudocode: [
    { lineNumber: 1, code: 'procedure scheduleFCFS(processes):', indent: 0 },
    { lineNumber: 2, code: 'sort processes by arrivalTime ascending', indent: 1 },
    { lineNumber: 3, code: 'currentTime := 0', indent: 1 },
    { lineNumber: 4, code: 'for p in processes do', indent: 1 },
    { lineNumber: 5, code: 'if currentTime < p.arrivalTime then currentTime := p.arrivalTime', indent: 2 },
    { lineNumber: 6, code: 'p.startTime := currentTime', indent: 2 },
    { lineNumber: 7, code: 'p.waitingTime := p.startTime - p.arrivalTime', indent: 2 },
    { lineNumber: 8, code: 'currentTime := currentTime + p.burstTime', indent: 2 },
    { lineNumber: 9, code: 'p.completionTime := currentTime', indent: 2 },
    { lineNumber: 10, code: 'p.turnaroundTime := p.completionTime - p.arrivalTime', indent: 2 },
  ],
  executor: new FCFSSchedulingExecutor(),
};

/**
 * Registry storing all registered simulation definitions.
 */
class SimulationRegistry {
  private registry: Map<string, SimulationDefinition<any, any, any>> = new Map();

  constructor() {
    this.register(BUBBLE_SORT_DEFINITION);
    this.register(SELECTION_SORT_DEFINITION);
    this.register(BINARY_SEARCH_DEFINITION);
    this.register(STACK_DEFINITION);
    this.register(QUEUE_DEFINITION);
    this.register(FCFS_DEFINITION);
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
    const unique = new Map<string, SimulationDefinition<any, any, any>>();
    for (const def of this.registry.values()) {
      unique.set(def.id, def);
    }
    return Array.from(unique.values());
  }
}

export const simulationRegistry = new SimulationRegistry();
