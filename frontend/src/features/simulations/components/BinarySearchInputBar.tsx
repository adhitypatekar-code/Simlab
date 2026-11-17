import React, { useState } from 'react';
import { Sliders, Shuffle, AlertCircle, Search } from 'lucide-react';
import { Button } from '@/components/ui';
import { BinarySearchInput } from '../engine/executors/BinarySearchExecutor';

export interface BinarySearchInputBarProps {
  currentInput: BinarySearchInput;
  onApplyInput: (newInput: BinarySearchInput) => boolean;
  errorMessage?: string | null;
  className?: string;
}

export const BinarySearchInputBar: React.FC<BinarySearchInputBarProps> = ({
  currentInput,
  onApplyInput,
  errorMessage,
  className = '',
}) => {
  const [arrayStr, setArrayStr] = useState(currentInput.array.join(', '));
  const [targetStr, setTargetStr] = useState(String(currentInput.target));
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const parts = arrayStr
      .split(/[\s,]+/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts.length === 0) {
      setLocalError('Please enter at least one number in the array.');
      return;
    }

    const numbers = parts.map((p) => Number(p));
    if (numbers.some((n) => isNaN(n))) {
      setLocalError('All array elements must be valid numbers.');
      return;
    }

    const targetNum = Number(targetStr);
    if (isNaN(targetNum)) {
      setLocalError('Target must be a valid number.');
      return;
    }

    if (numbers.length > 15) {
      setLocalError('Maximum 15 numbers allowed to preserve visual layout.');
      return;
    }

    // Automatically sort for binary search
    const sorted = [...numbers].sort((a, b) => a - b);
    setArrayStr(sorted.join(', '));
    setLocalError(null);
    onApplyInput({ array: sorted, target: targetNum });
  };

  const handleRandomize = () => {
    const size = Math.floor(Math.random() * 5) + 6; // 6 to 10 elements
    const set = new Set<number>();
    while (set.size < size) {
      set.add(Math.floor(Math.random() * 95) + 5);
    }
    const arr = Array.from(set).sort((a, b) => a - b);
    // 70% chance target is present, 30% absent
    const pickPresent = Math.random() < 0.7;
    const tgt = pickPresent
      ? arr[Math.floor(Math.random() * arr.length)]
      : Math.floor(Math.random() * 90) + 10;

    setArrayStr(arr.join(', '));
    setTargetStr(String(tgt));
    setLocalError(null);
    onApplyInput({ array: arr, target: tgt });
  };

  const handlePreset = (preset: 'present' | 'absent' | 'boundary-low' | 'boundary-high') => {
    const base = [3, 7, 11, 19, 25, 34, 48, 62, 79, 90];
    let tgt = 25;
    if (preset === 'present') tgt = 34;
    else if (preset === 'absent') tgt = 50;
    else if (preset === 'boundary-low') tgt = 3;
    else if (preset === 'boundary-high') tgt = 90;

    setArrayStr(base.join(', '));
    setTargetStr(String(tgt));
    setLocalError(null);
    onApplyInput({ array: base, target: tgt });
  };

  return (
    <div className={`bg-white rounded-2xl border border-border-default p-4 shadow-xs space-y-3 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="text-xs font-bold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
          <Sliders className="w-4 h-4 text-brand-primary" />
          Binary Search Dataset & Target
        </span>
        <div className="flex items-center gap-1 text-xs">
          <button
            type="button"
            onClick={() => handlePreset('present')}
            className="text-[11px] font-semibold text-text-secondary hover:text-brand-primary px-2 py-0.5 rounded hover:bg-bg-secondary"
          >
            Target Present
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => handlePreset('absent')}
            className="text-[11px] font-semibold text-text-secondary hover:text-brand-primary px-2 py-0.5 rounded hover:bg-bg-secondary"
          >
            Target Absent
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => handlePreset('boundary-low')}
            className="text-[11px] font-semibold text-text-secondary hover:text-brand-primary px-2 py-0.5 rounded hover:bg-bg-secondary"
          >
            Low Bound
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => handlePreset('boundary-high')}
            className="text-[11px] font-semibold text-text-secondary hover:text-brand-primary px-2 py-0.5 rounded hover:bg-bg-secondary"
          >
            High Bound
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <div className="flex-1 flex items-center gap-2">
          <input
            type="text"
            value={arrayStr}
            onChange={(e) => {
              setArrayStr(e.target.value);
              setLocalError(null);
            }}
            placeholder="Sorted array (e.g. 2, 5, 8, 12, 16, 23, 38)..."
            className="flex-1 px-3.5 py-2 text-xs font-mono bg-bg-secondary text-text-primary rounded-xl border border-border-default focus:border-brand-primary focus:bg-white outline-none transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-bg-secondary px-3 py-1 rounded-xl border border-border-default">
            <Search className="w-3.5 h-3.5 text-text-secondary" />
            <span className="text-[11px] text-text-secondary font-mono">Target:</span>
            <input
              type="number"
              value={targetStr}
              onChange={(e) => {
                setTargetStr(e.target.value);
                setLocalError(null);
              }}
              className="w-16 px-1.5 py-1 text-xs font-mono font-bold text-brand-primary bg-white rounded border border-border-default outline-none text-center"
            />
          </div>

          <Button type="submit" variant="primary" size="sm">
            Search Target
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

