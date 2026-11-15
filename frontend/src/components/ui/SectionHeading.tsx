import React from 'react';

export interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  badge?: string;
  action?: React.ReactNode;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  title,
  subtitle,
  badge,
  action,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
      <div>
        {badge && (
          <span className="inline-block text-xs font-semibold tracking-wider uppercase text-brand-primary mb-1.5">
            {badge}
          </span>
        )}
        <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm text-text-secondary mt-1 max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};
