import React, { useState, useEffect } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import {
  Sparkles,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import { SIMULATIONS } from '@/data/simulations';
import { simulationRegistry } from '@/features/simulations/engine/registry/simulationRegistry';
import { useSimulation } from '@/features/simulations/hooks/useSimulation';
import { useLearningAnalytics } from '@/features/learning/hooks/useLearningAnalytics';
import { logLearningActivity } from '@/services/api';
import { getSimulationProgress, saveSimulationProgress } from '@/services/api';
import { ActiveSessionPill } from '@/features/learning/components';
import {
  ArrayRenderer,
  BinarySearchRenderer,
  StackRenderer,
  QueueRenderer,
  FCFSRenderer,
  GraphRenderer,
  TreeRenderer,
  TimelineRenderer,
  MemoryRenderer,
  NetworkRenderer,
  MergeSortRenderer,
  RoundRobinRenderer,
  VTableRenderer,
  TCPHandshakeRenderer,
} from '@/features/simulations/renderers';
import {
  PlaybackControls,
  ExecutionTimeline,
  StepExplanation,
  MetricsPanel,
  PseudocodePanel,
  CustomInputBar,
  BinarySearchInputBar,
  StackInputBar,
  QueueInputBar,
  FCFSInputBar,
  MergeSortInputBar,
  RoundRobinInputBar,
  VTableInputBar,
  TCPInputBar,
} from '@/features/simulations/components';
import { Badge } from '@/components/ui';

export const SimulationWorkspacePage: React.FC = () => {
  const { simulationId } = useParams<{ simulationId: string }>();
  const [activityError, setActivityError] = useState<string | null>(null);

  // Find simulation metadata from catalogue
  const simulation = SIMULATIONS.find(
    (s) => s.id === simulationId || s.slug === simulationId,
  );

  useEffect(() => {
    if (simulation) {
      logLearningActivity({
        event_type: 'simulation_opened',
        topic_id: simulation.slug,
        title: `Opened ${simulation.title} Simulation`,
        description: 'Opened the interactive simulation workspace.',
      })
        .then(() => setActivityError(null))
        .catch((requestError: unknown) => {
          setActivityError(requestError instanceof Error ? requestError.message : 'Could not save simulation access.');
        });
    }
  }, [simulation]);

  if (!simulation) {
    return <Navigate to="/simulations" replace />;
  }

  // Check if simulation has a registered engine definition (e.g. bubble-sort, selection-sort, etc.)
  const registeredDefinition = simulationRegistry.get(simulation.slug || simulation.id);

  if (registeredDefinition) {
    return (
      <>
        {activityError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
            {activityError}
          </div>
        )}
        <ActiveEngineWorkspace definition={registeredDefinition} />
      </>
    );
  }

  // Fallback for roadmap simulations without engine executor yet
  return (
    <>
      {activityError && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {activityError}
        </div>
      )}
      <RoadmapSimulationWorkspace simulation={simulation} />
    </>
  );
};

interface ActiveEngineWorkspaceProps {
  definition: ReturnType<typeof simulationRegistry.get>;
}

const ActiveEngineWorkspace: React.FC<ActiveEngineWorkspaceProps> = ({ definition }) => {
  if (!definition) return null;

  const [activeTab, setActiveTab] = useState<'pseudocode' | 'metrics' | 'objectives'>('pseudocode');
  const [activeInput, setActiveInput] = useState<any>(definition.defaultInput);
  const [savedInput, setSavedInput] = useState<any>(definition.defaultInput);
  const [savedStep, setSavedStep] = useState(0);
  const [progressLoaded, setProgressLoaded] = useState(false);
  const [restoreReady, setRestoreReady] = useState(false);
  const [canPersistProgress, setCanPersistProgress] = useState(false);
  const [progressError, setProgressError] = useState<string | null>(null);
  const { logActivity } = useLearningAnalytics();

  const {
    currentStep,
    currentStepIndex,
    totalSteps,
    isPlaying,
    isCompleted,
    canStepForward,
    canStepBackward,
    speed,
    error,
    togglePlay,
    stepForward,
    stepBackward,
    jumpToStep,
    reset,
    setSpeed,
    updateInput,
  } = useSimulation(definition, savedInput, savedStep);

  useEffect(() => {
    let active = true;
    setProgressLoaded(false);
    setRestoreReady(false);
    setCanPersistProgress(false);
    getSimulationProgress(definition.slug)
      .then((progress) => {
        if (!active) return;
        const inputState = progress.input_state as any | null;
        setSavedInput(inputState ?? definition.defaultInput);
        setActiveInput(inputState ?? definition.defaultInput);
        setSavedStep(progress.completed ? 0 : progress.current_step);
        setCanPersistProgress(true);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setProgressError(requestError instanceof Error ? requestError.message : 'Could not load saved simulation progress.');
        }
      })
      .finally(() => {
        if (active) setProgressLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [definition]);

  useEffect(() => {
    if (progressLoaded && currentStepIndex === savedStep) {
      setRestoreReady(true);
    }
  }, [progressLoaded, currentStepIndex, savedStep]);

  useEffect(() => {
    if (!restoreReady || !canPersistProgress) return;
    void saveSimulationProgress(definition.slug, {
      current_step: currentStepIndex,
      total_steps: totalSteps,
      input_state: activeInput,
      completed: isCompleted,
    }).then(() => setProgressError(null)).catch((requestError: unknown) => {
      setProgressError(requestError instanceof Error ? requestError.message : 'Could not save simulation progress.');
    });
  }, [restoreReady, canPersistProgress, currentStepIndex, activeInput, isCompleted, totalSteps, definition.slug]);

  const applyInput = (newInput: any): boolean => {
    const applied = updateInput(newInput);
    if (applied) setActiveInput(newInput);
    return applied;
  };

  useEffect(() => {
    if (isCompleted && definition) {
      logActivity(
        'simulation_completed',
        definition.slug,
        `Completed ${definition.title} Simulation`,
        `Reached final deterministic step (${totalSteps}/${totalSteps}) with zero execution errors.`
      );
    }
  }, [isCompleted, definition, totalSteps, logActivity]);

  const renderActiveVisualizer = () => {
    switch (definition.slug) {
      case 'bubble-sort':
      case 'selection-sort':
        return <ArrayRenderer state={currentStep.state as any} />;
      case 'binary-search':
        return <BinarySearchRenderer state={currentStep.state as any} />;
      case 'stack-operations':
        return <StackRenderer state={currentStep.state as any} />;
      case 'queue-operations':
        return <QueueRenderer state={currentStep.state as any} />;
      case 'fcfs-scheduling':
        return <FCFSRenderer state={currentStep.state as any} />;
      case 'merge-sort':
        return <MergeSortRenderer state={currentStep.state as any} />;
      case 'round-robin-scheduling':
        return <RoundRobinRenderer state={currentStep.state as any} />;
      case 'vtable-dispatch':
        return <VTableRenderer state={currentStep.state as any} />;
      case 'tcp-handshake-sim':
        return <TCPHandshakeRenderer state={currentStep.state as any} />;
      default:
        return <ArrayRenderer state={currentStep.state as any} />;
    }
  };

  const renderActiveInputBar = () => {
    switch (definition.slug) {
      case 'bubble-sort':
      case 'selection-sort':
        return (
          <CustomInputBar
            currentInput={(activeInput as number[]) || [5, 3, 8, 1, 2]}
            onApplyInput={(newArr) => applyInput(newArr)}
            errorMessage={error}
          />
        );
      case 'binary-search':
        return (
          <BinarySearchInputBar
            currentInput={(activeInput as any) || { array: [2, 5, 8, 12, 16, 23, 38], target: 23 }}
            onApplyInput={(newInput) => applyInput(newInput)}
            errorMessage={error}
          />
        );
      case 'stack-operations':
        return (
          <StackInputBar
            currentInput={(activeInput as any) || { capacity: 6, operations: [] }}
            onApplyInput={(newInput) => applyInput(newInput)}
            errorMessage={error}
          />
        );
      case 'queue-operations':
        return (
          <QueueInputBar
            currentInput={(activeInput as any) || { capacity: 6, operations: [] }}
            onApplyInput={(newInput) => applyInput(newInput)}
            errorMessage={error}
          />
        );
      case 'fcfs-scheduling':
        return (
          <FCFSInputBar
            currentInput={(activeInput as any) || { processes: [] }}
            onApplyInput={(newInput) => applyInput(newInput)}
            errorMessage={error}
          />
        );
      case 'merge-sort':
        return <MergeSortInputBar currentInput={activeInput as any} onApplyInput={(newInput)=>applyInput(newInput)} errorMessage={error}/>;
      case 'round-robin-scheduling':
        return <RoundRobinInputBar currentInput={activeInput as any} onApplyInput={(newInput)=>applyInput(newInput)} errorMessage={error}/>;
      case 'vtable-dispatch':
        return <VTableInputBar currentInput={activeInput as any} onApplyInput={(newInput)=>applyInput(newInput)} />;
      case 'tcp-handshake-sim':
        return <TCPInputBar currentInput={activeInput as any} onApplyInput={(newInput)=>applyInput(newInput)} errorMessage={error}/>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {progressError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {progressError}
        </div>
      )}
      {/* Workspace Header */}
      <div className="bg-white rounded-2xl border border-border-default p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant={definition.subjectId}>{definition.subject}</Badge>
            <Badge variant="neutral" size="sm">{definition.category}</Badge>
            <Badge variant="brand" size="sm">{definition.difficulty}</Badge>
            <Badge variant="success" size="sm">Deterministic Engine Active</Badge>
            <ActiveSessionPill topicId={definition.slug} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
            {definition.title}
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-3xl">
            {definition.description}
          </p>
        </div>

        {/* Right CTA and Complexity Quick Badge */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
          <Link to={`/learn/${definition.slug}`}>
            <button
              type="button"
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-brand-primary bg-highlight hover:bg-blue-100/80 border border-brand-primary/30 rounded-xl transition-all shadow-xs"
            >
              <BookOpen className="w-4 h-4" />
              <span>Learn Theory & Quiz</span>
            </button>
          </Link>

          <div className="bg-highlight/60 border border-brand-primary/20 rounded-2xl p-3 max-w-xs text-xs text-brand-primary">
            <div className="flex items-center gap-2 font-bold mb-0.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
              <span>Time Complexity: {definition.complexity.timeWorst}</span>
            </div>
            <span className="text-[11px] text-text-secondary block">
              Space: {definition.complexity.spaceComplexity} &bull; Best: {definition.complexity.timeBest}
            </span>
          </div>
        </div>
      </div>

      {/* Dynamic Input Bar based on Simulation Domain */}
      {renderActiveInputBar()}

      {/* Main Viewport Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Visualization, Controls, Timeline & Step Explanation */}
        <div className="lg:col-span-8 space-y-4">
          {/* Main Visualization Renderer */}
          {renderActiveVisualizer()}

          {/* Playback Controls */}
          <PlaybackControls
            isPlaying={isPlaying}
            canStepForward={canStepForward}
            canStepBackward={canStepBackward}
            speed={speed}
            onTogglePlay={togglePlay}
            onStepForward={stepForward}
            onStepBackward={stepBackward}
            onReset={reset}
            onSpeedChange={setSpeed}
          />

          {/* Execution Timeline */}
          <ExecutionTimeline
            currentStepIndex={currentStepIndex}
            totalSteps={totalSteps}
            operation={currentStep.operation}
            isCompleted={isCompleted}
            onJumpToStep={jumpToStep}
          />

          {/* Current Step Explanation */}
          <StepExplanation
            operation={currentStep.operation}
            explanation={currentStep.explanation}
            stepNumber={currentStep.stepNumber}
          />
        </div>

        {/* Right Column (4 cols): Telemetry Metrics & Synchronized Pseudocode */}
        <div className="lg:col-span-4 space-y-4">
          {/* Runtime Metrics Panel */}
          <MetricsPanel metrics={currentStep.metrics as any} />

          {/* Tabbed Auxiliary Panel */}
          <div className="bg-white rounded-2xl border border-border-default shadow-xs flex flex-col">
            {/* Tab Navigation */}
            <div className="flex items-center border-b border-border-default p-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab('pseudocode')}
                className={`flex-1 py-1.5 rounded-lg transition-all ${
                  activeTab === 'pseudocode'
                    ? 'bg-highlight text-brand-primary shadow-xs'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Pseudocode
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('objectives')}
                className={`flex-1 py-1.5 rounded-lg transition-all ${
                  activeTab === 'objectives'
                    ? 'bg-highlight text-brand-primary shadow-xs'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Objectives
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('metrics')}
                className={`flex-1 py-1.5 rounded-lg transition-all ${
                  activeTab === 'metrics'
                    ? 'bg-highlight text-brand-primary shadow-xs'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Complexity
              </button>
            </div>

            {/* Tab Contents */}
            <div className="p-4 text-xs">
              {activeTab === 'pseudocode' && (
                <PseudocodePanel
                  pseudocode={definition.pseudocode}
                  activeLineNumber={currentStep.pseudocodeLine}
                />
              )}

              {activeTab === 'objectives' && (
                <div className="space-y-3">
                  <span className="text-[11px] font-bold text-text-secondary uppercase tracking-wider block">
                    Learning Outcomes
                  </span>
                  {definition.learningObjectives.map((obj: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-2 text-text-primary leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'metrics' && (
                <div className="space-y-3">
                  <span className="text-[11px] font-bold text-text-secondary uppercase tracking-wider block">
                    Big-O Asymptotic Analysis
                  </span>
                  <div className="space-y-2">
                    <div className="p-2.5 rounded-xl bg-bg-secondary border border-border-default flex justify-between">
                      <span className="text-text-secondary">Best Case</span>
                      <span className="font-mono font-bold text-text-primary">{definition.complexity.timeBest}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-bg-secondary border border-border-default flex justify-between">
                      <span className="text-text-secondary">Average Case</span>
                      <span className="font-mono font-bold text-text-primary">{definition.complexity.timeAverage}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-bg-secondary border border-border-default flex justify-between">
                      <span className="text-text-secondary">Worst Case</span>
                      <span className="font-mono font-bold text-text-primary">{definition.complexity.timeWorst}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-bg-secondary border border-border-default flex justify-between">
                      <span className="text-text-secondary">Space (Auxiliary)</span>
                      <span className="font-mono font-bold text-text-primary">{definition.complexity.spaceComplexity}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface RoadmapSimulationWorkspaceProps {
  simulation: typeof SIMULATIONS[0];
}

const RoadmapSimulationWorkspace: React.FC<RoadmapSimulationWorkspaceProps> = ({ simulation }) => {
  const renderSpecializedRenderer = () => {
    switch (simulation.visualizationType) {
      case 'graph':
        return <GraphRenderer />;
      case 'tree':
        return <TreeRenderer />;
      case 'timeline':
        return <TimelineRenderer />;
      case 'memory':
        return <MemoryRenderer />;
      case 'network':
        return <NetworkRenderer />;
      default:
        return <ArrayRenderer state={{ type: 'array', array: [1, 2, 3, 4], sortedIndices: [] }} />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-border-default p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant={simulation.subjectId}>{simulation.subjectName}</Badge>
            <Badge variant="neutral" size="sm">{simulation.category}</Badge>
            <Badge variant="brand" size="sm">{simulation.difficulty}</Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
            {simulation.title}
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-3xl">
            {simulation.description}
          </p>
        </div>

        <div className="shrink-0 bg-amber-50 border border-amber-200 rounded-2xl p-3.5 max-w-xs text-xs text-amber-800 flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <div>
            <span className="font-bold block">Roadmap Module Notice</span>
            <span className="text-[11px] text-amber-700">
              The {simulation.title} execution engine is in the active pipeline. Try Bubble Sort for live interactive execution.
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          {renderSpecializedRenderer()}

          <div className="bg-white rounded-2xl border border-border-default p-4 shadow-xs flex items-center justify-between text-xs text-text-secondary">
            <span>Estimated Learning Time: <strong>{simulation.estimatedTime}</strong></span>
            {simulation.complexity && (
              <span className="font-mono bg-bg-secondary px-2 py-0.5 rounded border border-border-default">
                Time: {simulation.complexity.time} &bull; Space: {simulation.complexity.space}
              </span>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-border-default p-5 shadow-xs">
            <h3 className="text-sm font-bold text-text-primary mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-brand-primary" />
              Key Takeaways
            </h3>
            <div className="space-y-2 text-xs">
              {simulation.keyTakeaways.map((takeaway, idx) => (
                <div key={idx} className="flex items-start gap-2 text-text-secondary leading-relaxed">
                  <CheckCircle2 className="w-3.5 h-3.5 text-status-success shrink-0 mt-0.5" />
                  <span>{takeaway}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
