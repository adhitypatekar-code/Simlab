import React from 'react';
import { Link } from 'react-router-dom';
import { LEARNING_CONTENT } from '@/data/learningContent';
import { useLearningProgress } from '@/features/learning/hooks/useLearningProgress';
import { ProgressOverview } from '@/features/learning/components';
import { Badge, Button } from '@/components/ui';
import {
  GraduationCap,
  PlaySquare,
  ArrowRight,
  Clock,
  Sparkles,
} from 'lucide-react';

export const LearningDashboardPage: React.FC = () => {
  const { topics, overallStats } = useLearningProgress();

  const contentList = Object.values(LEARNING_CONTENT);

  return (
    <div className="space-y-8">
      {/* Page Header Banner */}
      <div className="bg-white rounded-3xl border border-border-default p-6 sm:p-8 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-2 max-w-2xl relative z-10">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-brand-primary animate-pulse" />
            <Badge variant="brand" size="sm">
              Interactive Learning System
            </Badge>
            <Badge variant="neutral" size="sm">
              Theory &bull; Dry Runs &bull; Quizzes
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
            Computer Science Knowledge Center
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
            Understand the core principles, mathematical complexities, step-by-step dry runs, and practical software engineering applications behind fundamental algorithms and data structures.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 relative z-10">
          <Link to="/simulations">
            <Button
              variant="secondary"
              size="md"
              leftIcon={<PlaySquare className="w-4 h-4 text-brand-primary" />}
            >
              All Simulations
            </Button>
          </Link>
          <Link to="/progress">
            <Button
              variant="primary"
              size="md"
              leftIcon={<GraduationCap className="w-4 h-4" />}
            >
              My Learning Stats
            </Button>
          </Link>
        </div>
      </div>

      {/* Real-Time Learning Progress Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-brand-primary" />
            Your Learning Progress
          </h2>
          <Link to="/progress" className="text-xs font-semibold text-brand-primary hover:underline">
            View Detailed Analytics &rarr;
          </Link>
        </div>

        <ProgressOverview topics={topics} overallStats={overallStats} />
      </section>

      {/* Learning Topic Cards Grid */}
      <section className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-text-primary tracking-tight">
              Curriculum Learning Modules
            </h2>
            <p className="text-xs text-text-secondary">
              Study the concepts, inspect dry runs, and take quizzes to test your understanding.
            </p>
          </div>
          <span className="text-xs font-mono text-text-secondary font-semibold">
            {contentList.length} Modules Available
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {contentList.map((item) => {
            const topicProgress = topics.find((t) => t.topicId === item.id);
            const completionPct = topicProgress?.completionPercentage ?? 0;

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-border-default hover:border-brand-primary/40 hover:shadow-md transition-all flex flex-col justify-between p-5 space-y-4 group"
              >
                {/* Card Top */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={item.subjectId}>{item.subjectName}</Badge>
                    <span className="text-[11px] text-text-secondary font-mono flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {item.estimatedReadTime}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-text-primary group-hover:text-brand-primary transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-text-secondary line-clamp-2 mt-1 leading-relaxed">
                      {item.introduction.definition}
                    </p>
                  </div>

                  {/* Progress Indicator */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-text-secondary">Topic Mastery</span>
                      <span className="font-mono font-bold text-text-primary">
                        {completionPct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          completionPct === 100
                            ? 'bg-status-success'
                            : completionPct >= 50
                            ? 'bg-brand-primary'
                            : 'bg-slate-300'
                        }`}
                        style={{ width: `${completionPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-border-default flex items-center justify-between gap-2">
                  <Link to={`/simulations/${item.slug}`} className="flex-1">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full"
                      leftIcon={<PlaySquare className="w-3.5 h-3.5 text-brand-primary" />}
                    >
                      Visualize
                    </Button>
                  </Link>

                  <Link to={`/learn/${item.slug}`} className="flex-1">
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full"
                      rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                    >
                      Learn
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
