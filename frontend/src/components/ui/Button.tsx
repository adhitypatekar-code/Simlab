import React from 'react';
import { classNames } from '@/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none';

  const sizeStyles = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2 gap-2',
    lg: 'text-base px-5 py-2.5 gap-2.5',
  };

  const variantStyles = {
    primary:
      'bg-brand-primary text-white hover:bg-[#2850cf] active:bg-[#1e40b3] shadow-sm shadow-brand-primary/20 focus-visible:ring-brand-primary',
    secondary:
      'bg-bg-primary text-text-primary border border-border-default hover:bg-bg-secondary hover:border-slate-300 active:bg-slate-100 shadow-sm focus-visible:ring-brand-primary',
    outline:
      'bg-transparent text-brand-primary border border-brand-primary/30 hover:bg-highlight active:bg-highlight/80 focus-visible:ring-brand-primary',
    ghost:
      'bg-transparent text-text-secondary hover:text-text-primary hover:bg-bg-secondary active:bg-slate-100 focus-visible:ring-brand-primary',
    accent:
      'bg-accent text-white hover:bg-[#fa7557] active:bg-[#e86040] shadow-sm shadow-accent/20 focus-visible:ring-accent',
  };

  return (
    <button
      className={classNames(
        baseStyles,
        sizeStyles[size],
        variantStyles[variant],
        fullWidth ? 'w-full' : '',
        className,
      )}
      disabled={disabled}
      {...props}
    >
      {leftIcon && <span className="shrink-0">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
};
