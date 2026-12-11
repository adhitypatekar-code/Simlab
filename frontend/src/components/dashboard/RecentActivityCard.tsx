import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Clock } from 'lucide-react';
import { RecentModule } from '@/types';
import { Card, Badge, Button, ProgressIndicator } from '@/components/ui';

export interface RecentActivityCardProps {
  activity: RecentModule;
}

export const RecentActivityCard: React.FC<RecentActivityCardProps> = ({ activity }) => {
  return (
    <Card hoverEffect className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          {activity.subjectId && activity.subjectName && (
            <Badge variant={activity.subjectId} size="sm">
              {activity.subjectName}
            </Badge>
          )}
          <span className="flex items-center gap-1 text-[11px] text-text-secondary">
            <Clock className="w-3 h-3" />
            {activity.lastAccessed}
          </span>
        </div>

        <h4 className="text-sm sm:text-base font-bold text-text-primary truncate mb-2">
          {activity.title}
        </h4>

        <div className="w-full max-w-xs">
          <ProgressIndicator
            value={activity.progress}
            size="sm"
            label="Module Mastery"
            showPercentage={true}
          />
        </div>
      </div>

      <div className="shrink-0 w-full sm:w-auto">
        <Link to={activity.navigationPath} className="block">
          <Button
            variant="secondary"
            size="sm"
            fullWidth
            leftIcon={<Play className="w-3 h-3 fill-current text-brand-primary" />}
            className="hover:border-brand-primary/40 hover:bg-highlight hover:text-brand-primary"
          >
            Continue
          </Button>
        </Link>
      </div>
    </Card>
  );
};
