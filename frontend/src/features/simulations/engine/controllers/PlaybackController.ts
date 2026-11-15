import { StateManager } from '../core/StateManager';
import { SimulationStep } from '../types/step';

export type PlaybackSpeed = 0.5 | 1 | 1.5 | 2;

export interface PlaybackListener<TState, TMetrics> {
  onStepChange: (step: SimulationStep<TState, TMetrics>, index: number) => void;
  onPlayStateChange: (isPlaying: boolean) => void;
  onComplete?: () => void;
}

export class PlaybackController<TState, TMetrics = Record<string, number>> {
  private stateManager: StateManager<TState, TMetrics>;
  private isPlaying: boolean = false;
  private speed: PlaybackSpeed = 1;
  private baseIntervalMs: number = 900;
  private timerId: ReturnType<typeof setTimeout> | null = null;
  private listeners: Set<PlaybackListener<TState, TMetrics>> = new Set();

  constructor(stateManager: StateManager<TState, TMetrics>, defaultSpeed: PlaybackSpeed = 1) {
    this.stateManager = stateManager;
    this.speed = defaultSpeed;
  }

  public subscribe(listener: PlaybackListener<TState, TMetrics>): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getSpeed(): PlaybackSpeed {
    return this.speed;
  }

  public setSpeed(speed: PlaybackSpeed): void {
    this.speed = speed;
    // If currently running, reschedule next tick with updated interval
    if (this.isPlaying) {
      this.clearTimer();
      this.scheduleNextTick();
    }
  }

  public updateStateManager(stateManager: StateManager<TState, TMetrics>): void {
    this.pause();
    this.stateManager = stateManager;
    this.notifyStepChange();
  }

  public start(): void {
    if (this.isPlaying) return;

    // If at completion, start from beginning
    if (this.stateManager.isCompleted()) {
      this.stateManager.reset();
      this.notifyStepChange();
    }

    this.isPlaying = true;
    this.notifyPlayStateChange();
    this.scheduleNextTick();
  }

  public pause(): void {
    if (!this.isPlaying) return;
    this.clearTimer();
    this.isPlaying = false;
    this.notifyPlayStateChange();
  }

  public resume(): void {
    this.start();
  }

  public togglePlay(): void {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.start();
    }
  }

  public stepForward(): void {
    this.pause();
    if (this.stateManager.canStepForward()) {
      this.stateManager.stepForward();
      this.notifyStepChange();
    }
  }

  public stepBackward(): void {
    this.pause();
    if (this.stateManager.canStepBackward()) {
      this.stateManager.stepBackward();
      this.notifyStepChange();
    }
  }

  public jumpToStep(index: number): void {
    this.pause();
    this.stateManager.jumpToStep(index);
    this.notifyStepChange();
  }

  public reset(): void {
    this.pause();
    this.stateManager.reset();
    this.notifyStepChange();
  }

  public destroy(): void {
    this.pause();
    this.clearTimer();
    this.listeners.clear();
  }

  private scheduleNextTick(): void {
    this.clearTimer();
    const delay = Math.round(this.baseIntervalMs / this.speed);

    this.timerId = setTimeout(() => {
      this.tick();
    }, delay);
  }

  private tick(): void {
    if (!this.isPlaying) return;

    if (this.stateManager.canStepForward()) {
      this.stateManager.stepForward();
      this.notifyStepChange();

      if (this.stateManager.isCompleted()) {
        this.pause();
        this.notifyCompletion();
      } else {
        this.scheduleNextTick();
      }
    } else {
      this.pause();
      this.notifyCompletion();
    }
  }

  private clearTimer(): void {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private notifyStepChange(): void {
    const currentStep = this.stateManager.getCurrentStep();
    const index = this.stateManager.getCurrentIndex();
    for (const listener of this.listeners) {
      listener.onStepChange(currentStep, index);
    }
  }

  private notifyPlayStateChange(): void {
    for (const listener of this.listeners) {
      listener.onPlayStateChange(this.isPlaying);
    }
  }

  private notifyCompletion(): void {
    for (const listener of this.listeners) {
      listener.onComplete?.();
    }
  }
}

