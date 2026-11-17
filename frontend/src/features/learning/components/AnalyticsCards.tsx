import React from 'react';
import { AnalyticsSummary } from '../types';
import {
  CheckCircle2,
  Trophy,
  Clock,
  TrendingUp,
  Award,
} from 'lucide-react';

interface AnalyticsCardsProps {
  summary: AnalyticsSummary;
}

export const AnalyticsCards: React.FC<AnalyticsCardsProps> = ({ summary }) => {
  // Format total seconds to human readable
  const formatTime = (totalSecs: number) => {
    if (totalSecs === 0) return '0m';
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Overall Completion */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-500">Overall Progress</span>
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-3xl font-bold text-slate-900">
            {summary.overallCompletionPercentage}%
          </span>
          <span className="text-xs font-medium text-slate-500">
            ({summary.topicsCompleted}/{summary.totalTopics} mastered)
          </span>
        </div>
        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
          <div
            className="bg-blue-600 h-full rounded-full transition-all duration-500"
            style={{ width: `${summary.overallCompletionPercentage}%` }}
          />
        </div>
      </div>

      {/* 2. Total Quizzes & Average Score */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-500">Quiz Performance</span>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Trophy className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-3xl font-bold text-slate-900">
            {summary.averageQuizScore}%
          </span>
          <span className="text-xs font-medium text-emerald-600">
            Avg Score
          </span>
        </div>
        <div className="text-xs text-slate-500">
          {summary.totalQuizzesAttempted} quizzes taken • High: {summary.highestQuizScore}%
        </div>
      </div>

      {/* 3. Active Learning Time */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-500">Active Learning Time</span>
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-3xl font-bold text-slate-900">
            {formatTime(summary.totalLearningTimeSeconds)}
          </span>
          <span className="text-xs font-medium text-slate-500">total</span>
        </div>
        <div className="text-xs text-slate-500">
          Today: {formatTime(summary.dailyLearningTimeSeconds)} • Week: {formatTime(summary.weeklyLearningTimeSeconds)}
        </div>
      </div>

      {/* 4. Strongest Topic */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-500">Top Mastery Topic</span>
          <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
        </div>
        <div className="text-xl font-bold text-slate-900 truncate mb-1">
          {summary.strongestTopic || 'No data yet'}
        </div>
        <div className="text-xs text-slate-500 flex items-center gap-1">
          <TrendingUp className="w-3.5 h-3.5 text-purple-600" />
          {summary.strongestTopic ? 'Highest performance rating' : 'Complete a lesson to rank'}
        </div>
      </div>
    </div>
  );
};
