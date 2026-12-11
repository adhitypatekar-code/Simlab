import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Sparkles, ArrowRight, Compass, BookOpen, BarChart3 } from 'lucide-react';
import { SUBJECTS } from '@/data/subjects';
import { SIMULATIONS } from '@/data/simulations';
import { formatLastAccessed } from '@/data/dashboard';
import { RecentActivityCard } from '@/components/dashboard/RecentActivityCard';
import { SubjectCard } from '@/components/subjects/SubjectCard';
import { SimulationCard } from '@/components/simulations/SimulationCard';
import { SectionHeading, Button } from '@/components/ui';
import { DashboardSummary, getDashboardSummary } from '@/services/api';
import { RecentModule, SubjectId } from '@/types';

export const DashboardPage: React.FC = () => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);
    getDashboardSummary()
      .then((response) => {
        if (active) setSummary(response);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : 'Could not load your dashboard.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const welcomeName = summary?.user_name.trim() || 'Learner';
  const recentModules: RecentModule[] = (summary?.continue_learning ?? []).map((item, index) => ({
    id: `${item.resource_id}-${index}`,
    navigationPath: item.navigation_path,
    title: item.title,
    subjectId: item.subject_id ? item.subject_id as SubjectId : undefined,
    subjectName: item.subject_name,
    lastAccessed: formatLastAccessed(item.last_accessed),
    progress: item.progress_percentage,
  }));
  // Recommended simulations: selection from available simulations
  const recommendedSimulations = SIMULATIONS.filter(
    (s) => s.id === 'bubble-sort' || s.id === 'binary-search' || s.id === 'fcfs-scheduling',
  );

  return (
    <div className="space-y-10">
      {/* 1. Welcome Section */}
      <section className="bg-white rounded-3xl border border-border-default p-6 sm:p-10 shadow-xs relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-highlight text-brand-primary text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            SimuLab Learning Dashboard
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-text-primary tracking-tight mb-3">
            Welcome back, {welcomeName}!
          </h1>

          <p className="text-sm sm:text-base text-text-secondary leading-relaxed mb-6">
            Continue building solid computer science mental models. Step through sorting passes, inspect CPU queues, and trace packets in real-time.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link to={recentModules[0]?.navigationPath ?? '/learn'}>
              <Button
                variant="primary"
                size="md"
                leftIcon={<Play className="w-4 h-4 fill-current" />}
              >
                {recentModules[0] ? `Continue Learning: ${recentModules[0].title}` : 'Start Learning'}
              </Button>
            </Link>
            <Link to="/analytics">
              <Button
                variant="secondary"
                size="md"
                leftIcon={<BarChart3 className="w-4 h-4 text-brand-primary" />}
              >
                Analytics & History
              </Button>
            </Link>
            <Link to="/learn">
              <Button
                variant="ghost"
                size="md"
                leftIcon={<BookOpen className="w-4 h-4 text-brand-primary" />}
              >
                Knowledge Center
              </Button>
            </Link>
            <Link to="/subjects">
              <Button
                variant="ghost"
                size="md"
                leftIcon={<Compass className="w-4 h-4" />}
              >
                Explore Subjects
              </Button>
            </Link>
          </div>
        </div>

        {/* Subtle Decorative Background Ring */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/3 w-96 h-96 rounded-full bg-highlight/40 pointer-events-none -z-0 blur-2xl" />
      </section>

      {/* 2. Continue Learning: Recently Accessed Modules */}
      <section>
        <SectionHeading
          title="Continue Learning"
          subtitle="Pick up exactly where you left off in your active simulation workspaces."
        />
        {isLoading ? (
          <p className="text-sm text-text-secondary" role="status">Loading your learning activity...</p>
        ) : error ? (
          <div className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={() => setRefreshKey((key) => key + 1)}>
              Retry
            </Button>
          </div>
        ) : recentModules.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recentModules.map((activity) => (
            <RecentActivityCard key={activity.id} activity={activity} />
          ))}
          </div>
        ) : !isLoading && !error ? (
          <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-border-default bg-white p-5 sm:flex-row sm:items-center">
            <p className="text-sm text-text-secondary">
              Start a lesson or simulation and your unfinished learning will appear here.
            </p>
            <Link to="/learn">
              <Button variant="primary" size="sm">Start Learning</Button>
            </Link>
          </div>
        ) : null}
      </section>

      {/* 4. Explore Subjects */}
      <section>
        <SectionHeading
          title="Explore Subjects"
          subtitle="Deep dive into the 4 core pillars with dedicated modules, topics, and interactive state engines."
          action={
            <Link to="/subjects">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                View all subjects
              </Button>
            </Link>
          }
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {SUBJECTS.map((subject) => (
            <SubjectCard key={subject.id} subject={subject} />
          ))}
        </div>
      </section>

      {/* 5. Recommended Simulations */}
      <section>
        <SectionHeading
          title="Recommended Next Simulations"
          subtitle="Curated visual walkthroughs matching your current learning trajectory."
          action={
            <Link to="/simulations">
              <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Full Catalogue
              </Button>
            </Link>
          }
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recommendedSimulations.map((sim) => (
            <SimulationCard key={sim.id} simulation={sim} />
          ))}
        </div>
      </section>
    </div>
  );
};
