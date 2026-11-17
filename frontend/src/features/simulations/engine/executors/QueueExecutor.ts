import { SimulationExecutor } from '../types/simulation';
import { SimulationStep } from '../types/step';
import { QueueState } from '../types/states';

export type QueueOpType = 'enqueue' | 'dequeue' | 'front' | 'rear' | 'isEmpty';

export interface QueueOperation {
  op: QueueOpType;
  value?: number;
}

export interface QueueInput {
  capacity?: number;
  operations: QueueOperation[];
}

export interface QueueMetrics {
  currentSize: number;
  capacity: number;
  frontIndex: number;
  rearIndex: number;
  enqueueCount: number;
  dequeueCount: number;
  isFull: boolean;
  isEmpty: boolean;
}

export class QueueExecutor implements SimulationExecutor<QueueInput, QueueState, QueueMetrics> {
  public readonly simulationId = 'queue-operations';
  public readonly defaultCapacity = 6;
  public readonly maxCapacityLimit = 10;

  public validateInput(input: QueueInput): { isValid: boolean; error?: string } {
    if (!input || !Array.isArray(input.operations)) {
      return { isValid: false, error: 'Input must provide a list of queue operations.' };
    }
    const cap = input.capacity || this.defaultCapacity;
    if (cap < 2 || cap > this.maxCapacityLimit) {
      return {
        isValid: false,
        error: `Queue capacity must be between 2 and ${this.maxCapacityLimit}.`,
      };
    }
    for (const op of input.operations) {
      if (!['enqueue', 'dequeue', 'front', 'rear', 'isEmpty'].includes(op.op)) {
        return { isValid: false, error: `Invalid operation: ${op.op}` };
      }
      if (op.op === 'enqueue' && (typeof op.value !== 'number' || isNaN(op.value))) {
        return { isValid: false, error: 'Enqueue operation requires a valid numeric value.' };
      }
    }
    return { isValid: true };
  }

  public execute(input: QueueInput): SimulationStep<QueueState, QueueMetrics>[] {
    const steps: SimulationStep<QueueState, QueueMetrics>[] = [];
    const capacity = Math.min(input.capacity || this.defaultCapacity, this.maxCapacityLimit);
    const operations = input.operations || [];

    // Bounded buffer representation
    const items: (number | null)[] = Array(capacity).fill(null);
    let front = 0;
    let rear = 0;
    let size = 0;

    let enqueueCount = 0;
    let dequeueCount = 0;
    let stepNumber = 0;

    const recordStep = (
      state: QueueState,
      operation: string,
      explanation: string,
      pseudocodeLine: number,
      status: 'running' | 'completed' = 'running',
    ) => {
      steps.push({
        stepNumber: stepNumber++,
        state: {
          ...state,
          items: [...state.items],
        },
        operation,
        explanation,
        pseudocodeLine,
        metrics: {
          currentSize: state.size,
          capacity,
          frontIndex: state.front,
          rearIndex: state.rear,
          enqueueCount,
          dequeueCount,
          isFull: state.size === capacity,
          isEmpty: state.size === 0,
        },
        status,
      });
    };

    // Step 0: Initial State
    recordStep(
      {
        type: 'queue',
        items: [...items],
        front: 0,
        rear: 0,
        size: 0,
        capacity,
        lastAction: 'idle',
      },
      'INITIALIZE',
      `Initialized circular queue with capacity ${capacity}. FRONT = 0, REAR = 0, Size = 0.`,
      1,
      operations.length === 0 ? 'completed' : 'running',
    );

    if (operations.length === 0) {
      return steps;
    }

    for (let i = 0; i < operations.length; i++) {
      const task = operations[i];
      const isLast = i === operations.length - 1;

      switch (task.op) {
        case 'enqueue': {
          const val = task.value ?? 0;
          if (size >= capacity) {
            // Queue Full
            recordStep(
              {
                type: 'queue',
                items: [...items],
                front,
                rear,
                size,
                capacity,
                lastAction: 'full',
                lastValue: val,
              },
              'QUEUE_FULL',
              `Cannot enqueue ${val}! Queue is completely full (size = ${size}/${capacity}). Enqueue rejected.`,
              3,
              isLast ? 'completed' : 'running',
            );
          } else {
            enqueueCount++;
            items[rear] = val;
            const insertSlot = rear;
            rear = (rear + 1) % capacity;
            size++;

            recordStep(
              {
                type: 'queue',
                items: [...items],
                front,
                rear,
                size,
                capacity,
                lastAction: 'enqueue',
                lastValue: val,
              },
              'ENQUEUE',
              `Enqueued ${val} at REAR slot [${insertSlot}]. Advanced REAR to (${insertSlot} + 1) % ${capacity} = ${rear}. Size: ${size}/${capacity}.`,
              4,
              isLast ? 'completed' : 'running',
            );
          }
          break;
        }

        case 'dequeue': {
          if (size === 0) {
            // Queue Empty
            recordStep(
              {
                type: 'queue',
                items: [...items],
                front,
                rear,
                size,
                capacity,
                lastAction: 'empty',
              },
              'QUEUE_EMPTY',
              `Cannot dequeue! Queue is empty (size = 0). Dequeue rejected.`,
              6,
              isLast ? 'completed' : 'running',
            );
          } else {
            dequeueCount++;
            const removedVal = items[front]!;
            items[front] = null;
            const removeSlot = front;
            front = (front + 1) % capacity;
            size--;

            recordStep(
              {
                type: 'queue',
                items: [...items],
                front,
                rear,
                size,
                capacity,
                lastAction: 'dequeue',
                dequeuedValue: removedVal,
              },
              'DEQUEUE',
              `Dequeued ${removedVal} from FRONT slot [${removeSlot}]. Advanced FRONT to (${removeSlot} + 1) % ${capacity} = ${front}. Size: ${size}/${capacity}.`,
              8,
              isLast ? 'completed' : 'running',
            );
          }
          break;
        }

        case 'front': {
          if (size === 0) {
            recordStep(
              {
                type: 'queue',
                items: [...items],
                front,
                rear,
                size,
                capacity,
                lastAction: 'front',
              },
              'FRONT_EMPTY',
              'Inspecting FRONT: Queue is currently empty. No front item exists.',
              10,
              isLast ? 'completed' : 'running',
            );
          } else {
            const frontVal = items[front]!;
            recordStep(
              {
                type: 'queue',
                items: [...items],
                front,
                rear,
                size,
                capacity,
                lastAction: 'front',
                lastValue: frontVal,
              },
              'FRONT_PEEK',
              `FRONT points to slot [${front}] with value ${frontVal}. Queue elements remain unchanged.`,
              10,
              isLast ? 'completed' : 'running',
            );
          }
          break;
        }

        case 'rear': {
          if (size === 0) {
            recordStep(
              {
                type: 'queue',
                items: [...items],
                front,
                rear,
                size,
                capacity,
                lastAction: 'rear',
              },
              'REAR_EMPTY',
              'Inspecting REAR: Queue is empty. No elements present.',
              11,
              isLast ? 'completed' : 'running',
            );
          } else {
            const lastInsertedIndex = (rear - 1 + capacity) % capacity;
            const rearVal = items[lastInsertedIndex]!;
            recordStep(
              {
                type: 'queue',
                items: [...items],
                front,
                rear,
                size,
                capacity,
                lastAction: 'rear',
                lastValue: rearVal,
              },
              'REAR_PEEK',
              `Last inserted item at REAR slot [${lastInsertedIndex}] has value ${rearVal}. Next insertion target is slot [${rear}].`,
              11,
              isLast ? 'completed' : 'running',
            );
          }
          break;
        }

        case 'isEmpty': {
          const empty = size === 0;
          recordStep(
            {
              type: 'queue',
              items: [...items],
              front,
              rear,
              size,
              capacity,
              lastAction: 'isEmpty',
            },
            'IS_EMPTY',
            empty
              ? 'Checking isEmpty(): Queue is EMPTY (size = 0, FRONT == REAR).'
              : `Checking isEmpty(): Queue is NOT empty. Contains ${size} active item(s).`,
            13,
            isLast ? 'completed' : 'running',
          );
          break;
        }
      }
    }

    if (steps.length > 0 && steps[steps.length - 1].status !== 'completed') {
      const last = steps[steps.length - 1];
      recordStep(
        { ...last.state },
        'COMPLETE',
        `Queue sequence execution completed. Final size: ${size}/${capacity}. Enqueues: ${enqueueCount}, Dequeues: ${dequeueCount}.`,
        15,
        'completed',
      );
    }

    return steps;
  }
}

