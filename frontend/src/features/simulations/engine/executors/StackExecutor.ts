import { SimulationExecutor } from '../types/simulation';
import { SimulationStep } from '../types/step';
import { StackState } from '../types/states';

export type StackOpType = 'push' | 'pop' | 'peek' | 'isEmpty';

export interface StackOperation {
  op: StackOpType;
  value?: number;
}

export interface StackInput {
  capacity?: number;
  operations: StackOperation[];
}

export interface StackMetrics {
  currentSize: number;
  maxCapacity: number;
  pushCount: number;
  popCount: number;
  overflowCount: number;
  underflowCount: number;
}

export class StackExecutor implements SimulationExecutor<StackInput, StackState, StackMetrics> {
  public readonly simulationId = 'stack-operations';
  public readonly defaultCapacity = 6;
  public readonly maxCapacityLimit = 10;

  public validateInput(input: StackInput): { isValid: boolean; error?: string } {
    if (!input || !Array.isArray(input.operations)) {
      return { isValid: false, error: 'Input must provide a list of operations.' };
    }
    const cap = input.capacity || this.defaultCapacity;
    if (cap < 2 || cap > this.maxCapacityLimit) {
      return {
        isValid: false,
        error: `Stack capacity must be between 2 and ${this.maxCapacityLimit}.`,
      };
    }
    for (const op of input.operations) {
      if (!['push', 'pop', 'peek', 'isEmpty'].includes(op.op)) {
        return { isValid: false, error: `Invalid operation: ${op.op}` };
      }
      if (op.op === 'push' && (typeof op.value !== 'number' || isNaN(op.value))) {
        return { isValid: false, error: 'Push operation requires a valid numeric value.' };
      }
    }
    return { isValid: true };
  }

  public execute(input: StackInput): SimulationStep<StackState, StackMetrics>[] {
    const steps: SimulationStep<StackState, StackMetrics>[] = [];
    const capacity = Math.min(input.capacity || this.defaultCapacity, this.maxCapacityLimit);
    const operations = input.operations || [];

    const items: number[] = [];
    let pushCount = 0;
    let popCount = 0;
    let overflowCount = 0;
    let underflowCount = 0;
    let stepNumber = 0;

    const recordStep = (
      state: StackState,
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
          currentSize: state.items.length,
          maxCapacity: capacity,
          pushCount,
          popCount,
          overflowCount,
          underflowCount,
        },
        status,
      });
    };

    // Step 0: Initial State
    recordStep(
      {
        type: 'stack',
        items: [],
        maxCapacity: capacity,
        topIndex: -1,
        lastAction: 'idle',
      },
      'INITIALIZE',
      `Initialized empty Stack with fixed capacity ${capacity}. Pointer TOP = -1 (empty).`,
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
        case 'push': {
          const val = task.value ?? 0;
          if (items.length >= capacity) {
            // Stack Overflow!
            overflowCount++;
            recordStep(
              {
                type: 'stack',
                items: [...items],
                maxCapacity: capacity,
                topIndex: items.length - 1,
                lastAction: 'overflow',
                lastValue: val,
                overflowAlert: true,
              },
              'STACK_OVERFLOW',
              `Cannot push ${val}! Stack is full (capacity = ${capacity}). Stack Overflow occurred!`,
              2,
              isLast ? 'completed' : 'running',
            );
          } else {
            pushCount++;
            items.push(val);
            const newTop = items.length - 1;
            recordStep(
              {
                type: 'stack',
                items: [...items],
                maxCapacity: capacity,
                topIndex: newTop,
                lastAction: 'push',
                lastValue: val,
              },
              'PUSH',
              `Pushed ${val} onto top of stack. Incrementing TOP to index ${newTop}. Size: ${items.length}/${capacity}.`,
              4,
              isLast ? 'completed' : 'running',
            );
          }
          break;
        }

        case 'pop': {
          if (items.length === 0) {
            // Stack Underflow!
            underflowCount++;
            recordStep(
              {
                type: 'stack',
                items: [],
                maxCapacity: capacity,
                topIndex: -1,
                lastAction: 'underflow',
                underflowAlert: true,
              },
              'STACK_UNDERFLOW',
              `Cannot pop! Stack is completely empty (TOP = -1). Stack Underflow occurred!`,
              6,
              isLast ? 'completed' : 'running',
            );
          } else {
            popCount++;
            const poppedVal = items.pop()!;
            const newTop = items.length - 1;
            recordStep(
              {
                type: 'stack',
                items: [...items],
                maxCapacity: capacity,
                topIndex: newTop,
                lastAction: 'pop',
                lastValue: poppedVal,
              },
              'POP',
              `Popped element ${poppedVal} from top of stack. Decrementing TOP to index ${newTop}. Size: ${items.length}/${capacity}.`,
              8,
              isLast ? 'completed' : 'running',
            );
          }
          break;
        }

        case 'peek': {
          if (items.length === 0) {
            recordStep(
              {
                type: 'stack',
                items: [],
                maxCapacity: capacity,
                topIndex: -1,
                lastAction: 'peek',
              },
              'PEEK_EMPTY',
              'Peek operation: Stack is empty. No top element exists.',
              10,
              isLast ? 'completed' : 'running',
            );
          } else {
            const peekVal = items[items.length - 1];
            recordStep(
              {
                type: 'stack',
                items: [...items],
                maxCapacity: capacity,
                topIndex: items.length - 1,
                lastAction: 'peek',
                peekedValue: peekVal,
              },
              'PEEK',
              `Inspecting top element without removing it. TOP[${items.length - 1}] = ${peekVal}. Stack remains unchanged.`,
              10,
              isLast ? 'completed' : 'running',
            );
          }
          break;
        }

        case 'isEmpty': {
          const empty = items.length === 0;
          recordStep(
            {
              type: 'stack',
              items: [...items],
              maxCapacity: capacity,
              topIndex: items.length - 1,
              lastAction: 'isEmpty',
            },
            'IS_EMPTY',
            empty
              ? 'Checking isEmpty(): Stack is EMPTY (TOP = -1, size = 0).'
              : `Checking isEmpty(): Stack is NOT empty. Contains ${items.length} element(s).`,
            12,
            isLast ? 'completed' : 'running',
          );
          break;
        }
      }
    }

    // Final completion step if not already marked completed
    if (steps.length > 0 && steps[steps.length - 1].status !== 'completed') {
      const last = steps[steps.length - 1];
      recordStep(
        { ...last.state },
        'COMPLETE',
        `Stack operations sequence completed. Final size: ${items.length}/${capacity}. Total pushes: ${pushCount}, pops: ${popCount}.`,
        14,
        'completed',
      );
    }

    return steps;
  }
}

