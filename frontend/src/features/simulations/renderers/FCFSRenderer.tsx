import React from 'react';
import { motion } from 'framer-motion';
import { CPUState } from '../engine/types/states';
import { Cpu, Clock, CheckCircle2 } from 'lucide-react';

export interface FCFSRendererProps {
  state: CPUState;
  className?: string;
}

const PROCESS_COLORS: Record<string, { bg: string; border: string; text: string; badge: string }> = {
  P1: { bg: 'bg-blue-500', border: 'border-blue-600', text: 'text-white', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  P2: { bg: 'bg-teal-500', border: 'border-teal-600', text: 'text-white', badge: 'bg-teal-50 text-teal-700 border-teal-200' },
  P3: { bg: 'bg-purple-500', border: 'border-purple-600', text: 'text-white', badge: 'bg-purple-50 text-purple-700 border-purple-200' },
  P4: { bg: 'bg-amber-500', border: 'border-amber-600', text: 'text-white', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  P5: { bg: 'bg-rose-500', border: 'border-rose-600', text: 'text-white', badge: 'bg-rose-50 text-rose-700 border-rose-200' },
  P6: { bg: 'bg-indigo-500', border: 'border-indigo-600', text: 'text-white', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  P7: { bg: 'bg-emerald-500', border: 'border-emerald-600', text: 'text-white', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  P8: { bg: 'bg-cyan-500', border: 'border-cyan-600', text: 'text-white', badge: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
  IDLE: { bg: 'bg-slate-200', border: 'border-slate-300', text: 'text-slate-600', badge: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export const FCFSRenderer: React.FC<FCFSRendererProps> = ({ state, className = '' }) => {
  const { processes = [], currentTime = 0, ganttChart = [], currentProcessId, readyQueueIds = [] } = state;

  const totalTime = Math.max(
    currentTime,
    ganttChart.length > 0 ? ganttChart[ganttChart.length - 1].endTime : 0,
    1,
  );

  // Completed metrics calculation
  const completedProcesses = processes.filter((p) => p.state === 'completed');
  const totalWT = completedProcesses.reduce((acc, p) => acc + p.waitingTime, 0);
  const totalTAT = completedProcesses.reduce((acc, p) => acc + p.turnaroundTime, 0);
  const awt = completedProcesses.length > 0 ? (totalWT / completedProcesses.length).toFixed(2) : '0.00';
  const atat = completedProcesses.length > 0 ? (totalTAT / completedProcesses.length).toFixed(2) : '0.00';

  return (
    <div className={`space-y-4 bg-white rounded-2xl border border-border-default p-5 sm:p-6 shadow-xs ${className}`}>
      {/* Header status bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-text-secondary pb-3 border-b border-border-default gap-2">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-brand-secondary" />
          <span className="font-semibold text-text-primary">CPU Dispatch & Execution Timeline</span>
          <span className="font-mono text-[11px] bg-bg-secondary px-2 py-0.5 rounded border border-border-default text-text-primary">
            Current Time t = <strong className="text-brand-primary">{currentTime} ms</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {currentProcessId ? (
            <span className="flex items-center gap-1 font-mono text-[11px] text-brand-primary font-bold bg-highlight px-2.5 py-0.5 rounded-full border border-brand-primary/20">
              Active: <strong className="underline">{currentProcessId}</strong>
            </span>
          ) : (
            <span className="font-mono text-[11px] text-text-secondary bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
              CPU Idle / Waiting
            </span>
          )}
        </div>
      </div>

      {/* 1. Interactive Gantt Chart Timeline */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-text-primary">
          <span className="flex items-center gap-1.5 uppercase tracking-wider text-[11px] text-text-secondary">
            <Clock className="w-3.5 h-3.5 text-brand-secondary" />
            Execution Gantt Chart
          </span>
          <span className="text-[11px] text-text-secondary font-mono">
            Total Span: 0 to {totalTime} ms
          </span>
        </div>

        {/* Gantt Bar Track */}
        <div className="relative border border-border-default rounded-xl p-2 bg-slate-50/60 overflow-x-auto min-h-[90px] flex flex-col justify-center">
          {ganttChart.length === 0 ? (
            <div className="text-center py-4 text-xs text-text-secondary italic">
              Timeline empty. Press Play or Step Forward to begin process dispatching.
            </div>
          ) : (
            <div>
              <div className="flex items-stretch h-12 w-full min-w-[480px] rounded-lg overflow-hidden border border-border-default shadow-xs">
                {ganttChart.map((block, idx) => {
                  const duration = block.endTime - block.startTime;
                  const widthPercent = (duration / totalTime) * 100;
                  const style = PROCESS_COLORS[block.processId] || PROCESS_COLORS.IDLE;

                  return (
                    <motion.div
                      key={`gantt-${idx}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.25 }}
                      style={{ width: `${widthPercent}%` }}
                      className={`h-full flex flex-col items-center justify-center font-mono select-none border-r last:border-r-0 ${style.bg} ${style.text} ${style.border}`}
                    >
                      <span className="text-xs font-extrabold tracking-wide">{block.processName}</span>
                      <span className="text-[10px] opacity-80">({duration} ms)</span>
                    </motion.div>
                  );
                })}
              </div>

              {/* Timestamp Markers */}
              <div className="flex justify-between w-full min-w-[480px] px-1 pt-1.5 text-[10px] font-mono text-text-secondary">
                <span>0</span>
                {ganttChart.map((block, idx) => (
                  <span key={`ts-${idx}`} className="font-bold text-text-primary">
                    {block.endTime}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Ready Queue Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 rounded-xl bg-bg-secondary border border-border-default gap-2 text-xs">
        <span className="font-bold text-text-secondary uppercase tracking-wider text-[11px]">
          Ready Queue (Arrived & Waiting):
        </span>
        <div className="flex items-center gap-1.5 flex-wrap">
          {readyQueueIds.length === 0 ? (
            <span className="text-[11px] text-text-secondary italic">Empty (no processes waiting)</span>
          ) : (
            readyQueueIds.map((pid) => {
              const style = PROCESS_COLORS[pid] || PROCESS_COLORS.IDLE;
              return (
                <span
                  key={`rq-${pid}`}
                  className={`px-2 py-0.5 rounded-md font-mono font-bold text-[11px] border shadow-xs ${style.badge}`}
                >
                  {pid}
                </span>
              );
            })
          )}
        </div>
      </div>

      {/* 3. Process Execution Calculation Table */}
      <div className="overflow-x-auto rounded-xl border border-border-default">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-slate-50 border-b border-border-default text-[11px] text-text-secondary uppercase tracking-wider">
            <tr>
              <th className="py-2.5 px-3">PID</th>
              <th className="py-2.5 px-3">Arrival (AT)</th>
              <th className="py-2.5 px-3">Burst (BT)</th>
              <th className="py-2.5 px-3">Completion (CT)</th>
              <th className="py-2.5 px-3">Turnaround (TAT)</th>
              <th className="py-2.5 px-3">Waiting (WT)</th>
              <th className="py-2.5 px-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-default bg-white">
            {processes.map((p) => {
              const style = PROCESS_COLORS[p.id] || PROCESS_COLORS.IDLE;
              const isRunning = p.id === currentProcessId;
              const isDone = p.state === 'completed';

              return (
                <tr
                  key={p.id}
                  className={`transition-colors ${
                    isRunning ? 'bg-highlight/40 font-bold' : isDone ? 'bg-emerald-50/20' : 'hover:bg-slate-50/50'
                  }`}
                >
                  <td className="py-2.5 px-3">
                    <span className={`px-2 py-0.5 rounded text-[11px] border font-bold ${style.badge}`}>
                      {p.id}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-text-secondary">{p.arrivalTime} ms</td>
                  <td className="py-2.5 px-3 text-text-primary font-bold">{p.burstTime} ms</td>
                  <td className="py-2.5 px-3">
                    {p.completionTime !== undefined ? (
                      <span className="text-text-primary font-bold">{p.completionTime} ms</span>
                    ) : (
                      <span className="text-text-secondary opacity-50">-</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    {isDone ? (
                      <span className="text-brand-primary font-bold">
                        {p.turnaroundTime} ms <span className="text-[10px] text-text-secondary font-normal">({p.completionTime} - {p.arrivalTime})</span>
                      </span>
                    ) : (
                      <span className="text-text-secondary opacity-50">-</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    {isDone ? (
                      <span className="text-status-warning font-bold">
                        {p.waitingTime} ms <span className="text-[10px] text-text-secondary font-normal">({p.turnaroundTime} - {p.burstTime})</span>
                      </span>
                    ) : (
                      <span className="text-text-secondary opacity-50">-</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    {isDone ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-status-success bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" /> Done
                      </span>
                    ) : isRunning ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-primary bg-blue-50 px-2 py-0.5 rounded border border-blue-200 animate-pulse">
                        Running
                      </span>
                    ) : (
                      <span className="text-[11px] text-text-secondary bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                        Ready
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 4. Scheduling Metrics Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200 text-xs">
          <div className="flex justify-between items-center mb-1">
            <span className="font-bold text-blue-900">Average Waiting Time (AWT)</span>
            <span className="font-mono font-bold text-base text-brand-primary">{awt} ms</span>
          </div>
          <p className="text-[11px] text-blue-700 font-mono">
            Formula: &sum; WT / n = {totalWT} / {completedProcesses.length || 1} = {awt} ms
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-teal-50/60 border border-teal-200 text-xs">
          <div className="flex justify-between items-center mb-1">
            <span className="font-bold text-teal-900">Average Turnaround Time (ATAT)</span>
            <span className="font-mono font-bold text-base text-brand-secondary">{atat} ms</span>
          </div>
          <p className="text-[11px] text-teal-700 font-mono">
            Formula: &sum; TAT / n = {totalTAT} / {completedProcesses.length || 1} = {atat} ms
          </p>
        </div>
      </div>
    </div>
  );
};

