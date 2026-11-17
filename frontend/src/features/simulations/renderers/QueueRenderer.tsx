import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QueueState } from '../engine/types/states';
import { ArrowDown, ArrowUp, AlertCircle, RefreshCw } from 'lucide-react';

export interface QueueRendererProps {
  state: QueueState;
  className?: string;
}

export const QueueRenderer: React.FC<QueueRendererProps> = ({ state, className = '' }) => {
  const {
    items = [],
    front = 0,
    rear = 0,
    size = 0,
    capacity = 6,
    lastAction = 'idle',
    lastValue,
    dequeuedValue,
  } = state;

  return (
    <div
      className={`min-h-[360px] bg-white rounded-2xl border border-border-default p-5 sm:p-6 flex flex-col justify-between shadow-xs ${className}`}
    >
      {/* Top Header / Status bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-text-secondary pb-3 border-b border-border-default gap-2">
        <div className="flex items-center gap-2">
          <RefreshCw className="w-4 h-4 text-brand-secondary" />
          <span className="font-semibold text-text-primary">FIFO Circular Queue</span>
          <span className="font-mono text-[11px] bg-bg-secondary px-2 py-0.5 rounded border border-border-default text-text-primary">
            Size: {size} / {capacity}
          </span>
          <span className="font-mono text-[11px] bg-bg-secondary px-2 py-0.5 rounded border border-border-default text-text-secondary">
            FRONT: {front} &bull; REAR: {rear}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {lastAction === 'full' && (
            <span className="flex items-center gap-1 font-bold text-accent bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200 text-[11px] animate-pulse">
              <AlertCircle className="w-3.5 h-3.5" /> Queue Full!
            </span>
          )}
          {lastAction === 'empty' && (
            <span className="flex items-center gap-1 font-bold text-status-warning bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 text-[11px] animate-pulse">
              <AlertCircle className="w-3.5 h-3.5" /> Queue Empty!
            </span>
          )}
          {lastAction !== 'full' && lastAction !== 'empty' && (
            <span className="font-mono text-[11px] text-brand-secondary font-bold bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
              {lastAction === 'enqueue'
                ? `Enqueued ${lastValue}`
                : lastAction === 'dequeue'
                ? `Dequeued ${dequeuedValue}`
                : lastAction === 'front'
                ? `FRONT: ${lastValue ?? 'Empty'}`
                : lastAction === 'rear'
                ? `REAR: ${lastValue ?? 'Empty'}`
                : lastAction === 'isEmpty'
                ? size === 0
                  ? 'isEmpty = true'
                  : 'isEmpty = false'
                : 'Queue Ready'}
            </span>
          )}
        </div>
      </div>

      {/* Main Horizontal Queue Canvas */}
      <div className="my-6 space-y-3">
        {/* Top Pointers Row: FRONT */}
        <div className="flex items-end justify-center gap-2 sm:gap-4 px-2 sm:px-6">
          {items.map((_, idx) => {
            const isFront = idx === front && size > 0;
            return (
              <div
                key={`front-ptr-${idx}`}
                className="flex-1 max-w-[68px] flex flex-col items-center justify-end h-10"
              >
                {isFront && (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center text-brand-primary font-bold text-[10px]"
                  >
                    <span className="bg-blue-100 text-brand-primary px-1.5 py-0.5 rounded uppercase tracking-wider font-extrabold shadow-xs">
                      FRONT
                    </span>
                    <ArrowDown className="w-3.5 h-3.5 text-brand-primary animate-bounce" />
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>

        {/* Conveyor Track & Slot Cells */}
        <div className="relative">
          {/* Track Guides */}
          <div className="flex items-center justify-center gap-2 sm:gap-4 px-2 sm:px-6">
            {items.map((value, idx) => {
              const hasItem = value !== null;
              const isFront = idx === front && size > 0;
              const isRear = idx === rear;

              return (
                <div
                  key={`cell-${idx}`}
                  className="flex-1 max-w-[68px] flex flex-col items-center gap-1.5"
                >
                  <motion.div
                    layout
                    className={`w-full h-16 sm:h-20 rounded-2xl border flex flex-col items-center justify-between p-2 font-mono select-none transition-all duration-200 ${
                      hasItem
                        ? isFront
                          ? 'bg-brand-primary text-white border-brand-primary shadow-lg shadow-brand-primary/25 scale-105'
                          : 'bg-white text-text-primary border-border-default shadow-xs hover:border-slate-300'
                        : isRear
                        ? 'border-2 border-dashed border-brand-secondary bg-teal-50/40 text-brand-secondary'
                        : 'border border-dashed border-slate-200 bg-slate-50 text-slate-300'
                    }`}
                  >
                    <span className="text-[10px] opacity-75 font-mono">[{idx}]</span>
                    <AnimatePresence>
                      {hasItem ? (
                        <motion.span
                          layout
                          initial={{ opacity: 0, scale: 0.5 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.5 }}
                          className="font-extrabold text-base sm:text-lg"
                        >
                          {value}
                        </motion.span>
                      ) : (
                        <span className="text-[11px] italic font-normal">empty</span>
                      )}
                    </AnimatePresence>
                    <span className="text-[9px] uppercase tracking-wider font-semibold opacity-60">
                      {isFront ? 'FRONT' : isRear ? 'NEXT IN' : ''}
                    </span>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Pointers Row: REAR */}
        <div className="flex items-start justify-center gap-2 sm:gap-4 px-2 sm:px-6">
          {items.map((_, idx) => {
            const isRear = idx === rear;
            return (
              <div
                key={`rear-ptr-${idx}`}
                className="flex-1 max-w-[68px] flex flex-col items-center justify-start h-10"
              >
                {isRear && (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center text-brand-secondary font-bold text-[10px]"
                  >
                    <ArrowUp className="w-3.5 h-3.5 text-brand-secondary" />
                    <span className="bg-teal-100 text-brand-secondary px-1.5 py-0.5 rounded uppercase tracking-wider font-extrabold shadow-xs">
                      REAR
                    </span>
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Direction of Flow & Buffer Info */}
      <div className="bg-bg-secondary rounded-xl p-3 border border-border-default flex flex-col sm:flex-row items-center justify-between text-xs gap-2">
        <div className="flex items-center gap-2 font-mono text-[11px]">
          <span className="text-text-secondary">Conveyor Dynamics:</span>
          <span className="text-brand-primary font-bold">Dequeue ← [FRONT]</span>
          <span className="text-text-secondary">&bull;</span>
          <span className="text-brand-secondary font-bold">[REAR] ← Enqueue</span>
        </div>

        <div className="text-[11px] text-text-secondary font-mono">
          Buffer Occupancy:{' '}
          <strong className="text-text-primary">
            {size} of {capacity} slots ({Math.round((size / capacity) * 100)}%)
          </strong>
        </div>
      </div>

      {/* Legend Footer */}
      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-text-secondary pt-3 border-t border-border-default mt-2">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-primary" /> FRONT (Deletion Head)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-secondary" /> REAR (Insertion Tail)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-white border border-slate-300" /> Queued Element
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-200 border border-dashed border-slate-300" /> Empty Slot
        </span>
      </div>
    </div>
  );
};

