import React from 'react';
import { LearningActivityItem } from '../types';
import {
  Clock,
  BookOpen,
  CheckCircle2,
  Trophy,
  Play,
  Hourglass,
} from 'lucide-react';

interface ActivityTimelineProps {
  activities: LearningActivityItem[];
}

export const ActivityTimeline: React.FC<ActivityTimelineProps> = ({ activities }) => {
  const getEventIcon = (type: string) => {
    switch (type) {
      case 'quiz_completed':
        return <Trophy className="w-4 h-4 text-emerald-600" />;
      case 'lesson_completed':
        return <CheckCircle2 className="w-4 h-4 text-blue-600" />;
      case 'simulation_completed':
        return <Play className="w-4 h-4 text-purple-600" />;
      case 'learning_session_completed':
        return <Hourglass className="w-4 h-4 text-amber-600" />;
      case 'topic_opened':
      default:
        return <BookOpen className="w-4 h-4 text-slate-600" />;
    }
  };

  const getEventBadgeColor = (type: string) => {
    switch (type) {
      case 'quiz_completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'lesson_completed':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'simulation_completed':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'learning_session_completed':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const formatRelativeTime = (isoString: string) => {
    try {
      const now = Date.now();
      const past = new Date(isoString).getTime();
      const diffSecs = Math.floor((now - past) / 1000);

      if (diffSecs < 60) return 'Just now';
      if (diffSecs < 3600) return `${Math.floor(diffSecs / 60)}m ago`;
      if (diffSecs < 86400) return `${Math.floor(diffSecs / 3600)}h ago`;
      return new Date(isoString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return 'Recent';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-semibold text-slate-900 text-base flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            Learning Activity Timeline
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Chronological audit of study sessions, assessments, and simulator interactions
          </p>
        </div>
        <span className="text-xs text-slate-500 font-medium bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-full">
          {activities.length} Recorded Events
        </span>
      </div>

      {activities.length === 0 ? (
        <div className="p-8 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
          <Clock className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">No Learning Activity Logged Yet</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Your learning actions (reading theory, taking quizzes, and running simulations) will automatically appear on this timeline.
          </p>
        </div>
      ) : (
        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
          {activities.map((act) => (
            <div key={act.id} className="relative group">
              {/* Dot */}
              <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-white border-2 border-slate-300 group-hover:border-blue-600 flex items-center justify-center transition-colors">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 group-hover:bg-blue-600 transition-colors" />
              </div>

              {/* Card */}
              <div className="bg-slate-50 hover:bg-slate-100/80 transition-colors rounded-lg p-3.5 border border-slate-200/70">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <span className="p-1 rounded bg-white border border-slate-200">
                      {getEventIcon(act.eventType)}
                    </span>
                    <span className="text-xs font-semibold text-slate-900">{act.title}</span>
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
                    {formatRelativeTime(act.timestamp)}
                  </span>
                </div>

                {act.description && (
                  <p className="text-xs text-slate-600 mt-1 pl-7">{act.description}</p>
                )}

                <div className="mt-2 pl-7 flex items-center gap-2">
                  <span
                    className={`text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded border ${getEventBadgeColor(
                      act.eventType
                    )}`}
                  >
                    {act.eventType.replace('_', ' ')}
                  </span>
                  {act.topicId && (
                    <span className="text-[10px] text-slate-500 font-mono">
                      #{act.topicId}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

