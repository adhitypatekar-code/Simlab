import React from 'react';
import { GitMerge, Split } from 'lucide-react';
import { MergeState } from '../engine/executors/AdvancedExecutors';

export const MergeSortRenderer: React.FC<{ state: MergeState }> = ({ state }) => {
  const { array, left, right, comparing, merged, active, phase } = state;
  return (
    <div className="bg-white rounded-2xl border border-border-default p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex items-center justify-between border-b border-border-default pb-3">
        <span className="flex items-center gap-2 text-xs font-bold text-text-primary"><GitMerge className="w-4 h-4 text-brand-primary" /> Divide & Merge View</span>
        <span className="text-[11px] font-mono bg-highlight text-brand-primary px-2 py-1 rounded-lg border border-brand-primary/20">{phase}</span>
      </div>
      <div>
        <div className="text-[11px] font-bold text-text-secondary uppercase mb-2">Active Array / Work Area</div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {array.map((value, index) => (
            <div key={index} className={`w-12 h-12 shrink-0 rounded-xl border-2 flex items-center justify-center font-mono font-bold text-sm ${comparing.includes(index) ? 'border-accent bg-red-50 text-accent' : active.includes(index) ? 'border-brand-primary bg-highlight text-brand-primary' : 'border-border-default bg-slate-50 text-text-primary'}`}>{value}</div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3">
          <div className="text-[11px] font-bold text-blue-700 mb-2"><Split className="w-3 h-3 inline mr-1" />Left subarray</div>
          <div className="flex gap-1.5 flex-wrap">{left.length ? left.map((v, i) => <span key={i} className="w-8 h-8 rounded-lg bg-white border border-blue-200 flex items-center justify-center font-mono text-xs font-bold">{v}</span>) : <span className="text-xs text-text-secondary">-</span>}</div>
        </div>
        <div className="rounded-xl border border-purple-200 bg-purple-50/50 p-3">
          <div className="text-[11px] font-bold text-purple-700 mb-2"><Split className="w-3 h-3 inline mr-1" />Right subarray</div>
          <div className="flex gap-1.5 flex-wrap">{right.length ? right.map((v, i) => <span key={i} className="w-8 h-8 rounded-lg bg-white border border-purple-200 flex items-center justify-center font-mono text-xs font-bold">{String(v)}</span>) : <span className="text-xs text-text-secondary">-</span>}</div>
        </div>
      </div>
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3">
        <div className="text-[11px] font-bold text-emerald-700 mb-2">Currently merged output</div>
        <div className="flex gap-1.5">{merged.length ? merged.map((v, i) => <span key={i} className="w-9 h-9 rounded-lg bg-white border-2 border-emerald-300 text-emerald-700 flex items-center justify-center font-mono text-xs font-bold">{v}</span>) : <span className="text-xs text-text-secondary">No elements merged yet</span>}</div>
      </div>
    </div>
  );
};
