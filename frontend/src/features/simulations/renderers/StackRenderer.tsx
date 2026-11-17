import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { StackState } from '../engine/types/states';
import { ArrowLeft, AlertTriangle, Layers } from 'lucide-react';

export interface StackRendererProps {
  state: StackState;
  className?: string;
}

export const StackRenderer: React.FC<StackRendererProps> = ({ state, className = '' }) => {
  const {
    items = [],
    maxCapacity = 6,
    topIndex = -1,
    lastAction = 'idle',
    lastValue,
    peekedValue,
    overflowAlert,
    underflowAlert,
  } = state;

  return (
    <div
      className={`min-h-[360px] bg-white rounded-2xl border border-border-default p-5 sm:p-6 flex flex-col justify-between shadow-xs ${className}`}
    >
      {/* Top Header / Status bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-text-secondary pb-3 border-b border-border-default gap-2">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-brand-primary" />
          <span className="font-semibold text-text-primary">LIFO Stack Container</span>
          <span className="font-mono text-[11px] bg-bg-secondary px-2 py-0.5 rounded border border-border-default text-text-primary">
            Size: {items.length} / {maxCapacity}
          </span>
          <span className="font-mono text-[11px] bg-bg-secondary px-2 py-0.5 rounded border border-border-default text-text-secondary">
            TOP Index: {topIndex}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {overflowAlert && (
            <span className="flex items-center gap-1 font-bold text-accent bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200 text-[11px] animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" /> Stack Overflow!
            </span>
          )}
          {underflowAlert && (
            <span className="flex items-center gap-1 font-bold text-status-warning bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 text-[11px] animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" /> Stack Underflow!
            </span>
          )}
          {!overflowAlert && !underflowAlert && (
            <span className="font-mono text-[11px] text-brand-primary font-bold bg-highlight px-2.5 py-0.5 rounded-full border border-brand-primary/20">
              {lastAction === 'push'
                ? `Pushed ${lastValue}`
                : lastAction === 'pop'
                ? `Popped ${lastValue}`
                : lastAction === 'peek'
                ? `Peeked: ${peekedValue}`
                : lastAction === 'isEmpty'
                ? items.length === 0
                  ? 'isEmpty = true'
                  : 'isEmpty = false'
                : 'Stack Ready'}
            </span>
          )}
        </div>
      </div>

      {/* Main Vertical Stack Visualizer */}
      <div className="flex items-center justify-center py-4 my-auto">
        <div className="relative w-72 sm:w-80">
          {/* Top of Stack Entry Indicator */}
          <div className="text-center text-[10px] font-mono text-text-secondary uppercase tracking-wider mb-2 flex items-center justify-center gap-1">
            <span>&darr; Push (In) &bull; Pop (Out) &uarr;</span>
          </div>

          {/* Stack Cylinder / Walls */}
          <div className="border-x-4 border-b-4 border-slate-700 rounded-b-2xl p-2 bg-slate-50/50 flex flex-col-reverse gap-1.5 min-h-[220px]">
            {/* Generate fixed capacity slots from bottom (idx 0) to top (maxCapacity - 1) */}
            {Array.from({ length: maxCapacity }).map((_, slotIdx) => {
              const hasItem = slotIdx < items.length;
              const val = hasItem ? items[slotIdx] : null;
              const isTop = slotIdx === topIndex;

              return (
                <div key={slotIdx} className="relative flex items-center">
                  {/* Slot Container */}
                  <div
                    className={`h-10 w-full rounded-xl flex items-center justify-between px-4 font-mono select-none transition-all duration-200 ${
                      hasItem
                        ? isTop
                          ? 'bg-brand-primary text-white border border-brand-primary shadow-md shadow-brand-primary/20 scale-[1.01]'
                          : 'bg-white text-text-primary border border-border-default shadow-xs'
                        : 'border border-dashed border-slate-200 bg-white/40 text-slate-300'
                    }`}
                  >
                    <span className="text-xs text-text-secondary font-mono">
                      slot[{slotIdx}]
                    </span>
                    <AnimatePresence>
                      {hasItem && (
                        <motion.span
                          layout
                          initial={{ opacity: 0, scale: 0.8, y: -10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.8, y: -20 }}
                          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                          className="font-extrabold text-sm sm:text-base"
                        >
                          {val}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    <span className="text-[11px] opacity-60">
                      {hasItem ? (isTop ? 'TOP' : '') : 'empty'}
                    </span>
                  </div>

                  {/* TOP Pointer Arrow */}
                  {isTop && (
                    <motion.div
                      layout
                      initial={{ x: -10, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      className="absolute -right-24 sm:-right-28 flex items-center gap-1 font-mono text-xs font-bold text-accent"
                    >
                      <ArrowLeft className="w-4 h-4 text-accent animate-pulse" />
                      <span className="bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded shadow-xs text-[11px]">
                        TOP
                      </span>
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Sturdy Bottom Base */}
          <div className="h-2 bg-slate-800 rounded-b-xl -mt-1 shadow-sm" />
        </div>
      </div>

      {/* Capacity Progress Bar & Status */}
      <div className="bg-bg-secondary rounded-xl p-3 border border-border-default flex flex-col sm:flex-row items-center justify-between text-xs gap-3">
        <div className="w-full sm:w-1/2 space-y-1">
          <div className="flex justify-between text-[11px] text-text-secondary">
            <span>Capacity Utilization</span>
            <span className="font-mono font-bold text-text-primary">
              {Math.round((items.length / maxCapacity) * 100)}%
            </span>
          </div>
          <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                items.length >= maxCapacity
                  ? 'bg-accent'
                  : items.length > maxCapacity / 2
                  ? 'bg-status-warning'
                  : 'bg-brand-primary'
              }`}
              style={{ width: `${(items.length / maxCapacity) * 100}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-text-secondary font-mono">
          <span>Remaining Slots: <strong className="text-text-primary">{maxCapacity - items.length}</strong></span>
          <span>&bull;</span>
          <span>State: <strong className="text-text-primary">{items.length === 0 ? 'Empty' : items.length === maxCapacity ? 'Full' : 'Normal'}</strong></span>
        </div>
      </div>

      {/* Legend Footer */}
      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-text-secondary pt-3 border-t border-border-default mt-2">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-primary" /> TOP Element
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-white border border-slate-300" /> Stacked Elements
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-200 border border-dashed border-slate-300" /> Empty Slot
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-accent" /> Overflow / Pop Action
        </span>
      </div>
    </div>
  );
};

