import { SimulationStep } from '../types/step';

export class StateManager<TState, TMetrics = Record<string, number>> {
  private steps: SimulationStep<TState, TMetrics>[];
  private currentIndex: number;

  constructor(steps: SimulationStep<TState, TMetrics>[]) {
    if (!steps || steps.length === 0) {
      throw new Error('StateManager requires at least one execution step.');
    }
    this.steps = steps;
    this.currentIndex = 0;
  }

  /**
   * Replace the active step history (e.g. after regenerating steps with new input)
   */
  public setSteps(steps: SimulationStep<TState, TMetrics>[]): void {
    if (!steps || steps.length === 0) {
      throw new Error('StateManager requires at least one execution step.');
    }
    this.steps = steps;
    this.currentIndex = 0;
  }

  public getCurrentStep(): SimulationStep<TState, TMetrics> {
    return this.steps[this.currentIndex];
  }

  public getCurrentIndex(): number {
    return this.currentIndex;
  }

  public getTotalSteps(): number {
    return this.steps.length;
  }

  public getSteps(): readonly SimulationStep<TState, TMetrics>[] {
    return this.steps;
  }

  public canStepForward(): boolean {
    return this.currentIndex < this.steps.length - 1;
  }

  public canStepBackward(): boolean {
    return this.currentIndex > 0;
  }

  public isCompleted(): boolean {
    return this.currentIndex === this.steps.length - 1;
  }

  public stepForward(): SimulationStep<TState, TMetrics> {
    if (this.canStepForward()) {
      this.currentIndex += 1;
    }
    return this.getCurrentStep();
  }

  public stepBackward(): SimulationStep<TState, TMetrics> {
    if (this.canStepBackward()) {
      this.currentIndex -= 1;
    }
    return this.getCurrentStep();
  }

  public jumpToStep(targetIndex: number): SimulationStep<TState, TMetrics> {
    const clamped = Math.max(0, Math.min(targetIndex, this.steps.length - 1));
    this.currentIndex = clamped;
    return this.getCurrentStep();
  }

  public reset(): SimulationStep<TState, TMetrics> {
    this.currentIndex = 0;
    return this.getCurrentStep();
  }

  public jumpToEnd(): SimulationStep<TState, TMetrics> {
    this.currentIndex = this.steps.length - 1;
    return this.getCurrentStep();
  }
}

