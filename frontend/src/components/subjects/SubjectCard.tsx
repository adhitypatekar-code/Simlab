import React from 'react';
import { Link } from 'react-router-dom';
import { Code2, Cpu, Box, Network, ArrowRight, Layers, PlayCircle } from 'lucide-react';
import { Subject } from '@/types';
import { Card, Badge, Button } from '@/components/ui';

export interface SubjectCardProps {
  subject: Subject;
}

export const SubjectCard: React.FC<SubjectCardProps> = ({ subject }) => {
  const renderIcon = () => {
    switch (subject.iconName) {
      case 'Code2':
        return <Code2 className="w-6 h-6" />;
      case 'Cpu':
        return <Cpu className="w-6 h-6" />;
      case 'Box':
        return <Box className="w-6 h-6" />;
      case 'Network':
        return <Network className="w-6 h-6" />;
      default:
        return <Code2 className="w-6 h-6" />;
    }
  };

  return (
    <Card hoverEffect className="flex flex-col justify-between group">
      <div>
        {/* Header with Icon and ShortName Badge */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 duration-200"
            style={{
              backgroundColor: subject.badgeBg,
              color: subject.accentColor,
            }}
          >
            {renderIcon()}
          </div>
          <Badge variant={subject.id}>{subject.shortName}</Badge>
        </div>

        {/* Title and Description */}
        <h3 className="text-lg font-bold text-text-primary tracking-tight mb-2 group-hover:text-brand-primary transition-colors">
          {subject.name}
        </h3>
        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed line-clamp-3 mb-5">
          {subject.description}
        </p>

        {/* Counts & Metas */}
        <div className="grid grid-cols-2 gap-2 p-3 bg-bg-secondary rounded-xl border border-border-default mb-5 text-xs">
          <div className="flex items-center gap-1.5 text-text-secondary">
            <Layers className="w-3.5 h-3.5" style={{ color: subject.accentColor }} />
            <span>
              <strong className="text-text-primary">{subject.topicCount}</strong> Topics
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-text-secondary">
            <PlayCircle className="w-3.5 h-3.5" style={{ color: subject.accentColor }} />
            <span>
              <strong className="text-text-primary">{subject.simulationCount}</strong> Simulations
            </span>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-2">
        <Link to={`/subjects/${subject.id}`} className="block">
          <Button
            variant="secondary"
            fullWidth
            size="sm"
            rightIcon={<ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />}
            className="group-hover:border-brand-primary/40 group-hover:bg-highlight group-hover:text-brand-primary"
          >
            Explore Subject
          </Button>
        </Link>
      </div>
    </Card>
  );
};
