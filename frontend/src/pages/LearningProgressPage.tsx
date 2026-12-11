import React from 'react';
import { useLearningProgress } from '@/features/learning/hooks/useLearningProgress';
import { ProgressOverview } from '@/features/learning/components';
import { Button, Badge } from '@/components/ui';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  RotateCcw,
  PlaySquare,
  Sparkles,
  BarChart3,
} from 'lucide-react';

export const LearningProgressPage: React.FC = () => {
  const { topics, overallStats, resetAllProgress, error } = useLearningProgress();

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all your learning progress and quiz scores?')) {
      resetAllProgress();
    }
  };

  return (
    <div className="space-y-8">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </div>
      )}
      {/* Page Header */}
      <div className="bg-white rounded-3xl border border-border-default p-6 sm:p-8 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="brand" size="sm">
              Student Dashboard
            </Badge>
            <Badge variant="success" size="sm">
              Live Progress Tracking
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
            Learning Progress & Analytics
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
            Monitor your curriculum milestones, lesson completions, quiz evaluations, and mastery across all available learning topics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/analytics">
            <Button
              variant="primary"
              size="md"
              leftIcon={<BarChart3 className="w-4 h-4" />}
            >
              Advanced Analytics & History
            </Button>
          </Link>

          <Link to="/learn">
            <Button
              variant="secondary"
              size="md"
              leftIcon={<BookOpen className="w-4 h-4" />}
            >
              Continue Learning
            </Button>
          </Link>

          <Button
            variant="ghost"
            size="md"
            onClick={handleReset}
            className="text-text-secondary hover:text-accent"
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
          >
            Reset Progress
          </Button>
        </div>
      </div>

      {/* Progress Overview Visuals */}
      <ProgressOverview topics={topics} overallStats={overallStats} />

      {/* Tips & Guidance Card */}
      <div className="bg-gradient-to-r from-highlight/50 to-teal-50/50 rounded-2xl border border-brand-primary/20 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white text-brand-primary flex items-center justify-center shadow-xs shrink-0">
            <Sparkles className="w-5 h-5 text-brand-primary" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-text-primary">
              How is topic completion calculated?
            </h4>
            <p className="text-[11px] text-text-secondary">
              Reading the full theory lesson awards <strong>50%</strong>. Scoring 70% or higher on the concept quiz awards the remaining <strong>50%</strong> for 100% mastery!
            </p>
          </div>
        </div>

        <Link to="/simulations">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<PlaySquare className="w-3.5 h-3.5 text-brand-primary" />}
          >
            Open Simulations
          </Button>
        </Link>
      </div>
    </div>
  );
};
