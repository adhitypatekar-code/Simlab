import React from 'react';
import { Search, X } from 'lucide-react';
import { classNames } from '@/utils';

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = 'Search simulations, subjects, or concepts...',
  className = '',
  autoFocus = false,
}) => {
  return (
    <div className={classNames('relative flex items-center w-full', className)}>
      <Search className="absolute left-3.5 w-4 h-4 text-text-secondary pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="w-full pl-10 pr-9 py-2 text-sm bg-bg-secondary hover:bg-slate-100 focus:bg-white text-text-primary placeholder:text-text-secondary rounded-xl border border-border-default focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/10 transition-all outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute right-3 p-0.5 text-text-secondary hover:text-text-primary rounded-md transition-colors"
          aria-label="Clear search"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
