/**
 * Specialized domain state interfaces for the SimuLab simulation engine.
 * Discriminated by domain and visualization requirements.
 */

export interface ArrayElementMeta {
  index: number;
  value: number;
  status: 'idle' | 'comparing' | 'swapping' | 'sorted' | 'active';
}

export interface ArrayState {
  type: 'array';
  array: number[];
  comparingIndices?: [number, number];
  swappingIndices?: [number, number];
  sortedIndices: number[];
  activeIndices?: number[];
  pivotIndex?: number;
  minIndex?: number; // Selection sort: tracks index of current minimum element
}

export interface BinarySearchState {
  type: 'binary-search';
  array: number[];
  target: number;
  low: number;
  mid: number;
  high: number;
  activeRange: [number, number]; // [low, high]
  foundIndex: number; // -1 if not found
  status: 'searching' | 'found' | 'not_found';
  eliminatedIndices: number[];
}

export interface StackState {
  type: 'stack';
  items: number[];
  maxCapacity: number;
  topIndex: number; // -1 when empty
  lastAction?: 'push' | 'pop' | 'peek' | 'isEmpty' | 'overflow' | 'underflow' | 'idle';
  lastValue?: number;
  peekedValue?: number;
  overflowAlert?: boolean;
  underflowAlert?: boolean;
}

export interface QueueState {
  type: 'queue';
  items: (number | null)[];
  front: number;
  rear: number;
  size: number;
  capacity: number;
  lastAction?: 'enqueue' | 'dequeue' | 'front' | 'rear' | 'isEmpty' | 'full' | 'empty' | 'idle';
  lastValue?: number;
  dequeuedValue?: number;
}

export interface GraphNode {
  id: string;
  label: string;
  state: 'unvisited' | 'visiting' | 'visited';
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  weight?: number;
  state: 'default' | 'traversed' | 'active';
}

export interface GraphState {
  type: 'graph';
  nodes: GraphNode[];
  edges: GraphEdge[];
  currentNodeId?: string;
  visitedNodeIds: string[];
}

export interface TreeNode {
  id: string;
  val: number;
  leftId?: string;
  rightId?: string;
  state: 'default' | 'active' | 'found' | 'visited';
}

export interface TreeState {
  type: 'tree';
  nodes: Record<string, TreeNode>;
  rootId?: string;
  activeNodeId?: string;
}

export interface CPUProcess {
  id: string;
  name: string;
  arrivalTime: number;
  burstTime: number;
  remainingTime: number;
  state: 'ready' | 'running' | 'waiting' | 'completed';
  waitingTime: number;
  turnaroundTime: number;
  completionTime?: number;
}

export interface GanttBlock {
  processId: string;
  processName: string;
  startTime: number;
  endTime: number;
}

export interface CPUState {
  type: 'cpu';
  processes: CPUProcess[];
  currentProcessId?: string;
  currentTime: number;
  ganttChart: GanttBlock[];
  readyQueueIds: string[];
}

export interface MemoryBlock {
  id: string;
  address: string;
  size: number;
  allocated: boolean;
  processId?: string;
  label?: string;
}

export interface MemoryState {
  type: 'memory';
  blocks: MemoryBlock[];
  totalMemory: number;
  usedMemory: number;
  freeMemory: number;
}

export interface NetworkPacket {
  id: string;
  source: string;
  destination: string;
  seqNumber: number;
  ackNumber?: number;
  flags: string[];
  status: 'transmitting' | 'received' | 'dropped';
}

export interface NetworkNode {
  id: string;
  name: string;
  type: 'client' | 'router' | 'server';
}

export interface NetworkState {
  type: 'network';
  nodes: NetworkNode[];
  activePackets: NetworkPacket[];
  currentHop?: string;
}

export type SimulationDomainState =
  | ArrayState
  | BinarySearchState
  | StackState
  | QueueState
  | GraphState
  | TreeState
  | CPUState
  | MemoryState
  | NetworkState;

