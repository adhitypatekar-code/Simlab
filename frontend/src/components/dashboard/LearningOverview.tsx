import React from 'react';
import { BookOpen, CheckCircle2, TrendingUp, Award, Info } from 'lucide-react';
import { StudentStats } from '@/types';
import { Card, ProgressIndicator } from '@/components/ui';

export interface LearningOverviewProps {
  stats: StudentStats;
}

export const LearningOverview: React.FC<LearningOverviewProps> = ({ stats }) => {
  return (
    <div className="space-y-4">
      {/* Demo Data Notice */}
      {stats.isDemoData && (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-highlight/60 border border-brand-primary/20 rounded-xl text-xs text-brand-primary">
          <Info className="w-3.5 h-3.5 shrink-0" />
          <span>
            <strong>Demo Learner Profile:</strong> Metrics shown below represent realistic sample student telemetry.
          </span>
        </div>
      )}

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Subjects Available */}
        <Card className="flex flex-col justify-between p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
              Subjects
            </span>
            <div className="w-8 h-8 rounded-lg bg-highlight flex items-center justify-center text-brand-primary">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
              {stats.subjectsAvailable}
            </div>
            <p className="text-xs text-text-secondary mt-1">Core CS modules</p>
          </div>
        </Card>

        {/* Simulations Completed */}
        <Card className="flex flex-col justify-between p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
              Simulations
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#DCFCE7] flex items-center justify-center text-status-success">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
              {stats.simulationsCompleted}
              <span className="text-sm font-normal text-text-secondary ml-1">/ {stats.totalSimulations}</span>
            </div>
            <p className="text-xs text-text-secondary mt-1">Available in catalogue</p>
          </div>
        </Card>

        {/* Learning Progress */}
        <Card className="flex flex-col justify-between p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
              Progress
            </span>
            <div className="w-8 h-8 rounded-lg bg-highlight flex items-center justify-center text-brand-primary">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight mb-2">
              {stats.learningProgressPercentage}%
            </div>
            <ProgressIndicator
              value={stats.learningProgressPercentage}
              showPercentage={false}
              size="sm"
            />
          </div>
        </Card>

        {/* Quiz Performance */}
        <Card className="flex flex-col justify-between p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
              Accuracy
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#FEF3C7] flex items-center justify-center text-[#B45309]">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
              {stats.quizScorePercentage}%
            </div>
            <p className="text-xs text-text-secondary mt-1">Concept check score</p>
          </div>
        </Card>
      </div>
    </div>
  );
};
