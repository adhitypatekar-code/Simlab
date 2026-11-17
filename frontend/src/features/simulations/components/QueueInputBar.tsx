import React, { useState } from 'react';
import { RefreshCw, Plus, Minus, ArrowDown, ArrowUp, HelpCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui';
import { QueueInput, QueueOperation } from '../engine/executors/QueueExecutor';

export interface QueueInputBarProps {
  currentInput: QueueInput;
  onApplyInput: (newInput: QueueInput) => boolean;
  errorMessage?: string | null;
  className?: string;
}

export const QueueInputBar: React.FC<QueueInputBarProps> = ({
  currentInput,
  onApplyInput,
  className = '',
}) => {
  const [enqueueValue, setEnqueueValue] = useState<string>('50');
  const capacity = currentInput.capacity || 6;

  const handleAddOp = (op: QueueOperation) => {
    const updated = [...(currentInput.operations || []), op];
    onApplyInput({ capacity, operations: updated });
  };

  const handleEnqueue = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const val = Number(enqueueValue);
    if (isNaN(val)) return;
    handleAddOp({ op: 'enqueue', value: val });
    setEnqueueValue(String(Math.floor(Math.random() * 90) + 10));
  };

  const handlePreset = (type: 'standard' | 'wrap' | 'full' | 'reset') => {
    if (type === 'reset') {
      onApplyInput({ capacity: 6, operations: [] });
      return;
    }
    if (type === 'standard') {
      onApplyInput({
        capacity: 6,
        operations: [
          { op: 'enqueue', value: 10 },
          { op: 'enqueue', value: 20 },
          { op: 'enqueue', value: 30 },
          { op: 'front' },
          { op: 'rear' },
          { op: 'dequeue' },
          { op: 'enqueue', value: 40 },
          { op: 'dequeue' },
          { op: 'isEmpty' },
        ],
      });
      return;
    }
    if (type === 'wrap') {
      onApplyInput({
        capacity: 6,
        operations: [
          { op: 'enqueue', value: 11 },
          { op: 'enqueue', value: 22 },
          { op: 'enqueue', value: 33 },
          { op: 'enqueue', value: 44 },
          { op: 'dequeue' },
          { op: 'dequeue' },
          { op: 'enqueue', value: 55 },
          { op: 'enqueue', value: 66 },
          { op: 'enqueue', value: 77 }, // wraps around modulo capacity!
        ],
      });
      return;
    }
    if (type === 'full') {
      onApplyInput({
        capacity: 6,
        operations: [
          { op: 'enqueue', value: 1 },
          { op: 'enqueue', value: 2 },
          { op: 'enqueue', value: 3 },
          { op: 'enqueue', value: 4 },
          { op: 'enqueue', value: 5 },
          { op: 'enqueue', value: 6 },
          { op: 'enqueue', value: 7 }, // Full reject!
        ],
      });
    }
  };

  return (
    <div className={`bg-white rounded-2xl border border-border-default p-4 shadow-xs space-y-3 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="text-xs font-bold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
          <RefreshCw className="w-4 h-4 text-brand-secondary" />
          Interactive Queue Operations
        </span>
        <div className="flex items-center gap-1 text-xs">
          <button
            type="button"
            onClick={() => handlePreset('standard')}
            className="text-[11px] font-semibold text-text-secondary hover:text-brand-secondary px-2 py-0.5 rounded hover:bg-bg-secondary"
          >
            FIFO Demo
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => handlePreset('wrap')}
            className="text-[11px] font-semibold text-text-secondary hover:text-brand-secondary px-2 py-0.5 rounded hover:bg-bg-secondary"
          >
            Circular Wrap
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => handlePreset('full')}
            className="text-[11px] font-semibold text-text-secondary hover:text-brand-secondary px-2 py-0.5 rounded hover:bg-bg-secondary"
          >
            Queue Full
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
        {/* Enqueue Form */}
        <form onSubmit={handleEnqueue} className="flex items-center gap-1.5">
          <input
            type="number"
            value={enqueueValue}
            onChange={(e) => setEnqueueValue(e.target.value)}
            placeholder="Val"
            className="w-16 px-2 py-1.5 text-xs font-mono font-bold text-brand-secondary bg-bg-secondary rounded-xl border border-border-default focus:border-brand-secondary focus:bg-white outline-none text-center"
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Enqueue
          </Button>
        </form>

        <div className="h-6 w-px bg-border-default hidden sm:block mx-1" />

        {/* Dequeue Button */}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => handleAddOp({ op: 'dequeue' })}
          leftIcon={<Minus className="w-3.5 h-3.5 text-accent" />}
        >
          Dequeue
        </Button>

        {/* Front Button */}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => handleAddOp({ op: 'front' })}
          leftIcon={<ArrowDown className="w-3.5 h-3.5 text-brand-primary" />}
        >
          Peek FRONT
        </Button>

        {/* Rear Button */}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => handleAddOp({ op: 'rear' })}
          leftIcon={<ArrowUp className="w-3.5 h-3.5 text-brand-secondary" />}
        >
          Peek REAR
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

