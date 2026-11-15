import React from 'react';
import { motion } from 'framer-motion';
import { ArrayState } from '../engine/types/states';

export interface ArrayRendererProps {
  state: ArrayState;
  className?: string;
}

export const ArrayRenderer: React.FC<ArrayRendererProps> = ({ state, className = '' }) => {
  const { array, comparingIndices, swappingIndices, sortedIndices } = state;

  if (!array || array.length === 0) {
    return (
      <div className={`h-64 sm:h-80 bg-white rounded-2xl border border-border-default p-6 flex flex-col items-center justify-center text-center shadow-xs ${className}`}>
        <p className="text-sm font-semibold text-text-secondary">Array is empty.</p>
        <p className="text-xs text-text-secondary mt-1">Provide one or more numbers using Custom Input to begin.</p>
      </div>
    );
  }

  // Calculate dynamic bar scaling
  const maxVal = Math.max(...array, 1);
  const minVal = Math.min(...array, 0);
  const range = Math.max(maxVal - minVal, 1);

  const getElementStatus = (index: number): 'comparing' | 'swapping' | 'sorted' | 'idle' => {
    if (swappingIndices && swappingIndices.includes(index)) {
      return 'swapping';
    }
    if (comparingIndices && comparingIndices.includes(index)) {
      return 'comparing';
    }
    if (sortedIndices && sortedIndices.includes(index)) {
      return 'sorted';
    }
    return 'idle';
  };

  return (
    <div className={`h-72 sm:h-84 bg-white rounded-2xl border border-border-default p-5 sm:p-6 flex flex-col justify-between shadow-xs ${className}`}>
      {/* Top Header / Status bar */}
      <div className="flex items-center justify-between text-xs text-text-secondary pb-3 border-b border-border-default">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-text-primary">Array State Visualization</span>
          <span className="font-mono text-[11px] bg-bg-secondary px-2 py-0.5 rounded border border-border-default text-text-primary">
            n = {array.length}
          </span>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[11px]">
          {swappingIndices ? (
            <span className="text-accent font-bold animate-pulse">
              Swapping [{swappingIndices[0]}, {swappingIndices[1]}]
            </span>
          ) : comparingIndices ? (
            <span className="text-brand-primary font-bold">
              Comparing [{comparingIndices[0]}, {comparingIndices[1]}]
            </span>
          ) : sortedIndices.length === array.length ? (
            <span className="text-status-success font-bold">All Elements Sorted</span>
          ) : (
            <span className="text-text-secondary">Ready / Stepping</span>
          )}
        </div>
      </div>

      {/* Main Bar Canvas */}
      <div className="flex items-end justify-center gap-2 sm:gap-4 h-48 px-2 sm:px-6 my-auto">
        {array.map((value, idx) => {
          const status = getElementStatus(idx);
          // Normalized height between 25% and 95%
          const normalizedHeight = Math.max(25, Math.round(((value - minVal) / range) * 75 + 20));

          return (
            <div key={idx} className="flex-1 max-w-[56px] flex flex-col items-center gap-2 h-full justify-end">
              {/* Value Label */}
              <motion.span
                layout
                className={`text-xs font-mono font-bold select-none ${
                  status === 'swapping'
                    ? 'text-accent scale-110'
                    : status === 'comparing'
                    ? 'text-brand-primary'
                    : status === 'sorted'
                    ? 'text-status-success'
                    : 'text-text-primary'
                }`}
              >
                {value}
              </motion.span>

              {/* Bar Element */}
              <motion.div
                layout
                initial={false}
                animate={{
                  height: `${normalizedHeight}%`,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 25,
                }}
                className={`w-full rounded-t-xl border flex items-end justify-center pb-2 font-mono text-[11px] font-bold select-none transition-colors duration-200 ${
                  status === 'swapping'
                    ? 'bg-accent text-white border-accent shadow-md shadow-accent/30'
                    : status === 'comparing'
                    ? 'bg-brand-primary text-white border-brand-primary shadow-md shadow-brand-primary/30'
                    : status === 'sorted'
                    ? 'bg-[#DCFCE7] text-status-success border-status-success/40'
                    : 'bg-bg-secondary text-text-secondary border-border-default hover:border-slate-300'
                }`}
              >
                <span className="hidden sm:inline opacity-80">[{idx}]</span>
              </motion.div>

              {/* Index Label */}
              <span className="text-[10px] text-text-secondary font-mono select-none">
                i={idx}
              </span>
            </div>
          );
        })}
      </div>

      {/* Legend Footer */}
      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-text-secondary pt-3 border-t border-border-default">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-primary" /> Comparing
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-accent" /> Swapping
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-status-success" /> Sorted In-Place
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-200 border border-border-default" /> Unsorted
        </span>
      </div>
    </div>
  );
};

