import React from 'react';
import { useParams, Navigate } from 'react-router-dom';
import {
  Code2,
  Cpu,
  Box,
  Network,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { SUBJECTS } from '@/data/subjects';
import { SIMULATIONS } from '@/data/simulations';
import { SimulationCard } from '@/components/simulations/SimulationCard';
import { Card, Badge, ComingSoonBadge } from '@/components/ui';

export const SubjectDetailPage: React.FC = () => {
  const { subjectId } = useParams<{ subjectId: string }>();

  const subject = SUBJECTS.find((s) => s.id === subjectId);

  if (!subject) {
    return <Navigate to="/subjects" replace />;
  }

  // Get simulations belonging to this subject
  const subjectSimulations = SIMULATIONS.filter((s) => s.subjectId === subject.id);
  const availableSimulations = subjectSimulations.filter((s) => s.status === 'available');
  const comingSoonSimulations = subjectSimulations.filter((s) => s.status === 'coming-soon');

  const icons = {
    dsa: Code2,
    os: Cpu,
    oop: Box,
    cn: Network,
  };
  const SubjectIcon = icons[subject.id] || Code2;

  return (
    <div className="space-y-10">
      {/* Subject Hero Card */}
      <section
        className="bg-white rounded-3xl border border-border-default p-6 sm:p-10 shadow-xs relative overflow-hidden border-t-8"
        style={{ borderTopColor: subject.accentColor }}
      >
        <div className="flex flex-col md:flex-row items-start justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-3">
              <Badge variant={subject.id}>{subject.shortName}</Badge>
              <span className="text-xs text-text-secondary">Core Academic Curriculum</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-text-primary tracking-tight mb-4">
              {subject.name}
            </h1>

            <p className="text-sm sm:text-base text-text-secondary leading-relaxed mb-6">
              {subject.description}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {subject.features.map((feat, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-bg-secondary border border-border-default text-xs font-medium text-text-secondary"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" style={{ color: subject.accentColor }} />
                  {feat}
                </span>
              ))}
            </div>
          </div>

          {/* Right Icon Box */}
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"
            style={{ backgroundColor: subject.badgeBg, color: subject.accentColor }}
          >
            <SubjectIcon className="w-10 h-10" />
          </div>
        </div>
      </section>

      {/* Available Simulations for this subject */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
              Interactive Simulations
            </h2>
            <p className="text-xs sm:text-sm text-text-secondary mt-1">
              Modules configured for interactive visual step-throughs.
            </p>
          </div>
          <Badge variant="brand">{availableSimulations.length} Available</Badge>
        </div>

        {availableSimulations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableSimulations.map((sim) => (
              <SimulationCard key={sim.id} simulation={sim} />
            ))}
          </div>
        ) : (
          <Card className="text-center p-8 bg-slate-50 border-dashed">
            <Sparkles className="w-8 h-8 text-amber-500 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-text-primary mb-1">
              Simulations in Development
            </h3>
            <p className="text-xs text-text-secondary max-w-md mx-auto mb-4">
              The interactive simulation engines for {subject.name} are currently in development for Milestone 3. Explore the curriculum topics below.
            </p>
          </Card>
        )}
      </section>

      {/* Topic Categories Breakdown */}
      <section>
        <div className="mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
            Curriculum Topics &amp; Coverage
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Complete theoretical and practical scope included in the {subject.shortName} track.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {subject.topics.map((topic) => (
            <Card key={topic.id} className="p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-text-primary">{topic.name}</h3>
                {topic.simulationCount > 0 ? (
                  <Badge variant="success" size="sm">
                    {topic.simulationCount} Active Simulation{topic.simulationCount > 1 ? 's' : ''}
                  </Badge>
                ) : (
                  <ComingSoonBadge size="sm" label="Upcoming" />
                )}
              </div>

              <p className="text-xs text-text-secondary leading-relaxed mb-4">
                {topic.description}
              </p>

              {/* Items List */}
              <div className="pt-3 border-t border-border-default space-y-1.5">
                <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider block mb-2">
                  Key Conceptual Units
                </span>
                {topic.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-text-primary">
                    <div
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: subject.accentColor }}
                    />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Upcoming / Planned Modules */}
      {comingSoonSimulations.length > 0 && (
        <section>
          <div className="mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-text-primary tracking-tight">
              Roadmap: Scheduled Simulations for {subject.shortName}
            </h2>
            <p className="text-xs text-text-secondary mt-1">
              Upcoming interactive modules in active design pipeline.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {comingSoonSimulations.map((sim) => (
              <SimulationCard key={sim.id} simulation={sim} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
