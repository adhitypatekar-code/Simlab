import { Simulation, Subject } from '@/types';
import { SIMULATIONS } from './simulations';

const countAvailable = (subjectId: Subject['id'], category?: Simulation['category']) =>
  SIMULATIONS.filter(
    (simulation) =>
      simulation.subjectId === subjectId &&
      simulation.status === 'available' &&
      (category === undefined || simulation.category === category),
  ).length;

export const SUBJECTS: Subject[] = [
  {
    id: 'dsa',
    name: 'Data Structures & Algorithms',
    shortName: 'DSA',
    title: 'Data Structures & Algorithms Visual Lab',
    description:
      'Master memory structures, recursive algorithms, sorting mechanics, and graph traversals through step-by-step state animations.',
    accentColor: '#3563E9', // Royal Blue
    badgeBg: '#EAF1FF',
    iconName: 'Code2',
    topicCount: 7,
    simulationCount: countAvailable('dsa'),
    features: ['Array pointer manipulation', 'Recursive tree unfolds', 'Graph pathfinding'],
    topics: [
      {
        id: 'sorting',
        name: 'Sorting Algorithms',
        description: 'Understand comparison sorts, partitioning, and divide-and-conquer strategies.',
        simulationCount: countAvailable('dsa', 'Sorting Algorithms'),
        items: ['Bubble Sort', 'Selection Sort', 'Insertion Sort', 'Merge Sort', 'Quick Sort'],
      },
      {
        id: 'searching',
        name: 'Searching Algorithms',
        description: 'Analyze linear search vs. logarithmic divide-and-conquer approaches.',
        simulationCount: countAvailable('dsa', 'Searching Algorithms'),
        items: ['Linear Search', 'Binary Search', 'Interpolation Search'],
      },
      {
        id: 'stacks',
        name: 'Stacks (LIFO)',
        description: 'Inspect push, pop, call stack frames, and bracket matching applications.',
        simulationCount: countAvailable('dsa', 'Stacks (LIFO)'),
        items: ['Push & Pop Operations', 'Monotonic Stack', 'Expression Evaluation'],
      },
      {
        id: 'queues',
        name: 'Queues (FIFO)',
        description: 'Observe FIFO queues, circular buffers, and priority queue binary heaps.',
        simulationCount: countAvailable('dsa', 'Queues (FIFO)'),
        items: ['Standard Queue', 'Circular Queue', 'Deque Operations'],
      },
      {
        id: 'linked-lists',
        name: 'Linked Lists',
        description: 'Visual pointer manipulation across singly, doubly, and circular linked nodes.',
        simulationCount: countAvailable('dsa', 'Linked Lists'),
        items: ['Singly Linked List', 'Doubly Linked List', 'Cycle Detection'],
      },
      {
        id: 'trees',
        name: 'Trees & Hierarchies',
        description: 'Binary search tree rebalancing, pre/in/post-order traversals, and AVL rotations.',
        simulationCount: countAvailable('dsa', 'Trees & Hierarchies'),
        items: ['Binary Search Tree', 'Tree Traversals', 'AVL Tree Rotations'],
      },
      {
        id: 'graphs',
        name: 'Graphs & Networks',
        description: 'Adjacency matrix vs. list models, BFS, DFS, and shortest-path pathfinding.',
        simulationCount: countAvailable('dsa', 'Graphs & Networks'),
        items: ['Breadth-First Search', 'Depth-First Search', "Dijkstra's Shortest Path"],
      },
    ],
  },
  {
    id: 'os',
    name: 'Operating Systems',
    shortName: 'OS',
    title: 'Operating Systems Kernel & Architecture Lab',
    description:
      'Demystify kernel-level process scheduling, virtual memory paging, address translation, and race condition synchronization.',
    accentColor: '#14B8A6', // Teal
    badgeBg: '#CCFBF1',
    iconName: 'Cpu',
    topicCount: 5,
    simulationCount: countAvailable('os'),
    features: ['Interactive Gantt charts', 'Page table MMU walks', 'Resource allocation graphs'],
    topics: [
      {
        id: 'process-management',
        name: 'Process Management',
        description: 'Process control blocks (PCB), lifecycle transitions, context switches, and fork/exec semantics.',
        simulationCount: countAvailable('os', 'Process Management'),
        items: ['Process States', 'Context Switching', 'Inter-Process Communication'],
      },
      {
        id: 'cpu-scheduling',
        name: 'CPU Scheduling',
        description: 'Non-preemptive and preemptive scheduling policies evaluated on waiting and turnaround times.',
        simulationCount: countAvailable('os', 'CPU Scheduling'),
        items: ['First-Come First-Served (FCFS)', 'Shortest Job First (SJF)', 'Round Robin (RR)', 'Priority Scheduling'],
      },
      {
        id: 'deadlocks',
        name: 'Deadlocks & Concurrency',
        description: "Resource graphs, Coffman conditions, critical sections, semaphores, and Banker's safety checks.",
        simulationCount: countAvailable('os', 'Deadlocks & Concurrency'),
        items: ["Banker's Algorithm", 'Resource Allocation Graphs', 'Dining Philosophers'],
      },
      {
        id: 'memory-management',
        name: 'Memory Management',
        description: 'Contiguous allocation, internal/external fragmentation, and dynamic partitioning fits.',
        simulationCount: countAvailable('os', 'Memory Management'),
        items: ['First Fit / Best Fit / Worst Fit', 'Compaction', 'Fixed Partitioning'],
      },
      {
        id: 'virtual-memory',
        name: 'Virtual Memory & Paging',
        description: 'Page tables, TLB hits/misses, inverted tables, and page replacement algorithms.',
        simulationCount: countAvailable('os', 'Virtual Memory & Paging'),
        items: ['Paging Translation', 'LRU Page Replacement', 'FIFO Page Replacement'],
      },
    ],
  },
  {
    id: 'oop',
    name: 'Object-Oriented Programming',
    shortName: 'OOP',
    title: 'Object-Oriented Architecture & Memory Lab',
    description:
      'Inspect object memory layouts on the stack and heap, virtual method dispatch tables (vtable), and inheritance hierarchy graphs.',
    accentColor: '#8B5CF6', // Violet
    badgeBg: '#EDE9FE',
    iconName: 'Box',
    topicCount: 5,
    simulationCount: countAvailable('oop'),
    features: ['vtable pointer inspection', 'Stack vs. Heap allocations', 'Inheritance memory slicing'],
    topics: [
      {
        id: 'classes-objects',
        name: 'Classes and Objects',
        description: 'Class blueprints, object instantiation, and memory mapping for member variables.',
        simulationCount: countAvailable('oop', 'Classes and Objects'),
        items: ['Object Instantiation', 'Stack vs Heap Layout', 'Constructor / Destructor Lifecycle'],
      },
      {
        id: 'encapsulation',
        name: 'Encapsulation & Scope',
        description: 'Data hiding, access modifiers (public, private, protected), and immutable state patterns.',
        simulationCount: countAvailable('oop', 'Encapsulation & Scope'),
        items: ['Access Control Boundaries', 'Getters / Setters Contracts', 'Data Hiding Guardrails'],
      },
      {
        id: 'inheritance',
        name: 'Inheritance Hierarchies',
        description: 'Single, multiple, and multi-level inheritance; base constructor chaining and object slicing.',
        simulationCount: countAvailable('oop', 'Inheritance Hierarchies'),
        items: ['Base vs Derived Layout', 'Constructor Chaining', 'Object Slicing Hazards'],
      },
      {
        id: 'polymorphism',
        name: 'Polymorphism & Dynamic Dispatch',
        description: 'Virtual functions, runtime method resolution, virtual method tables (vtables), and abstract contracts.',
        simulationCount: countAvailable('oop', 'Polymorphism & Dynamic Dispatch'),
        items: ['Vtable Memory Inspection', 'Method Overriding Resolution', 'Interface Contracts'],
      },
      {
        id: 'abstraction',
        name: 'Abstraction & Design Patterns',
        description: 'Abstract base classes, pure virtual interfaces, and decoupling design patterns.',
        simulationCount: countAvailable('oop', 'Abstraction & Design Patterns'),
        items: ['Pure Virtual Interfaces', 'Factory Method Pattern', 'Observer Architecture'],
      },
    ],
  },
  {
    id: 'cn',
    name: 'Computer Networks',
    shortName: 'CN',
    title: 'Computer Networks & Protocol Lab',
    description:
      'Follow packet journeys down the OSI stack, inspect IP headers, calculate CIDR subnets, and observe TCP congestion sliding windows.',
    accentColor: '#FF8A70', // Coral
    badgeBg: '#FFF1EE',
    iconName: 'Network',
    topicCount: 5,
    simulationCount: countAvailable('cn'),
    features: ['Interactive OSI header encapsulation', 'Sliding window buffer animations', 'CIDR subnet calculators'],
    topics: [
      {
        id: 'osi-model',
        name: 'OSI 7-Layer Model',
        description: 'Detailed encapsulation and decapsulation walkthrough from Application to Physical layer.',
        simulationCount: countAvailable('cn', 'OSI 7-Layer Model'),
        items: ['7-Layer Encapsulation Flow', 'Header Overhead Analysis', 'PDU Format Inspection'],
      },
      {
        id: 'tcp-ip',
        name: 'TCP/IP Architecture',
        description: 'Host-to-host and internet transport layers, socket multiplexing, and port addressing.',
        simulationCount: countAvailable('cn', 'TCP/IP Architecture'),
        items: ['TCP vs UDP Header Comparison', 'Port Multiplexing', 'IP Packet Structure'],
      },
      {
        id: 'tcp-handshake',
        name: 'TCP Handshake & Teardown',
        description: 'SYN, SYN-ACK, ACK 3-way connection establishment and FIN sequence teardown.',
        simulationCount: countAvailable('cn', 'TCP Handshake & Teardown'),
        items: ['3-Way Handshake Sequencing', 'Sequence & ACK Numbers', 'TCP State Transition Machine'],
      },
      {
        id: 'dns',
        name: 'DNS Resolution',
        description: 'Root servers, TLD name servers, recursive queries, and client-side caching.',
        simulationCount: countAvailable('cn', 'DNS Resolution'),
        items: ['Recursive vs Iterative Queries', 'DNS Record Types (A, CNAME, MX)', 'TTL Expiration'],
      },
      {
        id: 'routing',
        name: 'Routing Algorithms',
        description: 'Distance-vector (Bellman-Ford), link-state (OSPF/Dijkstra), and subnet address calculations.',
        simulationCount: countAvailable('cn', 'Routing Algorithms'),
        items: ['CIDR Subnetting Calculator', 'Distance Vector Protocols', 'Link-State Flooding'],
      },
    ],
  },
];
