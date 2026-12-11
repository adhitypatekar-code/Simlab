import React from 'react';
import { useActiveLearningTimer } from '../hooks/useActiveLearningTimer';
import { Clock, PauseCircle } from 'lucide-react';

interface ActiveSessionPillProps {
  topicId?: string;
}

export const ActiveSessionPill: React.FC<ActiveSessionPillProps> = ({ topicId }) => {
  const { activeSeconds, isActivelyTracking, isIdle, error } = useActiveLearningTimer(topicId);

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors shadow-2xs ${
        isActivelyTracking && !isIdle
          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
          : 'bg-amber-50 text-amber-800 border-amber-200'
      }`}
      title={
        isActivelyTracking && !isIdle
          ? 'Active learning timer is running'
          : 'Timer paused (window blurred or user idle)'
      }
    >
      {isActivelyTracking && !isIdle ? (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
      ) : (
        <PauseCircle className="w-3.5 h-3.5 text-amber-600" />
      )}

      <span className="flex items-center gap-1 font-mono font-semibold">
        <Clock className="w-3 h-3 opacity-70" />
        {formatSeconds(activeSeconds)}
      </span>

      <span className="text-[10px] text-slate-500 hidden sm:inline">
        {isActivelyTracking && !isIdle ? 'Active Study' : 'Paused'}
      </span>
      {error && <span className="sr-only" role="alert">{error}</span>}
    </div>
  );
};

