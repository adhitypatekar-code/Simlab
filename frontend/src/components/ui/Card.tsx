import React from 'react';
import { classNames } from '@/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
  padded?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  hoverEffect = false,
  padded = true,
  className = '',
  ...props
}) => {
  return (
    <div
      className={classNames(
        'bg-bg-primary rounded-2xl border border-border-default shadow-sm transition-all duration-200',
        padded ? 'p-5 sm:p-6' : '',
        hoverEffect ? 'hover:shadow-md hover:border-slate-300 hover:-translate-y-0.5' : '',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
};
