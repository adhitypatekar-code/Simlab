import React, { useState } from 'react';
import { Sliders, Shuffle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui';

export interface CustomInputBarProps {
  currentInput: number[];
  onApplyInput: (newInput: number[]) => boolean;
  errorMessage?: string | null;
  className?: string;
}

export const CustomInputBar: React.FC<CustomInputBarProps> = ({
  currentInput,
  onApplyInput,
  errorMessage,
  className = '',
}) => {
  const [inputValue, setInputValue] = useState(currentInput.join(', '));
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    // Parse comma or space separated numbers
    const parts = inputValue
      .split(/[\s,]+/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts.length === 0) {
      setLocalError('Please enter at least one number.');
      return;
    }

    const numbers = parts.map((p) => Number(p));
    if (numbers.some((n) => isNaN(n))) {
      setLocalError('All values must be valid numbers (e.g. 5, 3, 8, 1).');
      return;
    }

    if (numbers.length > 15) {
      setLocalError('Maximum 15 numbers allowed to preserve visual layout.');
      return;
    }

    setLocalError(null);
    onApplyInput(numbers);
  };

  const handleRandomize = () => {
    const size = Math.floor(Math.random() * 5) + 5; // 5 to 9 elements
    const randomArray = Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
    setInputValue(randomArray.join(', '));
    setLocalError(null);
    onApplyInput(randomArray);
  };

  const handlePreset = (preset: 'reverse' | 'sorted' | 'duplicates') => {
    let arr: number[] = [];
    if (preset === 'reverse') {
      arr = [9, 8, 7, 5, 3, 2, 1];
    } else if (preset === 'sorted') {
      arr = [1, 2, 4, 7, 9, 12];
    } else if (preset === 'duplicates') {
      arr = [5, 2, 8, 5, 2, 9, 1];
    }
    setInputValue(arr.join(', '));
    setLocalError(null);
    onApplyInput(arr);
  };

  return (
    <div className={`bg-white rounded-2xl border border-border-default p-4 shadow-xs space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
          <Sliders className="w-4 h-4 text-brand-primary" />
          Simulation Input Dataset
        </span>
        <div className="flex items-center gap-1 text-xs">
          <button
            type="button"
            onClick={() => handlePreset('reverse')}
            className="text-[11px] font-semibold text-text-secondary hover:text-brand-primary px-2 py-0.5 rounded hover:bg-bg-secondary"
          >
            Worst Case
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => handlePreset('sorted')}
            className="text-[11px] font-semibold text-text-secondary hover:text-brand-primary px-2 py-0.5 rounded hover:bg-bg-secondary"
          >
            Best Case
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => handlePreset('duplicates')}
            className="text-[11px] font-semibold text-text-secondary hover:text-brand-primary px-2 py-0.5 rounded hover:bg-bg-secondary"
          >
            Duplicates
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setLocalError(null);
          }}
          placeholder="Enter numbers separated by comma (e.g. 5, 3, 8, 1, 2)..."
          className="flex-1 px-3.5 py-2 text-xs font-mono bg-bg-secondary text-text-primary rounded-xl border border-border-default focus:border-brand-primary focus:bg-white outline-none transition-all"
        />

        <div className="flex items-center gap-2">
          <Button type="submit" variant="primary" size="sm">
            Load Input
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleRandomize}
            leftIcon={<Shuffle className="w-3.5 h-3.5" />}
          >
            Randomize
          </Button>
        </div>
      </form>

      {(localError || errorMessage) && (
        <div className="flex items-center gap-1.5 text-xs text-status-warning bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{localError || errorMessage}</span>
        </div>
      )}
    </div>
  );
};
