import { useState, useEffect, useRef, useCallback } from 'react';
import { SimulationDefinition } from '../engine/types/simulation';
import { SimulationStep } from '../engine/types/step';
import { StateManager } from '../engine/core/StateManager';
import { PlaybackController, PlaybackSpeed } from '../engine/controllers/PlaybackController';

export interface UseSimulationReturn<TInput, TState, TMetrics> {
  currentStep: SimulationStep<TState, TMetrics>;
  currentStepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  isCompleted: boolean;
  canStepForward: boolean;
  canStepBackward: boolean;
  speed: PlaybackSpeed;
  error: string | null;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  jumpToStep: (index: number) => void;
  reset: () => void;
  setSpeed: (speed: PlaybackSpeed) => void;
  updateInput: (newInput: TInput) => boolean;
}

export function useSimulation<TInput, TState, TMetrics = Record<string, number>>(
  definition: SimulationDefinition<TInput, TState, TMetrics>,
  initialInput?: TInput,
  initialStepIndex = 0,
): UseSimulationReturn<TInput, TState, TMetrics> {
  const activeInput = initialInput !== undefined ? initialInput : definition.defaultInput;

  // Initialize engine steps
  const initialStepsRef = useRef<SimulationStep<TState, TMetrics>[]>([]);
  if (initialStepsRef.current.length === 0) {
    initialStepsRef.current = definition.executor.execute(activeInput);
  }

  const stateManagerRef = useRef<StateManager<TState, TMetrics>>(
    new StateManager(initialStepsRef.current),
  );
  const controllerRef = useRef<PlaybackController<TState, TMetrics>>(
    new PlaybackController(stateManagerRef.current, 1),
  );

  const [currentStep, setCurrentStep] = useState<SimulationStep<TState, TMetrics>>(
    stateManagerRef.current.getCurrentStep(),
  );
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeedState] = useState<PlaybackSpeed>(1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialInput !== undefined) {
      const newSteps = definition.executor.execute(initialInput);
      stateManagerRef.current.setSteps(newSteps);
      controllerRef.current.updateStateManager(stateManagerRef.current);
      stateManagerRef.current.jumpToStep(initialStepIndex);
      const step = stateManagerRef.current.getCurrentStep();
      setCurrentStep(step);
      setCurrentStepIndex(stateManagerRef.current.getCurrentIndex());
    }
  }, [initialInput, initialStepIndex, definition]);

  // Subscribe to playback controller events
  useEffect(() => {
    const controller = controllerRef.current;

    const unsubscribe = controller.subscribe({
      onStepChange: (step, index) => {
        setCurrentStep(step);
        setCurrentStepIndex(index);
      },
      onPlayStateChange: (playing) => {
        setIsPlaying(playing);
      },
    });

    return () => {
      unsubscribe();
      controller.destroy();
    };
  }, []);

  const play = useCallback(() => {
    controllerRef.current.start();
  }, []);

  const pause = useCallback(() => {
    controllerRef.current.pause();
  }, []);

  const togglePlay = useCallback(() => {
    controllerRef.current.togglePlay();
  }, []);

  const stepForward = useCallback(() => {
    controllerRef.current.stepForward();
  }, []);

  const stepBackward = useCallback(() => {
    controllerRef.current.stepBackward();
  }, []);

  const jumpToStep = useCallback((index: number) => {
    controllerRef.current.jumpToStep(index);
  }, []);

  const reset = useCallback(() => {
    controllerRef.current.reset();
  }, []);

  const setSpeed = useCallback((newSpeed: PlaybackSpeed) => {
    controllerRef.current.setSpeed(newSpeed);
    setSpeedState(newSpeed);
  }, []);

  const updateInput = useCallback(
    (newInput: TInput): boolean => {
      if (definition.executor.validateInput) {
        const validation = definition.executor.validateInput(newInput);
        if (!validation.isValid) {
          setError(validation.error || 'Invalid simulation input.');
          return false;
        }
      }

      setError(null);
      try {
        const newSteps = definition.executor.execute(newInput);
        stateManagerRef.current.setSteps(newSteps);
        controllerRef.current.updateStateManager(stateManagerRef.current);
        setCurrentStep(stateManagerRef.current.getCurrentStep());
        setCurrentStepIndex(0);
        return true;
      } catch (err: any) {
        setError(err.message || 'Execution error during step generation.');
        return false;
      }
    },
    [definition],
  );

  return {
    currentStep,
    currentStepIndex,
    totalSteps: stateManagerRef.current.getTotalSteps(),
    isPlaying,
    isCompleted: stateManagerRef.current.isCompleted(),
    canStepForward: stateManagerRef.current.canStepForward(),
    canStepBackward: stateManagerRef.current.canStepBackward(),
    speed,
    error,
    play,
    pause,
    togglePlay,
    stepForward,
    stepBackward,
    jumpToStep,
    reset,
    setSpeed,
    updateInput,
  };
}

