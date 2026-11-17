import { SimulationExecutor } from '../types/simulation';
import { SimulationStep } from '../types/step';
import { CPUState, CPUProcess, GanttBlock } from '../types/states';

export interface ProcessInput {
  id: string;
  arrivalTime: number;
  burstTime: number;
}

export interface FCFSSchedulingInput {
  processes: ProcessInput[];
}

export interface FCFSMetrics {
  currentTime: number;
  totalProcesses: number;
  completedProcesses: number;
  averageWaitingTime: number;
  averageTurnaroundTime: number;
  cpuUtilization: number;
}

export class FCFSSchedulingExecutor
  implements SimulationExecutor<FCFSSchedulingInput, CPUState, FCFSMetrics>
{
  public readonly simulationId = 'fcfs-scheduling';
  public readonly maxProcesses = 8;

  public validateInput(input: FCFSSchedulingInput): { isValid: boolean; error?: string } {
    if (!input || !Array.isArray(input.processes) || input.processes.length === 0) {
      return { isValid: false, error: 'Must provide at least one process.' };
    }
    if (input.processes.length > this.maxProcesses) {
      return {
        isValid: false,
        error: `Maximum ${this.maxProcesses} processes allowed for clear visualization.`,
      };
    }
    for (const p of input.processes) {
      if (!p.id || typeof p.id !== 'string') {
        return { isValid: false, error: 'Each process must have a non-empty string ID.' };
      }
      if (typeof p.arrivalTime !== 'number' || p.arrivalTime < 0 || isNaN(p.arrivalTime)) {
        return { isValid: false, error: `Arrival time for ${p.id} must be a non-negative number.` };
      }
      if (typeof p.burstTime !== 'number' || p.burstTime <= 0 || isNaN(p.burstTime)) {
        return { isValid: false, error: `Burst time for ${p.id} must be a positive integer.` };
      }
    }
    return { isValid: true };
  }

  public execute(input: FCFSSchedulingInput): SimulationStep<CPUState, FCFSMetrics>[] {
    const steps: SimulationStep<CPUState, FCFSMetrics>[] = [];
    // Sort processes primarily by arrival time ascending, secondarily by original order
    const sortedInputs = [...input.processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
    const n = sortedInputs.length;

    // Initialize process state models
    const processes: CPUProcess[] = sortedInputs.map((p) => ({
      id: p.id,
      name: p.id,
      arrivalTime: p.arrivalTime,
      burstTime: p.burstTime,
      remainingTime: p.burstTime,
      state: 'ready',
      waitingTime: 0,
      turnaroundTime: 0,
    }));

    const ganttChart: GanttBlock[] = [];
    let currentTime = 0;
    let completedCount = 0;
    let stepNumber = 0;

    const calcMetrics = (): FCFSMetrics => {
      const completedList = processes.filter((p) => p.state === 'completed');
      const totalWT = completedList.reduce((acc, p) => acc + p.waitingTime, 0);
      const totalTAT = completedList.reduce((acc, p) => acc + p.turnaroundTime, 0);
      const totalBusyTime = ganttChart
        .filter((b) => b.processId !== 'IDLE')
        .reduce((acc, b) => acc + (b.endTime - b.startTime), 0);

      return {
        currentTime,
        totalProcesses: n,
        completedProcesses: completedCount,
        averageWaitingTime: completedList.length > 0 ? Number((totalWT / completedList.length).toFixed(2)) : 0,
        averageTurnaroundTime: completedList.length > 0 ? Number((totalTAT / completedList.length).toFixed(2)) : 0,
        cpuUtilization: currentTime > 0 ? Number(((totalBusyTime / currentTime) * 100).toFixed(1)) : 100,
      };
    };

    const recordStep = (
      state: CPUState,
      operation: string,
      explanation: string,
      pseudocodeLine: number,
      status: 'running' | 'completed' = 'running',
    ) => {
      steps.push({
        stepNumber: stepNumber++,
        state: {
          ...state,
          processes: state.processes.map((p) => ({ ...p })),
          ganttChart: state.ganttChart.map((g) => ({ ...g })),
          readyQueueIds: [...state.readyQueueIds],
        },
        operation,
        explanation,
        pseudocodeLine,
        metrics: calcMetrics(),
        status,
      });
    };

    // Step 0: Initialize
    recordStep(
      {
        type: 'cpu',
        processes,
        currentTime: 0,
        ganttChart: [],
        readyQueueIds: processes.filter((p) => p.arrivalTime === 0).map((p) => p.id),
      },
      'INITIALIZE',
      `Initialized FCFS Scheduler with ${n} processes sorted by arrival time. Current time t = 0.`,
      1,
    );

    for (let i = 0; i < n; i++) {
      const p = processes[i];

      // Handle CPU Idle time gap if process has not arrived yet
      if (currentTime < p.arrivalTime) {
        const idleStart = currentTime;
        const idleEnd = p.arrivalTime;
        currentTime = idleEnd;

        ganttChart.push({
          processId: 'IDLE',
          processName: 'CPU Idle',
          startTime: idleStart,
          endTime: idleEnd,
        });

        recordStep(
          {
            type: 'cpu',
            processes,
            currentTime,
            ganttChart: [...ganttChart],
            readyQueueIds: processes.filter((proc) => proc.arrivalTime <= currentTime && proc.state === 'ready').map((proc) => proc.id),
          },
          'CPU_IDLE',
          `No ready process at time t = ${idleStart}. CPU remains IDLE until ${p.id} arrives at t = ${idleEnd}.`,
          4,
        );
      }

      // Process arrives and is dispatched
      const startTime = currentTime;
      const waitingTime = startTime - p.arrivalTime;
      const completionTime = startTime + p.burstTime;
      const turnaroundTime = completionTime - p.arrivalTime;

      p.state = 'running';
      p.waitingTime = waitingTime;
      p.completionTime = completionTime;
      p.turnaroundTime = turnaroundTime;

      // Add to Gantt Chart
      ganttChart.push({
        processId: p.id,
        processName: p.name,
        startTime,
        endTime: completionTime,
      });

      recordStep(
        {
          type: 'cpu',
          processes,
          currentProcessId: p.id,
          currentTime: startTime,
          ganttChart: [...ganttChart],
          readyQueueIds: processes
            .filter((proc) => proc.arrivalTime <= startTime && proc.state === 'ready' && proc.id !== p.id)
            .map((proc) => proc.id),
        },
        `DISPATCH_${p.id}`,
        `Dispatching ${p.id} to CPU at t = ${startTime}. Arrived at t = ${p.arrivalTime}. Waiting Time = ${startTime} - ${p.arrivalTime} = ${waitingTime} ms.`,
        6,
      );

      // Process completes execution
      currentTime = completionTime;
      p.remainingTime = 0;
      p.state = 'completed';
      completedCount++;

      recordStep(
        {
          type: 'cpu',
          processes,
          currentTime,
          ganttChart: [...ganttChart],
          readyQueueIds: processes
            .filter((proc) => proc.arrivalTime <= currentTime && proc.state === 'ready')
            .map((proc) => proc.id),
        },
        `COMPLETE_${p.id}`,
        `Process ${p.id} finished execution at t = ${completionTime}. CT = ${completionTime}, TAT = ${completionTime} - ${p.arrivalTime} = ${turnaroundTime} ms, WT = ${waitingTime} ms.`,
        8,
        i === n - 1 ? 'completed' : 'running',
      );
    }

    // Final Completion Step with overall metrics
    const finalMetrics = calcMetrics();
    recordStep(
      {
        type: 'cpu',
        processes,
        currentTime,
        ganttChart: [...ganttChart],
        readyQueueIds: [],
      },
      'ALL_COMPLETED',
      `All ${n} processes executed. Average Waiting Time (AWT) = ${finalMetrics.averageWaitingTime} ms. Average Turnaround Time (ATAT) = ${finalMetrics.averageTurnaroundTime} ms. CPU Utilization = ${finalMetrics.cpuUtilization}%.`,
      9,
      'completed',
    );

    return steps;
  }
}

