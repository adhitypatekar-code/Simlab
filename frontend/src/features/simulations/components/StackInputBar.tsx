import React, { useState } from 'react';
import { Layers, Plus, Minus, Eye, HelpCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui';
import { StackInput, StackOperation } from '../engine/executors/StackExecutor';

export interface StackInputBarProps {
  currentInput: StackInput;
  onApplyInput: (newInput: StackInput) => boolean;
  errorMessage?: string | null;
  className?: string;
}

export const StackInputBar: React.FC<StackInputBarProps> = ({
  currentInput,
  onApplyInput,
  className = '',
}) => {
  const [pushValue, setPushValue] = useState<string>('42');
  const capacity = currentInput.capacity || 6;

  const handleAddOp = (op: StackOperation) => {
    const updated = [...(currentInput.operations || []), op];
    onApplyInput({ capacity, operations: updated });
  };

  const handlePush = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const val = Number(pushValue);
    if (isNaN(val)) return;
    handleAddOp({ op: 'push', value: val });
    setPushValue(String(Math.floor(Math.random() * 90) + 10));
  };

  const handlePreset = (type: 'standard' | 'overflow' | 'underflow' | 'reset') => {
    if (type === 'reset') {
      onApplyInput({ capacity: 6, operations: [] });
      return;
    }
    if (type === 'standard') {
      onApplyInput({
        capacity: 6,
        operations: [
          { op: 'push', value: 15 },
          { op: 'push', value: 42 },
          { op: 'push', value: 88 },
          { op: 'peek' },
          { op: 'pop' },
          { op: 'push', value: 99 },
          { op: 'isEmpty' },
        ],
      });
      return;
    }
    if (type === 'overflow') {
      onApplyInput({
        capacity: 6,
        operations: [
          { op: 'push', value: 10 },
          { op: 'push', value: 20 },
          { op: 'push', value: 30 },
          { op: 'push', value: 40 },
          { op: 'push', value: 50 },
          { op: 'push', value: 60 },
          { op: 'push', value: 70 }, // triggers overflow!
          { op: 'push', value: 80 },
        ],
      });
      return;
    }
    if (type === 'underflow') {
      onApplyInput({
        capacity: 6,
        operations: [
          { op: 'push', value: 100 },
          { op: 'pop' },
          { op: 'pop' }, // triggers underflow!
        ],
      });
    }
  };

  return (
    <div className={`bg-white rounded-2xl border border-border-default p-4 shadow-xs space-y-3 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="text-xs font-bold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-brand-primary" />
          Interactive Stack Operations
        </span>
        <div className="flex items-center gap-1 text-xs">
          <button
            type="button"
            onClick={() => handlePreset('standard')}
            className="text-[11px] font-semibold text-text-secondary hover:text-brand-primary px-2 py-0.5 rounded hover:bg-bg-secondary"
          >
            LIFO Demo
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => handlePreset('overflow')}
            className="text-[11px] font-semibold text-text-secondary hover:text-brand-primary px-2 py-0.5 rounded hover:bg-bg-secondary"
          >
            Overflow Test
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => handlePreset('underflow')}
            className="text-[11px] font-semibold text-text-secondary hover:text-brand-primary px-2 py-0.5 rounded hover:bg-bg-secondary"
          >
            Underflow Test
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => handlePreset('reset')}
            className="text-[11px] font-semibold text-accent hover:underline px-2 py-0.5 rounded flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* Push Form */}
        <form onSubmit={handlePush} className="flex items-center gap-1.5">
          <input
            type="number"
            value={pushValue}
            onChange={(e) => setPushValue(e.target.value)}
            placeholder="Val"
            className="w-16 px-2 py-1.5 text-xs font-mono font-bold text-brand-primary bg-bg-secondary rounded-xl border border-border-default focus:border-brand-primary focus:bg-white outline-none text-center"
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Push
          </Button>
        </form>

        <div className="h-6 w-px bg-border-default hidden sm:block mx-1" />

        {/* Pop Button */}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => handleAddOp({ op: 'pop' })}
          leftIcon={<Minus className="w-3.5 h-3.5 text-accent" />}
        >
          Pop
        </Button>

        {/* Peek Button */}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => handleAddOp({ op: 'peek' })}
          leftIcon={<Eye className="w-3.5 h-3.5 text-text-secondary" />}
        >
          Peek TOP
        </Button>

        {/* IsEmpty Button */}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => handleAddOp({ op: 'isEmpty' })}
          leftIcon={<HelpCircle className="w-3.5 h-3.5 text-text-secondary" />}
        >
          IsEmpty?
        </Button>

        <span className="text-[11px] text-text-secondary font-mono ml-auto">
          Operations Queued: <strong className="text-text-primary">{currentInput.operations.length}</strong>
        </span>
      </div>
    </div>
  );
};

