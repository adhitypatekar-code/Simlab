import React from 'react';
import { BarChart2, Hash, ArrowLeftRight, HardDrive, CheckCircle2, Activity } from 'lucide-react';
import { SortingMetrics } from '../engine/executors/BubbleSortExecutor';

export interface MetricsPanelProps {
  metrics?: SortingMetrics | Record<string, any>;
  className?: string;
}

function formatMetricKey(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}

export const MetricsPanel: React.FC<MetricsPanelProps> = ({ metrics, className = '' }) => {
  if (!metrics || Object.keys(metrics).length === 0) {
    return (
      <div className={`bg-white rounded-2xl border border-border-default p-4 shadow-xs text-xs text-text-secondary text-center ${className}`}>
        No execution telemetry available.
      </div>
    );
  }

  // Check if sorting metrics format
  const isSorting = 'comparisons' in metrics && 'swaps' in metrics && 'arrayAccesses' in metrics;

  if (isSorting) {
    const sMetrics = metrics as SortingMetrics;
    const comparisons = sMetrics.comparisons ?? 0;
    const swaps = sMetrics.swaps ?? 0;
    const accesses = sMetrics.arrayAccesses ?? 0;
    const passes = sMetrics.passesCompleted ?? 0;

    return (
      <div className={`bg-white rounded-2xl border border-border-default p-4 shadow-xs ${className}`}>
        <div className="flex items-center justify-between text-xs font-semibold text-text-secondary mb-3 pb-2 border-b border-border-default">
          <span className="flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
            <BarChart2 className="w-3.5 h-3.5 text-brand-primary" />
            Runtime Telemetry
          </span>
          <span className="text-[10px] text-status-success font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Live Execution
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-2.5 bg-bg-secondary rounded-xl border border-border-default flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-text-secondary uppercase block">
                Comparisons
              </span>
              <span className="text-base font-extrabold font-mono text-text-primary">
                {comparisons}
              </span>
            </div>
            <div className="w-7 h-7 rounded-lg bg-highlight text-brand-primary flex items-center justify-center">
              <Hash className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="p-2.5 bg-bg-secondary rounded-xl border border-border-default flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-text-secondary uppercase block">
                Swaps
              </span>
              <span className="text-base font-extrabold font-mono text-text-primary">
                {swaps}
              </span>
            </div>
            <div className="w-7 h-7 rounded-lg bg-[#FFF1EE] text-accent flex items-center justify-center">
              <ArrowLeftRight className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="p-2.5 bg-bg-secondary rounded-xl border border-border-default flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-text-secondary uppercase block">
                Memory Accesses
              </span>
              <span className="text-base font-extrabold font-mono text-text-primary">
                {accesses}
              </span>
            </div>
            <div className="w-7 h-7 rounded-lg bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
              <HardDrive className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="p-2.5 bg-bg-secondary rounded-xl border border-border-default flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-text-secondary uppercase block">
                Settled Passes
              </span>
              <span className="text-base font-extrabold font-mono text-text-primary">
                {passes}
              </span>
            </div>
            <div className="w-7 h-7 rounded-lg bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // General metrics for other simulations (Binary Search, Stack, Queue, FCFS)
  const entries = Object.entries(metrics).slice(0, 6);

  return (
    <div className={`bg-white rounded-2xl border border-border-default p-4 shadow-xs ${className}`}>
      <div className="flex items-center justify-between text-xs font-semibold text-text-secondary mb-3 pb-2 border-b border-border-default">
        <span className="flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
          <BarChart2 className="w-3.5 h-3.5 text-brand-primary" />
          Runtime Telemetry
        </span>
        <span className="text-[10px] text-status-success font-bold flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3" /> Live Execution
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {entries.map(([key, val]) => (
          <div
            key={key}
            className="p-2.5 bg-bg-secondary rounded-xl border border-border-default flex items-center justify-between"
          >
            <div>
              <span className="text-[10px] font-semibold text-text-secondary uppercase block truncate max-w-[100px]">
                {formatMetricKey(key)}
              </span>
              <span className="text-base font-extrabold font-mono text-text-primary">
                {typeof val === 'boolean' ? (val ? 'True' : 'False') : String(val)}
              </span>
            </div>
            <div className="w-7 h-7 rounded-lg bg-highlight text-brand-primary flex items-center justify-center">
              <Activity className="w-3.5 h-3.5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
