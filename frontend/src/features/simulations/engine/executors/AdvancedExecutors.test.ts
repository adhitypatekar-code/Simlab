import { describe, expect, it } from 'vitest';
import { MergeSortExecutor, RoundRobinExecutor, VTableExecutor, TCPHandshakeExecutor } from './AdvancedExecutors';

describe('MergeSortExecutor', () => {
  it.each([
    { values: [38, 12, 27, 43, 9, 31, 18] },
    { values: [1, 2, 3, 4, 5] },
    { values: [5, 4, 3, 2, 1] },
    { values: [4, 2, 4, 1, 2] },
    { values: [7] },
    { values: [] as number[] },
    { values: [-3, 5, -1, 0, 2] },
  ])('sorts $values without losing values', ({ values }) => {
    const executor = new MergeSortExecutor();
    const steps = executor.execute({ array: values });
    const finalArray = steps[steps.length - 1].state.array;
    expect(finalArray).toEqual([...values].sort((a, b) => a - b));
  });
});

describe('RoundRobinExecutor', () => {
  const schedule = (processes: { id: string; arrivalTime: number; burstTime: number }[], quantum: number) =>
    new RoundRobinExecutor().execute({ processes, quantum });

  it('schedules basic arrivals and computes metrics', () => {
    const steps = schedule([
      { id: 'P1', arrivalTime: 0, burstTime: 5 },
      { id: 'P2', arrivalTime: 0, burstTime: 4 },
      { id: 'P3', arrivalTime: 0, burstTime: 2 },
    ], 2);
    const finalStep = steps[steps.length - 1];
    expect(finalStep.state.gantt.map(b => b.id)).toEqual(['P1', 'P2', 'P3', 'P1', 'P2', 'P1']);
    expect(finalStep.metrics!.averageWaiting).toBe(5.33);
    expect(finalStep.metrics!.averageTurnaround).toBe(9);
  });

  it('adds later arrivals and handles idle CPU time', () => {
    const steps = schedule([
      { id: 'P1', arrivalTime: 3, burstTime: 4 },
      { id: 'P2', arrivalTime: 10, burstTime: 2 },
    ], 2);
    const finalState = steps[steps.length - 1].state;
    expect(finalState.gantt[0]).toEqual({ id: 'IDLE', start: 0, end: 3 });
    expect(finalState.gantt.map(b => b.id)).toContain('IDLE');
  });

  it('completes a process before quantum expiration', () => {
    const steps = schedule([
      { id: 'P1', arrivalTime: 0, burstTime: 1 },
      { id: 'P2', arrivalTime: 0, burstTime: 5 },
    ], 3);
    expect(steps[steps.length - 1].state.processes.find(p => p.id === 'P1')?.completion).toBe(1);
  });

  it('rejects invalid scheduling inputs', () => {
    const executor = new RoundRobinExecutor();
    expect(executor.validateInput({ processes: [], quantum: 2 })?.isValid).toBe(false);
    expect(executor.validateInput({ processes: [{ id: 'P1', arrivalTime: -1, burstTime: 2 }], quantum: 2 })?.isValid).toBe(false);
    expect(executor.validateInput({ processes: [{ id: 'P1', arrivalTime: 0, burstTime: -2 }], quantum: 2 })?.isValid).toBe(false);
    expect(executor.validateInput({ processes: [{ id: 'P1', arrivalTime: 0, burstTime: 2 }], quantum: 0 })?.isValid).toBe(false);
  });
});

describe('VTableExecutor', () => {
  it('selects Dog, Cat, and base methods according to runtime object', () => {
    const executor = new VTableExecutor();
    expect(executor.execute({ object: 'Dog', virtual: true }).at(-1)?.state.selected).toContain('Dog::speak');
    expect(executor.execute({ object: 'Cat', virtual: true }).at(-1)?.state.selected).toContain('Cat::speak');
    expect(executor.execute({ object: 'Animal', virtual: true }).at(-1)?.state.selected).toContain('Animal::speak');
  });

  it('uses static binding for non-virtual calls', () => {
    expect(new VTableExecutor().execute({ object: 'Dog', virtual: false }).at(-1)?.state.selected).toContain('Animal::speak');
  });
});

describe('TCPHandshakeExecutor', () => {
  it('uses dynamic ISNs and correct SYN, SYN-ACK, and ACK numbers', () => {
    const executor = new TCPHandshakeExecutor();
    const steps = executor.execute({ clientISN: 1000, serverISN: 5000 });
    expect(steps[0].state.clientState).toBe('SYN-SENT');
    expect(steps[2].state.packets.at(-1)).toMatchObject({ from: 'Server', seq: 5000, ack: 1001, flags: 'SYN, ACK' });
    expect(steps[4].state.packets.at(-1)).toMatchObject({ from: 'Client', seq: 1001, ack: 5001, flags: 'ACK' });
    expect(steps[5].state.clientState).toBe('ESTABLISHED');
    expect(steps[5].state.serverState).toBe('ESTABLISHED');
  });
});
