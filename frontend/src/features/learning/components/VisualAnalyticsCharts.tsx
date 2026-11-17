import React from 'react';
import { AnalyticsSummary } from '../types';
import { BarChart3, Clock, AlertCircle, CheckCircle, Flame, Target } from 'lucide-react';

interface VisualAnalyticsChartsProps {
  summary: AnalyticsSummary;
}

export const VisualAnalyticsCharts: React.FC<VisualAnalyticsChartsProps> = ({ summary }) => {
  const maxDailyMinutes = Math.max(15, ...summary.dailyActivityTrends.map((d) => d.durationMinutes));

  return (
    <div className="space-y-6">
      {/* 2-Column Grid: Topic Progress & Weekly Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Topic Completion Breakdown */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-slate-900 text-base flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                Topic Completion Matrix
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Mastery levels across all 6 core computer science modules
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {summary.topicAnalytics.map((topic) => {
              const isMastered = topic.completionPercentage >= 100;
              const isInProgress = topic.completionPercentage > 0 && !isMastered;

              return (
                <div key={topic.topicId} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 flex items-center gap-1.5">
                      {isMastered ? (
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                      ) : isInProgress ? (
                        <span className="w-2 h-2 rounded-full bg-blue-500" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-slate-300" />
                      )}
                      {topic.title}
                    </span>
                    <span className="font-semibold text-slate-800">
                      {topic.completionPercentage}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden flex">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isMastered
                          ? 'bg-emerald-500'
                          : isInProgress
                          ? 'bg-blue-600'
                          : 'bg-slate-300'
                      }`}
                      style={{ width: `${Math.max(4, topic.completionPercentage)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: 7-Day Active Learning Trend */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-slate-900 text-base flex items-center gap-2">
                  <Clock className="w-5 h-5 text-amber-500" />
                  Weekly Active Learning Time
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Active minutes recorded each day (excluding idle time)
                </p>
              </div>
            </div>

            {/* Histogram Bars */}
            <div className="h-44 flex items-end justify-between gap-3 pt-6 pb-2 border-b border-slate-100">
              {summary.dailyActivityTrends.map((day) => {
                const heightPercent = Math.min(
                  100,
                  Math.round((day.durationMinutes / maxDailyMinutes) * 100)
                );
                const hasActivity = day.durationMinutes > 0;

                return (
                  <div key={day.date} className="flex-1 flex flex-col items-center gap-2 group relative">
                    {/* Tooltip */}
                    <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] rounded px-2 py-1 pointer-events-none whitespace-nowrap z-10 shadow-md">
                      {day.durationMinutes} mins • {day.activitiesCount} events
                    </div>

                    <div className="w-full max-w-[36px] bg-slate-100 h-32 rounded-t-md flex items-end overflow-hidden">
                      <div
                        className={`w-full rounded-t-md transition-all duration-500 ${
                          hasActivity
                            ? 'bg-gradient-to-t from-amber-500 to-amber-400 group-hover:from-amber-600 group-hover:to-amber-500'
                            : 'bg-transparent'
                        }`}
                        style={{ height: `${Math.max(hasActivity ? 12 : 0, heightPercent)}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-slate-600">{day.dayName}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-3">
            <span>Peak Day: {maxDailyMinutes} mins</span>
            <span>Total 7-Day: {Math.round(summary.weeklyLearningTimeSeconds / 60)} mins</span>
          </div>
        </div>
      </div>

      {/* Chart 3: Quiz Score Performance Trends */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-slate-900 text-base flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-600" />
              Quiz Performance History & Score Distribution
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Score trajectory across chronological quiz attempts
            </p>
          </div>
          {summary.recentQuizzes.length > 0 && (
            <span className="text-xs bg-emerald-50 text-emerald-700 font-medium px-2.5 py-1 rounded-full border border-emerald-200">
              {summary.recentQuizzes.length} Attempts Logged
            </span>
          )}
        </div>

        {summary.recentQuizzes.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
            <AlertCircle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">No Quiz Attempts Yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Complete any topic lesson and take a quiz to visualize your score progression, accuracy, and mastery trajectory.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="h-44 flex items-end gap-2 pt-6 pb-2 overflow-x-auto border-b border-slate-100">
              {summary.recentQuizzes.slice(0, 15).reverse().map((attempt, index) => {
                const isPassed = attempt.score >= 70;
                return (
                  <div key={attempt.id || index} className="flex-1 min-w-[42px] flex flex-col items-center gap-1 group relative">
                    <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] rounded px-2 py-1 pointer-events-none whitespace-nowrap z-10 shadow-md">
                      {attempt.topicTitle || attempt.topicId}: {attempt.score}% ({attempt.difficulty})
                    </div>
                    <span className="text-[10px] font-semibold text-slate-700">{Math.round(attempt.score)}%</span>
                    <div className="w-full max-w-[28px] bg-slate-100 h-28 rounded-t flex items-end overflow-hidden">
                      <div
                        className={`w-full rounded-t transition-all duration-500 ${
                          isPassed ? 'bg-emerald-500' : 'bg-rose-500'
                        }`}
                        style={{ height: `${Math.max(10, attempt.score)}%` }}
                      />
                    </div>
                    <span className="text-[9px] text-slate-500 truncate max-w-[42px]">
                      #{index + 1}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-sm inline-block" /> Passed (&ge;70%)
                <span className="w-2.5 h-2.5 bg-rose-500 rounded-sm inline-block ml-2" /> Needs Improvement (&lt;70%)
              </span>
              <span>Average: {summary.averageQuizScore}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Strongest and Weakest Spotlight Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl p-5">
          <div className="flex items-center gap-2 text-emerald-800 font-semibold mb-2 text-sm">
            <Flame className="w-4 h-4 text-emerald-600" />
            Strongest Topic Spotlight
          </div>
          <div className="text-xl font-bold text-slate-900 mb-1">
            {summary.strongestTopic || 'Keep Learning'}
          </div>
          <p className="text-xs text-slate-600">
            {summary.strongestTopic
              ? 'Demonstrated superior concept retention and high quiz scores in this subject.'
              : 'Complete lessons and quizzes to surface your highest performing subject.'}
          </p>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-5">
          <div className="flex items-center gap-2 text-amber-800 font-semibold mb-2 text-sm">
            <Target className="w-4 h-4 text-amber-600" />
            Recommended Focus Area
          </div>
          <div className="text-xl font-bold text-slate-900 mb-1">
            {summary.weakestTopic || 'No Weak Spots Yet'}
          </div>
          <p className="text-xs text-slate-600">
            {summary.weakestTopic
              ? 'Focus your upcoming study sessions here to balance your overall Computer Science mastery.'
              : 'Great job maintaining a balanced learning progress across all topics.'}
          </p>
        </div>
      </div>
    </div>
  );
};

