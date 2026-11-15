import React from 'react';
import { Clock } from 'lucide-react';
import { CPUState } from '../engine/types/states';

export interface TimelineRendererProps {
  state?: CPUState;
  className?: string;
}

export const TimelineRenderer: React.FC<TimelineRendererProps> = ({ className = '' }) => {
  return (
    <div className={`h-72 sm:h-84 bg-white rounded-2xl border border-border-default p-6 flex flex-col items-center justify-center text-center shadow-xs ${className}`}>
      <div className="w-12 h-12 rounded-2xl bg-highlight flex items-center justify-center text-brand-primary mb-3">
        <Clock className="w-6 h-6" />
      </div>
      <h4 className="text-sm font-bold text-text-primary mb-1">Process Scheduling Timeline Renderer</h4>
      <p className="text-xs text-text-secondary max-w-sm mb-3">
        Animated Gantt scheduling timeline with preemptive time-slice markers and waiting time indicators.
      </p>
      <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
        Engine Framework Ready &bull; Active in Upcoming Track
      </span>
    </div>
  );
};
