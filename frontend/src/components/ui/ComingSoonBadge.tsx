import React from 'react';
import { Sparkles } from 'lucide-react';
import { classNames } from '@/utils';

export interface ComingSoonBadgeProps {
  label?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export const ComingSoonBadge: React.FC<ComingSoonBadgeProps> = ({
  label = 'Coming Soon (M3)',
  size = 'md',
  className = '',
}) => {
  return (
    <span
      className={classNames(
        'inline-flex items-center gap-1.5 font-semibold rounded-full bg-amber-50 text-amber-700 border border-amber-200/60 select-none',
        size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-0.5',
        className,
      )}
    >
      <Sparkles className="w-3 h-3 text-amber-500" />
      <span>{label}</span>
    </span>
  );
};
