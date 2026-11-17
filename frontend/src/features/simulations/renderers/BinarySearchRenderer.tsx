import React from 'react';
import { motion } from 'framer-motion';
import { BinarySearchState } from '../engine/types/states';
import { ArrowDown, CheckCircle, XCircle } from 'lucide-react';

export interface BinarySearchRendererProps {
  state: BinarySearchState;
  className?: string;
}

export const BinarySearchRenderer: React.FC<BinarySearchRendererProps> = ({
  state,
  className = '',
}) => {
  const { array, target, low, mid, high, activeRange, foundIndex, status, eliminatedIndices } =
    state;

  if (!array || array.length === 0) {
    return (
      <div
        className={`h-72 bg-white rounded-2xl border border-border-default p-6 flex flex-col items-center justify-center text-center shadow-xs ${className}`}
      >
        <p className="text-sm font-semibold text-text-secondary">Search array is empty.</p>
        <p className="text-xs text-text-secondary mt-1">Specify a sorted array to search.</p>
      </div>
    );
  }

  return (
    <div
      className={`min-h-[340px] bg-white rounded-2xl border border-border-default p-5 sm:p-6 flex flex-col justify-between shadow-xs ${className}`}
    >
      {/* Top Header / Status bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-text-secondary pb-3 border-b border-border-default gap-2">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-text-primary">Binary Search Space</span>
          <span className="font-mono text-[11px] bg-bg-secondary px-2 py-0.5 rounded border border-border-default text-text-primary">
            Target = <strong className="text-brand-primary">{target}</strong>
          </span>
          <span className="font-mono text-[11px] bg-bg-secondary px-2 py-0.5 rounded border border-border-default text-text-secondary">
            n = {array.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {status === 'found' ? (
            <span className="flex items-center gap-1 font-bold text-status-success bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 text-[11px]">
              <CheckCircle className="w-3.5 h-3.5" /> Found at Index {foundIndex}
            </span>
          ) : status === 'not_found' ? (
            <span className="flex items-center gap-1 font-bold text-accent bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200 text-[11px]">
              <XCircle className="w-3.5 h-3.5" /> Target Not In Array
            </span>
          ) : (
            <span className="font-mono text-[11px] text-brand-primary font-bold bg-highlight px-2.5 py-0.5 rounded-full border border-brand-primary/20">
              Active Range: [{activeRange[0]} .. {activeRange[1]}]
            </span>
          )}
        </div>
      </div>

      {/* Main Pointer & Array Canvas */}
      <div className="my-6 space-y-4">
        {/* Pointers Row */}
        <div className="flex items-end justify-center gap-2 sm:gap-3 px-2 sm:px-4">
          {array.map((_, idx) => {
            const isLow = idx === low && low <= high;
            const isMid = idx === mid && mid >= 0 && low <= high;
            const isHigh = idx === high && low <= high;

            return (
              <div
                key={`ptr-${idx}`}
                className="flex-1 max-w-[60px] flex flex-col items-center justify-end h-14"
              >
                {isMid && (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center text-accent font-extrabold text-[10px] leading-tight"
                  >
                    <span className="bg-rose-100 text-accent px-1.5 py-0.5 rounded shadow-xs uppercase tracking-wider">
                      MID
                    </span>
                    <ArrowDown className="w-3.5 h-3.5 text-accent animate-bounce" />
                  </motion.div>
                )}
                {!isMid && isLow && (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center text-brand-primary font-extrabold text-[10px] leading-tight"
                  >
                    <span className="bg-blue-100 text-brand-primary px-1.5 py-0.5 rounded shadow-xs uppercase tracking-wider">
                      LOW
                    </span>
                    <ArrowDown className="w-3.5 h-3.5 text-brand-primary" />
                  </motion.div>
                )}
                {!isMid && isHigh && (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center text-status-warning font-extrabold text-[10px] leading-tight"
                  >
                    <span className="bg-amber-100 text-status-warning px-1.5 py-0.5 rounded shadow-xs uppercase tracking-wider">
                      HIGH
                    </span>
                    <ArrowDown className="w-3.5 h-3.5 text-status-warning" />
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>

        {/* Array Elements Row */}
        <div className="flex items-center justify-center gap-2 sm:gap-3 px-2 sm:px-4">
          {array.map((value, idx) => {
            const isEliminated = eliminatedIndices.includes(idx);
            const isMatch = status === 'found' && idx === foundIndex;
            const isCurrentMid = idx === mid && low <= high;
            const inActiveWindow = idx >= low && idx <= high;

            return (
              <motion.div
                key={`item-${idx}`}
                layout
                className={`flex-1 max-w-[60px] h-14 sm:h-16 rounded-xl border flex flex-col items-center justify-center font-mono select-none transition-all duration-200 ${
                  isMatch
                    ? 'bg-status-success text-white border-status-success shadow-lg shadow-status-success/30 scale-105 ring-2 ring-emerald-300'
                    : isCurrentMid
                    ? 'bg-accent text-white border-accent shadow-md shadow-accent/30 scale-105'
                    : inActiveWindow
                    ? 'bg-white text-text-primary border-brand-primary ring-1 ring-brand-primary/20 shadow-xs'
                    : isEliminated
                    ? 'bg-slate-100 text-slate-400 border-dashed border-slate-200 opacity-40 line-through'
                    : 'bg-bg-secondary text-text-secondary border-border-default'
                }`}
              >
                <span className="text-sm sm:text-base font-bold">{value}</span>
                <span className="text-[10px] opacity-75">i={idx}</span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Comparison Detail Bar */}
      <div className="bg-bg-secondary rounded-xl p-3 border border-border-default flex flex-col sm:flex-row items-center justify-between text-xs gap-2">
        <div className="flex items-center gap-2 font-mono">
          <span className="text-text-secondary">Midpoint Evaluation:</span>
          {mid >= 0 && mid < array.length && low <= high ? (
            <span className="font-bold text-text-primary">
              A[{mid}] = {array[mid]}{' '}
              {array[mid] === target
                ? `== ${target} (Match!)`
                : array[mid] < target
                ? `< ${target} (Shift Low to mid + 1)`
                : `> ${target} (Shift High to mid - 1)`}
            </span>
          ) : (
            <span className="text-text-secondary">Pointer search window closed</span>
          )}
        </div>

        <div className="text-[11px] text-text-secondary font-mono">
          Remaining Search Range:{' '}
          <strong className="text-text-primary">
            {low <= high && low >= 0 && high < array.length ? high - low + 1 : 0}
          </strong>{' '}
          element(s)
        </div>
      </div>

      {/* Legend Footer */}
      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-text-secondary pt-3 border-t border-border-default mt-2">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-primary" /> LOW Pointer
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-accent" /> MID Pointer
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-status-warning" /> HIGH Pointer
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-status-success" /> Found Match
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-300 opacity-60" /> Eliminated
        </span>
      </div>
    </div>
  );
};

