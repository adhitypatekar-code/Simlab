import React from 'react';
import { TopicProgressState } from '../types';
import { BookOpen, CheckCircle2, Award, BarChart2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ProgressOverviewProps {
  topics: TopicProgressState[];
  overallStats: {
    totalTopics: number;
    topicsOpened: number;
    lessonsCompleted: number;
    totalQuizzesAttempted: number;
    averageQuizScore: number;
    overallCompletionPercentage: number;
  };
  className?: string;
}

export const ProgressOverview: React.FC<ProgressOverviewProps> = ({
  topics,
  overallStats,
  className = '',
}) => {
  return (
    <div className={`space-y-6 ${className}`}>
      {/* 4 Quick Stat Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Topics Opened */}
        <div className="bg-white rounded-2xl border border-border-default p-4 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-semibold text-text-secondary uppercase tracking-wider block">
              Topics Explored
            </span>
            <span className="text-xl sm:text-2xl font-extrabold text-text-primary mt-0.5 block">
              {overallStats.topicsOpened} <span className="text-xs text-text-secondary font-normal">/ {overallStats.totalTopics}</span>
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-highlight text-brand-primary flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>

        {/* Lessons Completed */}
        <div className="bg-white rounded-2xl border border-border-default p-4 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-semibold text-text-secondary uppercase tracking-wider block">
              Lessons Read
            </span>
            <span className="text-xl sm:text-2xl font-extrabold text-text-primary mt-0.5 block">
              {overallStats.lessonsCompleted} <span className="text-xs text-text-secondary font-normal">/ {overallStats.totalTopics}</span>
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-brand-secondary flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* Quizzes Taken */}
        <div className="bg-white rounded-2xl border border-border-default p-4 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-semibold text-text-secondary uppercase tracking-wider block">
              Quizzes Taken
            </span>
            <span className="text-xl sm:text-2xl font-extrabold text-text-primary mt-0.5 block">
              {overallStats.totalQuizzesAttempted}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
        </div>

        {/* Overall Completion */}
        <div className="bg-white rounded-2xl border border-border-default p-4 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-semibold text-text-secondary uppercase tracking-wider block">
              Overall Mastery
            </span>
            <span className="text-xl sm:text-2xl font-extrabold text-brand-primary mt-0.5 block">
              {overallStats.overallCompletionPercentage}%
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-status-success flex items-center justify-center">
            <BarChart2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Global Mastery Progress Bar Card */}
      <div className="bg-white rounded-2xl border border-border-default p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-text-primary">Curriculum Completion Progress</span>
          <span className="font-mono font-bold text-brand-primary text-sm">
            {overallStats.overallCompletionPercentage}%
          </span>
        </div>
        <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden p-0.5 border border-border-default">
          <div
            className="h-full bg-brand-primary rounded-full transition-all duration-500"
            style={{ width: `${overallStats.overallCompletionPercentage}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-text-secondary">
          <span>Formula: 50% Theory Lesson + 50% Quiz Mastery (&ge; 70%)</span>
          <span>Average Quiz Score: <strong>{overallStats.averageQuizScore}%</strong></span>
        </div>
      </div>

      {/* Topic-Wise Breakdown Table */}
      <div className="bg-white rounded-2xl border border-border-default overflow-hidden shadow-xs">
        <div className="p-4 border-b border-border-default flex items-center justify-between">
          <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
            Topic-Wise Learning Breakdown
          </h3>
          <span className="text-xs text-text-secondary">
            {topics.filter((t) => t.completionPercentage === 100).length} of {topics.length} Mastered
          </span>
        </div>

        <div className="divide-y divide-border-default">
          {topics.map((topic) => (
            <div
              key={topic.topicId}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors"
            >
              <div className="space-y-1 min-w-[200px]">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-text-primary">{topic.title}</h4>
                  {topic.completionPercentage === 100 && (
                    <span className="text-[10px] font-bold text-status-success bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded">
                      Completed
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-text-secondary">
                  <span>Lesson: {topic.lessonCompleted ? '✓ Read' : 'Unread'}</span>
                  <span>&bull;</span>
                  <span>Quizzes: {topic.quizzesAttempted}</span>
                  <span>&bull;</span>
                  <span>Best Score: {topic.bestQuizScore}%</span>
                </div>
              </div>

              {/* Progress bar per topic */}
              <div className="flex items-center gap-4 flex-1 max-w-xs">
                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      topic.completionPercentage === 100
                        ? 'bg-status-success'
                        : topic.completionPercentage >= 50
                        ? 'bg-brand-primary'
                        : 'bg-slate-300'
                    }`}
                    style={{ width: `${topic.completionPercentage}%` }}
                  />
                </div>
                <span className="font-mono text-xs font-bold text-text-primary w-10 text-right">
                  {topic.completionPercentage}%
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <Link
                  to={`/learn/${topic.topicId}`}
                  className="text-xs font-semibold text-brand-primary hover:underline flex items-center gap-1"
                >
                  <span>Learn & Quiz</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

