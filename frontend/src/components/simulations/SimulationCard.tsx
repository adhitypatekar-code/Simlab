import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Play, BookOpen } from 'lucide-react';
import { Simulation } from '@/types';
import { Card, Badge, Button, ComingSoonBadge } from '@/components/ui';
import { BookmarkButton } from '@/features/bookmarks/BookmarkButton';

export interface SimulationCardProps {
  simulation: Simulation;
}

export const SimulationCard: React.FC<SimulationCardProps> = ({ simulation }) => {
  const isAvailable = simulation.status === 'available';

  const difficultyVariant = {
    Beginner: 'success',
    Intermediate: 'warning',
    Advanced: 'accent',
  }[simulation.difficulty] as 'success' | 'warning' | 'accent';

  return (
    <Card hoverEffect className="flex flex-col justify-between group">
      <div>
        {/* Badges Bar */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <Badge variant={simulation.subjectId}>{simulation.subjectName}</Badge>
          <div className="flex items-center gap-1.5">
            <Badge variant={difficultyVariant} size="sm">
              {simulation.difficulty}
            </Badge>
            <BookmarkButton compact resource={{
              resource_type: 'simulation',
              resource_id: simulation.slug,
              title: simulation.title,
              href: `/simulations/${simulation.slug}`,
              subject: simulation.subjectName,
              description: simulation.description,
            }} />
          </div>
        </div>

        {/* Title */}
        <h3 className="text-base sm:text-lg font-bold text-text-primary tracking-tight mb-2 group-hover:text-brand-primary transition-colors">
          {simulation.title}
        </h3>

        {/* Description */}
        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed line-clamp-2 mb-4">
          {simulation.description}
        </p>

        {/* Meta details */}
        <div className="flex items-center justify-between text-xs text-text-secondary mb-4 pt-3 border-t border-border-default">
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-text-secondary" />
            {simulation.estimatedTime}
          </span>
          {simulation.complexity && (
            <span className="font-mono text-[11px] bg-bg-secondary px-2 py-0.5 rounded border border-border-default text-text-primary">
              {simulation.complexity.time}
            </span>
          )}
        </div>
      </div>

      {/* Footer CTA */}
      <div className="pt-2">
        {isAvailable ? (
          <div className="flex items-center gap-2">
            <Link to={`/simulations/${simulation.slug}`} className="flex-1">
              <Button
                variant="primary"
                size="sm"
                fullWidth
                leftIcon={<Play className="w-3.5 h-3.5 fill-current" />}
                className="group-hover:shadow-md"
              >
                Visualize
              </Button>
            </Link>

            <Link to={`/learn/${simulation.slug}`} className="flex-1">
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                leftIcon={<BookOpen className="w-3.5 h-3.5 text-brand-primary" />}
              >
                Learn
              </Button>
            </Link>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 p-2 bg-slate-50 rounded-xl border border-dashed border-border-default">
            <ComingSoonBadge size="sm" label="Preview Coming (M3)" />
            <Link to={`/simulations/${simulation.slug}`}>
              <Button variant="ghost" size="sm" className="text-xs">
                Inspect Spec
              </Button>
            </Link>
          </div>
        )}
      </div>
    </Card>
  );
};
