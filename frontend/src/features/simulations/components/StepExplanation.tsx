import React from 'react';
import { Info, Sparkles } from 'lucide-react';

export interface StepExplanationProps {
  operation: string;
  explanation: string;
  stepNumber: number;
  className?: string;
}

export const StepExplanation: React.FC<StepExplanationProps> = ({
  operation,
  explanation,
  stepNumber,
  className = '',
}) => {
  return (
    <div
      className={`bg-white rounded-2xl border border-border-default p-4 shadow-xs flex items-start gap-3.5 ${className}`}
    >
      <div className="w-9 h-9 rounded-xl bg-highlight text-brand-primary flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
        <Info className="w-5 h-5" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
            Step Explanation
          </span>
          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-bg-secondary text-text-secondary border border-border-default">
            State #{stepNumber}
          </span>
        </div>

        <p className="text-sm font-medium text-text-primary leading-relaxed">
          {explanation}
        </p>

        <div className="mt-2 pt-2 border-t border-border-default flex items-center gap-2 text-xs text-text-secondary">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span className="truncate">
            State Tag: <code className="font-mono text-brand-primary bg-highlight px-1.5 py-0.5 rounded">{operation}</code>
          </span>
        </div>
      </div>
    </div>
  );
};

