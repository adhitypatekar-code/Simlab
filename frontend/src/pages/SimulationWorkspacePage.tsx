import React, { useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import {
  Play,
  SkipBack,
  SkipForward,
  RotateCcw,
  Sliders,
  Sparkles,
  Layers,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { SIMULATIONS } from '@/data/simulations';
import { Badge, Button } from '@/components/ui';

export const SimulationWorkspacePage: React.FC = () => {
  const { simulationId } = useParams<{ simulationId: string }>();

  // Find simulation by id or slug
  const simulation = SIMULATIONS.find(
    (s) => s.id === simulationId || s.slug === simulationId,
  );

  if (!simulation) {
    return <Navigate to="/simulations" replace />;
  }

  const [activeTab, setActiveTab] = useState<'pseudocode' | 'metrics' | 'instructions'>('pseudocode');
  const [speed, setSpeed] = useState(1);

  // Render visualization placeholder canvas according to simulation visualizationType
  const renderVisualizationCanvas = () => {
    switch (simulation.visualizationType) {
      case 'array':
        return (
          <div className="h-64 sm:h-80 bg-white rounded-2xl border border-border-default p-6 flex flex-col justify-between shadow-xs">
            <div className="flex items-center justify-between text-xs text-text-secondary pb-3 border-b border-border-default">
              <span className="font-semibold text-text-primary">Array Data Structure View</span>
              <span className="font-mono bg-bg-secondary px-2 py-0.5 rounded border border-border-default">
                Length: 6 | Indices: 0..5
              </span>
            </div>

            {/* Simulated Array Elements Canvas */}
            <div className="flex items-end justify-center gap-3 sm:gap-6 h-44 px-4">
              {[
                { idx: 0, val: 29, state: 'sorted' },
                { idx: 1, val: 10, state: 'comparing' },
                { idx: 2, val: 45, state: 'active' },
                { idx: 3, val: 14, state: 'idle' },
                { idx: 4, val: 37, state: 'idle' },
                { idx: 5, val: 88, state: 'sorted' },
              ].map((item) => (
                <div key={item.idx} className="flex flex-col items-center gap-2">
                  <span className="text-xs font-mono font-bold text-text-primary">{item.val}</span>
                  <div
                    style={{ height: `${item.val * 1.5 + 20}px` }}
                    className={`w-10 sm:w-14 rounded-xl border flex items-center justify-center font-mono text-xs font-bold transition-all ${
                      item.state === 'active'
                        ? 'bg-brand-primary text-white border-brand-primary shadow-sm shadow-brand-primary/30'
                        : item.state === 'comparing'
                        ? 'bg-accent text-white border-accent shadow-sm'
                        : item.state === 'sorted'
                        ? 'bg-[#DCFCE7] text-status-success border-status-success/30'
                        : 'bg-bg-secondary text-text-secondary border-border-default'
                    }`}
                  >
                    [{item.idx}]
                  </div>
                  <span className="text-[10px] text-text-secondary font-mono">i={item.idx}</span>
                </div>
              ))}
            </div>

            {/* Canvas Legend */}
            <div className="flex items-center justify-center gap-4 text-xs text-text-secondary pt-3 border-t border-border-default">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-brand-primary" /> Active Pointer
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-accent" /> Comparison Target
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-status-success" /> Resolved In-Place
              </span>
            </div>
          </div>
        );

      case 'timeline':
        return (
          <div className="h-64 sm:h-80 bg-white rounded-2xl border border-border-default p-6 flex flex-col justify-between shadow-xs">
            <div className="flex items-center justify-between text-xs text-text-secondary pb-3 border-b border-border-default">
              <span className="font-semibold text-text-primary">Gantt Process Timeline View</span>
              <span className="font-mono bg-bg-secondary px-2 py-0.5 rounded border border-border-default">
                Time Units: 0..24
              </span>
            </div>

            {/* Timeline Blocks */}
            <div className="space-y-4 my-auto">
              <div className="flex rounded-xl overflow-hidden border border-border-default h-14 text-xs font-bold text-white shadow-xs">
                <div className="bg-[#3563E9] w-[30%] flex items-center justify-center border-r border-white/20">
                  P1 (Burst: 6)
                </div>
                <div className="bg-[#14B8A6] w-[20%] flex items-center justify-center border-r border-white/20">
                  P2 (Burst: 4)
                </div>
                <div className="bg-[#8B5CF6] w-[40%] flex items-center justify-center border-r border-white/20">
                  P3 (Burst: 8)
                </div>
                <div className="bg-[#FF8A70] w-[10%] flex items-center justify-center">
                  P4 (Burst: 2)
                </div>
              </div>

              {/* Ticks Scale */}
              <div className="flex justify-between text-[11px] font-mono text-text-secondary px-1">
                <span>0</span>
                <span>6</span>
                <span>10</span>
                <span>18</span>
                <span>20</span>
              </div>
            </div>

            <div className="text-xs text-text-secondary text-center pt-3 border-t border-border-default">
              Non-preemptive timeline dispatched according to initial process arrival order.
            </div>
          </div>
        );

      case 'memory':
        return (
          <div className="h-64 sm:h-80 bg-white rounded-2xl border border-border-default p-6 flex flex-col justify-between shadow-xs">
            <div className="flex items-center justify-between text-xs text-text-secondary pb-3 border-b border-border-default">
              <span className="font-semibold text-text-primary">Memory Stack &amp; Pointer Layout</span>
              <span className="font-mono bg-bg-secondary px-2 py-0.5 rounded border border-border-default">
                Top of Stack: Index 2
              </span>
            </div>

            <div className="flex justify-center items-center gap-6 my-auto">
              {/* Stack slots */}
              <div className="w-48 flex flex-col-reverse gap-1 border-x-2 border-b-2 border-slate-300 p-2 rounded-b-xl bg-slate-50">
                <div className="py-2 text-center text-xs font-mono font-bold bg-[#DCFCE7] text-status-success rounded-lg border border-status-success/30">
                  0x03 : Value(42)
                </div>
                <div className="py-2 text-center text-xs font-mono font-bold bg-highlight text-brand-primary rounded-lg border border-brand-primary/30">
                  0x02 : Value(18) &larr; TOP
                </div>
                <div className="py-2 text-center text-xs font-mono text-slate-400 rounded-lg border border-dashed border-slate-200">
                  0x01 : Empty Slot
                </div>
              </div>
            </div>

            <div className="text-xs text-text-secondary text-center pt-3 border-t border-border-default">
              Bounded LIFO buffer with active stack frame boundary tracking.
            </div>
          </div>
        );

      default:
        return (
          <div className="h-64 sm:h-80 bg-white rounded-2xl border border-border-default p-6 flex flex-col items-center justify-center text-center shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-highlight flex items-center justify-center text-brand-primary mb-3">
              <Layers className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-text-primary mb-1">
              {simulation.visualizationType.toUpperCase()} Graph Architecture View
            </h4>
            <p className="text-xs text-text-secondary max-w-sm">
              Node and edge network rendering canvas container ready for Milestone 3 engine attachment.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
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

        {/* Milestone 3 Notice Pill */}
        <div className="shrink-0 bg-highlight/60 border border-brand-primary/20 rounded-2xl p-3.5 max-w-xs text-xs text-brand-primary flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-brand-primary" />
          <div>
            <span className="font-bold block">Milestone 2 Workspace Structure</span>
            <span className="text-[11px] text-text-secondary">
              Interactive execution engine and step transitions will be plugged in during Milestone 3.
            </span>
          </div>
        </div>
      </div>

      {/* Main Simulation Viewport Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Visualization & Control Panel */}
        <div className="lg:col-span-8 space-y-4">
          {/* Main Visualization Canvas */}
          {renderVisualizationCanvas()}

          {/* Simulation Control Panel */}
          <div className="bg-white rounded-2xl border border-border-default p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Playback Button Group */}
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                title="Step Backward (M3 Engine)"
                disabled
                aria-label="Step Backward"
              >
                <SkipBack className="w-4 h-4" />
              </Button>
              <Button
                variant="primary"
                size="sm"
                title="Play Simulation (M3 Engine)"
                disabled
                leftIcon={<Play className="w-4 h-4 fill-current" />}
              >
                Run
              </Button>
              <Button
                variant="secondary"
                size="sm"
                title="Step Forward (M3 Engine)"
                disabled
                aria-label="Step Forward"
              >
                <SkipForward className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                title="Reset Simulation (M3 Engine)"
                disabled
                aria-label="Reset Simulation"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>

            {/* Stepping Speed Slider Placeholder */}
            <div className="flex items-center gap-3 text-xs text-text-secondary">
              <span className="font-semibold">Speed:</span>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.5"
                value={speed}
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="w-24 accent-brand-primary"
              />
              <span className="font-mono font-bold text-text-primary">{speed}x</span>
            </div>

            {/* Custom Input Generator */}
            <div>
              <Button
                variant="secondary"
                size="sm"
                disabled
                leftIcon={<Sliders className="w-3.5 h-3.5" />}
              >
                Custom Input
              </Button>
            </div>
          </div>

          {/* Current Step Explanation & State Telemetry */}
          <div className="bg-white rounded-2xl border border-border-default p-4 shadow-xs flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-highlight text-brand-primary flex items-center justify-center shrink-0 mt-0.5">
              <Info className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
                  Current Step Trace
                </span>
                <span className="text-[11px] font-mono text-text-secondary">
                  Step 0 of {simulation.estimatedTime}
                </span>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                Visual state initialized. When the Milestone 3 execution engine is attached, every comparison, partition, memory write, or context switch will log human-readable diagnostic messages here in real-time.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Tabbed Pseudocode, Metrics & Instructions */}
        <div className="lg:col-span-4 space-y-4">
          {/* Complexity Card */}
          {simulation.complexity && (
            <div className="bg-white rounded-2xl border border-border-default p-4 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-text-secondary mb-3">
                <span>Theoretical Complexity</span>
                <Badge variant="brand" size="sm">Big-O Bounds</Badge>
              </div>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-2.5 rounded-xl bg-bg-secondary border border-border-default">
                  <span className="text-[10px] text-text-secondary uppercase tracking-wider block mb-1">
                    Time Complexity
                  </span>
                  <span className="font-mono font-bold text-sm text-text-primary">
                    {simulation.complexity.time}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-bg-secondary border border-border-default">
                  <span className="text-[10px] text-text-secondary uppercase tracking-wider block mb-1">
                    Space Complexity
                  </span>
                  <span className="font-mono font-bold text-sm text-text-primary">
                    {simulation.complexity.space}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Tabbed Auxiliary Panel */}
          <div className="bg-white rounded-2xl border border-border-default shadow-xs flex flex-col">
            {/* Tab navigation */}
            <div className="flex items-center border-b border-border-default p-2 text-xs font-semibold">
              <button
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
                onClick={() => setActiveTab('metrics')}
                className={`flex-1 py-1.5 rounded-lg transition-all ${
                  activeTab === 'metrics'
                    ? 'bg-highlight text-brand-primary shadow-xs'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Key Takeaways
              </button>
              <button
                onClick={() => setActiveTab('instructions')}
                className={`flex-1 py-1.5 rounded-lg transition-all ${
                  activeTab === 'instructions'
                    ? 'bg-highlight text-brand-primary shadow-xs'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Instructions
              </button>
            </div>

            {/* Tab Contents */}
            <div className="p-4 text-xs">
              {activeTab === 'pseudocode' && (
                <div>
                  <div className="text-[11px] text-text-secondary mb-2 flex items-center justify-between">
                    <span>Algorithm specification</span>
                    <span className="font-mono text-[10px]">Sync Active</span>
                  </div>
                  <pre className="p-3 bg-bg-secondary rounded-xl border border-border-default font-mono text-[11px] leading-relaxed overflow-x-auto text-text-primary max-h-72">
                    {simulation.pseudocodePreview
                      ? simulation.pseudocodePreview.join('\n')
                      : '// Pseudocode will be synchronized in Milestone 3'}
                  </pre>
                </div>
              )}

              {activeTab === 'metrics' && (
                <div className="space-y-3">
                  <span className="text-[11px] font-bold text-text-secondary uppercase tracking-wider block">
                    Core Conceptual Insights
                  </span>
                  {simulation.keyTakeaways.map((takeaway, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-text-primary leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                      <span>{takeaway}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'instructions' && (
                <div className="space-y-3">
                  <span className="text-[11px] font-bold text-text-secondary uppercase tracking-wider block">
                    Learning Protocol
                  </span>
                  {simulation.instructions && simulation.instructions.length > 0 ? (
                    simulation.instructions.map((inst, i) => (
                      <div key={i} className="flex items-start gap-2 text-text-primary leading-relaxed">
                        <span className="w-5 h-5 rounded-full bg-highlight text-brand-primary flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span>{inst}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-text-secondary">
                      Follow the upcoming step-by-step interactive tasks when Milestone 3 is released.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
