import React from 'react';
import { classNames } from '@/utils';
import { SubjectId } from '@/types';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'brand' | 'success' | 'warning' | 'neutral' | 'accent' | SubjectId;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'brand',
  size = 'md',
  className = '',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center font-semibold rounded-full select-none';

  const sizeStyles = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
  };

  const variantStyles: Record<string, string> = {
    brand: 'bg-highlight text-brand-primary border border-brand-primary/10',
    success: 'bg-[#DCFCE7] text-status-success border border-status-success/20',
    warning: 'bg-[#FEF3C7] text-[#B45309] border border-warning/20',
    neutral: 'bg-slate-100 text-text-secondary border border-border-default',
    accent: 'bg-[#FFF1EE] text-[#E05338] border border-accent/20',
    // Subject specific tags
    dsa: 'bg-[#EAF1FF] text-[#3563E9] border border-[#3563E9]/20',
    os: 'bg-[#CCFBF1] text-[#0F766E] border border-[#14B8A6]/20',
    oop: 'bg-[#EDE9FE] text-[#6D28D9] border border-[#8B5CF6]/20',
    cn: 'bg-[#FFF1EE] text-[#E05338] border border-[#FF8A70]/20',
  };

  return (
    <span
      className={classNames(baseStyles, sizeStyles[size], variantStyles[variant] || variantStyles.brand, className)}
      {...props}
    >
      {children}
    </span>
  );
};
