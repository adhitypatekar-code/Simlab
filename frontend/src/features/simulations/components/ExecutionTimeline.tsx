import React from 'react';
import { CheckCircle2, Activity } from 'lucide-react';
import { Badge } from '@/components/ui';

export interface ExecutionTimelineProps {
  currentStepIndex: number;
  totalSteps: number;
  operation: string;
  isCompleted: boolean;
  onJumpToStep: (index: number) => void;
  className?: string;
}

export const ExecutionTimeline: React.FC<ExecutionTimelineProps> = ({
  currentStepIndex,
  totalSteps,
  operation,
  isCompleted,
  onJumpToStep,
  className = '',
}) => {
  const percentage =
    totalSteps > 1 ? Math.round((currentStepIndex / (totalSteps - 1)) * 100) : 100;

  return (
    <div className={`bg-white rounded-2xl border border-border-default p-4 shadow-xs space-y-3 ${className}`}>
      {/* Top Details */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-text-secondary uppercase tracking-wider text-[11px]">
            Execution Timeline
          </span>
          <span className="font-mono font-bold text-text-primary bg-bg-secondary px-2 py-0.5 rounded border border-border-default">
            Step {currentStepIndex + 1} / {totalSteps}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={isCompleted ? 'success' : 'brand'} size="sm">
            {isCompleted ? (
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Completed ({percentage}%)
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <Activity className="w-3 h-3 animate-spin" /> In Progress ({percentage}%)
              </span>
            )}
          </Badge>
        </div>
      </div>

      {/* Step Scrubber Slider */}
      <div className="relative flex items-center w-full">
        <input
          type="range"
          min={0}
          max={totalSteps - 1}
          value={currentStepIndex}
          onChange={(e) => onJumpToStep(parseInt(e.target.value, 10))}
          className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-brand-primary"
          aria-label="Seek execution step"
        />
      </div>

      {/* Operation Tag */}
      <div className="flex items-center justify-between text-[11px] text-text-secondary pt-1">
        <span className="font-mono">
          Operation: <strong className="text-brand-primary font-bold">{operation}</strong>
        </span>
        <span className="font-mono text-text-secondary">
          {percentage}% Executed
        </span>
      </div>
    </div>
  );
};

