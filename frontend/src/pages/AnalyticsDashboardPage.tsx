import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLearningAnalytics } from '@/features/learning/hooks/useLearningAnalytics';
import {
  AnalyticsCards,
  VisualAnalyticsCharts,
  QuizHistoryTable,
  ActivityTimeline,
  RecommendationsSection,
  ActiveSessionPill,
} from '@/features/learning/components';
import {
  BarChart3,
  Layers,
  Trophy,
  Clock,
  Sparkles,
  RotateCcw,
  BookOpen,
  PlaySquare,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';
import { Button } from '@/components/ui';

export const AnalyticsDashboardPage: React.FC = () => {
  const { summary, quizzes, activities, resetAllAnalytics, isSyncing } =
    useLearningAnalytics();

  const [activeTab, setActiveTab] = useState<'overview' | 'topics' | 'quizzes' | 'activity'>('overview');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <BarChart3 className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
              Learning Analytics
            </span>
            {isSyncing && (
              <span className="text-[11px] text-slate-400 animate-pulse">Syncing...</span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Learning Analytics & Performance
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            Real-time tracking of active study duration, topic comprehension, assessment accuracy, and personalized recommendations.
          </p>
        </div>

        {/* Right Header Controls: Active Study Pill & Reset */}
        <div className="flex flex-wrap items-center gap-3">
          <ActiveSessionPill />

          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors"
            title="Reset local analytics and backend session data"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Analytics
          </button>
        </div>
      </div>

      {/* Confirmation Modal for Reset */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Reset All Analytics Data?</h3>
            <p className="text-xs text-slate-600 mb-6 leading-relaxed">
              This will clear your quiz history, active learning session durations, and activity logs from both LocalStorage and the backend database.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAllAnalytics();
                  setShowResetConfirm(false);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-rose-600 text-white hover:bg-rose-700 shadow-xs"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1 bg-white p-1.5 rounded-xl border border-slate-200 shadow-xs text-xs font-semibold overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
            activeTab === 'overview'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Overview & Insights
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('topics')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
            activeTab === 'topics'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Topic Performance ({summary.topicAnalytics.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('quizzes')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
            activeTab === 'quizzes'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Trophy className="w-3.5 h-3.5" />
          Quiz History ({quizzes.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('activity')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
            activeTab === 'activity'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          Activity Timeline ({activities.length})
        </button>
      </div>

      {/* TAB 1: Overview & Insights */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <AnalyticsCards summary={summary} />
          <RecommendationsSection
            recommendations={summary.recommendations}
            insufficientData={summary.insufficientData}
            insufficientDataMessage={summary.insufficientDataMessage}
          />
          <VisualAnalyticsCharts summary={summary} />
        </div>
      )}

      {/* TAB 2: Topic Performance Breakdown */}
      {activeTab === 'topics' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Topic-Wise Performance Analytics</h3>
              <p className="text-xs text-slate-500">
                Detailed metrics for all six core computer science modules
              </p>
            </div>
            <Link to="/learn">
              <Button variant="secondary" size="sm" rightIcon={<BookOpen className="w-3.5 h-3.5" />}>
                Go to Learning Hub
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {summary.topicAnalytics.map((topic) => {
              const isStrongest = summary.strongestTopic === topic.title;
              const isWeakest = summary.weakestTopic === topic.title && topic.completionPercentage < 100;

              return (
                <div
                  key={topic.topicId}
                  className={`bg-white rounded-xl border p-5 shadow-sm transition-all flex flex-col justify-between ${
                    isStrongest
                      ? 'border-emerald-300 ring-2 ring-emerald-500/10'
                      : isWeakest
                      ? 'border-amber-300 ring-2 ring-amber-500/10'
                      : 'border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h4 className="font-bold text-slate-900 text-base">{topic.title}</h4>
                      {isStrongest ? (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Top Strongest
                        </span>
                      ) : isWeakest ? (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                          Needs Focus
                        </span>
                      ) : null}
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-500 font-medium">Completion</span>
                        <span className="font-bold text-slate-900">{topic.completionPercentage}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            topic.completionPercentage >= 100 ? 'bg-emerald-500' : 'bg-blue-600'
                          }`}
                          style={{ width: `${Math.max(4, topic.completionPercentage)}%` }}
                        />
                      </div>
                    </div>

                    {/* Metrics Grid */}
                    <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-slate-500 block text-[10px]">Lesson Status</span>
                        <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                          {topic.lessonCompleted ? (
                            <>
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Finished
                            </>
                          ) : (
                            <>
                              <HelpCircle className="w-3.5 h-3.5 text-slate-400" /> Incomplete
                            </>
                          )}
                        </span>
                      </div>

                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-slate-500 block text-[10px]">Quiz Attempts</span>
                        <span className="font-semibold text-slate-800 mt-0.5 block">
                          {topic.quizzesAttempted} {topic.quizzesAttempted === 1 ? 'attempt' : 'attempts'}
                        </span>
                      </div>

                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-slate-500 block text-[10px]">Best Score</span>
                        <span className="font-semibold text-slate-800 mt-0.5 block">
                          {topic.bestQuizScore > 0 ? `${Math.round(topic.bestQuizScore)}%` : 'No score'}
                        </span>
                      </div>

                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-slate-500 block text-[10px]">Average Score</span>
                        <span className="font-semibold text-slate-800 mt-0.5 block">
                          {topic.averageQuizScore > 0 ? `${Math.round(topic.averageQuizScore)}%` : 'No score'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <Link
                      to={`/learn/${topic.topicId}`}
                      className="flex-1 text-center py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Study Theory
                    </Link>

                    <Link
                      to={`/workspace/${topic.topicId}`}
                      className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                      title="Open interactive simulation"
                    >
                      <PlaySquare className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Quiz History */}
      {activeTab === 'quizzes' && (
        <div className="space-y-4">
          <QuizHistoryTable quizzes={quizzes} />
        </div>
      )}

      {/* TAB 4: Activity Timeline */}
      {activeTab === 'activity' && (
        <div className="space-y-4">
          <ActivityTimeline activities={activities} />
        </div>
      )}
    </div>
  );
};

