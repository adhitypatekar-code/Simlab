import React, { useState } from 'react';
import { DryRunStep } from '../types';
import { ArrowLeft, ArrowRight, RotateCcw, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui';

interface DryRunVisualizerProps {
  inputDataset: string;
  objective: string;
  steps: DryRunStep[];
  finalOutcome: string;
}

export const DryRunVisualizer: React.FC<DryRunVisualizerProps> = ({
  inputDataset,
  objective,
  steps,
  finalOutcome,
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  if (!steps || steps.length === 0) {
    return null;
  }

  const currentStep = steps[currentStepIndex];
  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === steps.length - 1;

  return (
    <div className="bg-white rounded-2xl border border-border-default p-6 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-border-default gap-2">
        <div>
          <span className="text-[11px] font-bold text-brand-primary uppercase tracking-wider block">
            Step-by-Step Manual Trace
          </span>
          <h3 className="text-base font-bold text-text-primary">
            Dry Run Walkthrough
          </h3>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-text-secondary">Input:</span>
          <span className="bg-bg-secondary px-2.5 py-1 rounded-lg border border-border-default font-bold text-text-primary">
            {inputDataset}
          </span>
        </div>
      </div>

      {/* Objective badge */}
      <div className="text-xs text-text-secondary bg-slate-50 p-3 rounded-xl border border-border-default flex items-center justify-between">
        <span><strong>Objective:</strong> {objective}</span>
        <span className="font-mono text-[11px] text-brand-primary font-bold">
          Step {currentStepIndex + 1} of {steps.length}
        </span>
      </div>

      {/* Current Step State Visual Card */}
      <div className="p-5 rounded-2xl bg-slate-900 text-white font-mono space-y-4 shadow-sm">
        <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800">
          <span className="font-bold text-slate-200">
            Pass / Cycle State (Step #{currentStep.step})
          </span>
          <span className="text-[11px] bg-slate-800 px-2 py-0.5 rounded text-teal-400 font-bold">
            Live Trace
          </span>
        </div>

        {/* State ASCII / Array Visual */}
        <div className="py-4 text-center">
          <span className="text-xl sm:text-2xl font-bold tracking-widest text-emerald-400 select-all block">
            {currentStep.stateRepresentation}
          </span>
        </div>

        {/* Trace Variables */}
        {currentStep.variables && Object.keys(currentStep.variables).length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 border-t border-slate-800 text-xs">
            {Object.entries(currentStep.variables).map(([k, v]) => (
              <span key={k} className="bg-slate-800/80 px-2.5 py-1 rounded border border-slate-700 text-slate-300">
                <span className="text-slate-400 font-normal">{k}:</span> <strong className="text-white">{v}</strong>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Step Explanation Text */}
      <div className="p-4 rounded-xl bg-highlight/40 border border-brand-primary/20 space-y-1">
        <span className="text-[11px] font-bold text-brand-primary uppercase tracking-wider block">
          Explanation for this step
        </span>
        <p className="text-xs text-text-primary leading-relaxed font-medium">
          {currentStep.explanation}
        </p>
      </div>

      {/* Terminal Completion Notice on Last Step */}
      {isLast && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium">
          <CheckCircle2 className="w-4 h-4 text-status-success shrink-0" />
          <span>{finalOutcome}</span>
        </div>
      )}

      {/* Stepping Navigation Controls */}
      <div className="flex items-center justify-between pt-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setCurrentStepIndex((prev) => Math.max(0, prev - 1))}
          disabled={isFirst}
          leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
        >
          Previous Step
        </Button>

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentStepIndex(0)}
            leftIcon={<RotateCcw className="w-3 h-3" />}
          >
            Restart
          </Button>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setCurrentStepIndex((prev) => Math.min(steps.length - 1, prev + 1))}
          disabled={isLast}
          rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
        >
          {isLast ? 'Dry Run Finished' : 'Next Step'}
        </Button>
      </div>
    </div>
  );
};
