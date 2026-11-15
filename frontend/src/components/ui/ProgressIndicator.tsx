import React from 'react';
import { classNames } from '@/utils';

export interface ProgressIndicatorProps {
  value: number;
  max?: number;
  label?: string;
  showPercentage?: boolean;
  color?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  value,
  max = 100,
  label,
  showPercentage = true,
  color = '#3563E9',
  size = 'md',
  className = '',
}) => {
  const percentage = Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  return (
    <div className={classNames('w-full', className)}>
      {(label || showPercentage) && (
        <div className="flex items-center justify-between text-xs font-medium text-text-secondary mb-1.5">
          {label && <span>{label}</span>}
          {showPercentage && <span className="font-semibold text-text-primary">{percentage}%</span>}
        </div>
      )}
      <div
        className={classNames(
          'w-full bg-slate-100 rounded-full overflow-hidden',
          size === 'sm' ? 'h-1.5' : 'h-2.5',
        )}
      >
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percentage}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
};
