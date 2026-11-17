import React, { useState } from 'react';
import { Cpu, Plus, Trash2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui';
import { FCFSSchedulingInput, ProcessInput } from '../engine/executors/FCFSSchedulingExecutor';

export interface FCFSInputBarProps {
  currentInput: FCFSSchedulingInput;
  onApplyInput: (newInput: FCFSSchedulingInput) => boolean;
  errorMessage?: string | null;
  className?: string;
}

export const FCFSInputBar: React.FC<FCFSInputBarProps> = ({
  currentInput,
  onApplyInput,
  className = '',
}) => {
  const [pid, setPid] = useState<string>('P5');
  const [at, setAt] = useState<string>('4');
  const [bt, setBt] = useState<string>('3');

  const processes = currentInput.processes || [];

  const handleAddProcess = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!pid.trim()) return;
    const arrivalTime = Number(at);
    const burstTime = Number(bt);
    if (isNaN(arrivalTime) || arrivalTime < 0 || isNaN(burstTime) || burstTime <= 0) return;

    if (processes.length >= 8) {
      return;
    }

    const updated: ProcessInput[] = [
      ...processes,
      { id: pid.trim().toUpperCase(), arrivalTime, burstTime },
    ];
    onApplyInput({ processes: updated });

    // increment PID suggestion
    const nextNum = processes.length + 2;
    setPid(`P${nextNum}`);
  };

  const handleRemoveProcess = (id: string) => {
    if (processes.length <= 1) return; // Keep at least one
    const updated = processes.filter((p) => p.id !== id);
    onApplyInput({ processes: updated });
  };

  const handlePreset = (type: 'standard' | 'convoy' | 'idle') => {
    if (type === 'standard') {
      onApplyInput({
        processes: [
          { id: 'P1', arrivalTime: 0, burstTime: 4 },
          { id: 'P2', arrivalTime: 1, burstTime: 3 },
          { id: 'P3', arrivalTime: 2, burstTime: 1 },
          { id: 'P4', arrivalTime: 3, burstTime: 2 },
        ],
      });
      setPid('P5');
    } else if (type === 'convoy') {
      onApplyInput({
        processes: [
          { id: 'P1', arrivalTime: 0, burstTime: 16 },
          { id: 'P2', arrivalTime: 1, burstTime: 2 },
          { id: 'P3', arrivalTime: 2, burstTime: 1 },
          { id: 'P4', arrivalTime: 3, burstTime: 3 },
        ],
      });
      setPid('P5');
    } else if (type === 'idle') {
      onApplyInput({
        processes: [
          { id: 'P1', arrivalTime: 0, burstTime: 2 },
          { id: 'P2', arrivalTime: 6, burstTime: 4 },
          { id: 'P3', arrivalTime: 8, burstTime: 3 },
        ],
      });
      setPid('P4');
    }
  };

  return (
    <div className={`bg-white rounded-2xl border border-border-default p-4 shadow-xs space-y-3 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="text-xs font-bold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
          <Cpu className="w-4 h-4 text-brand-secondary" />
          Process Dispatch Pool Configuration
        </span>
        <div className="flex items-center gap-1 text-xs">
          <button
            type="button"
            onClick={() => handlePreset('standard')}
            className="text-[11px] font-semibold text-text-secondary hover:text-brand-secondary px-2 py-0.5 rounded hover:bg-bg-secondary"
          >
            Standard Batch
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => handlePreset('convoy')}
            className="text-[11px] font-semibold text-text-secondary hover:text-brand-secondary px-2 py-0.5 rounded hover:bg-bg-secondary"
          >
            Convoy Effect
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => handlePreset('idle')}
            className="text-[11px] font-semibold text-text-secondary hover:text-brand-secondary px-2 py-0.5 rounded hover:bg-bg-secondary"
          >
            Idle CPU Gap
          </button>
          <span>&bull;</span>
          <button
            type="button"
            onClick={() => handlePreset('standard')}
            className="text-[11px] font-semibold text-accent hover:underline px-2 py-0.5 rounded flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        </div>
      </div>

      {/* Add Process Form & Process Badges */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Form */}
        <form onSubmit={handleAddProcess} className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1">
            <span className="text-[11px] text-text-secondary font-mono">PID:</span>
            <input
              type="text"
              value={pid}
              onChange={(e) => setPid(e.target.value)}
              className="w-14 px-2 py-1 text-xs font-mono font-bold bg-bg-secondary rounded border border-border-default text-center"
            />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[11px] text-text-secondary font-mono">AT:</span>
            <input
              type="number"
              value={at}
              onChange={(e) => setAt(e.target.value)}
              className="w-14 px-2 py-1 text-xs font-mono font-bold bg-bg-secondary rounded border border-border-default text-center"
            />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[11px] text-text-secondary font-mono">BT:</span>
            <input
              type="number"
              value={bt}
              onChange={(e) => setBt(e.target.value)}
              className="w-14 px-2 py-1 text-xs font-mono font-bold bg-bg-secondary rounded border border-border-default text-center"
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={processes.length >= 8}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Add Process
          </Button>
        </form>

        {/* Existing Processes Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {processes.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-bg-secondary border border-border-default text-[11px] font-mono"
            >
              <strong className="text-brand-secondary">{p.id}</strong>
              <span className="text-text-secondary">
                (AT:{p.arrivalTime}, BT:{p.burstTime})
              </span>
              {processes.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveProcess(p.id)}
                  className="text-text-secondary hover:text-accent ml-0.5"
                  title={`Remove ${p.id}`}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

