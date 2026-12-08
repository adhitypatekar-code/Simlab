import React from 'react';
import { Cpu, Clock, CheckCircle2 } from 'lucide-react';
import { RRState } from '../engine/executors/AdvancedExecutors';

export const RoundRobinRenderer: React.FC<{ state: RRState }> = ({ state }) => {
  const total = state.gantt.length ? state.gantt[state.gantt.length - 1].end : Math.max(state.time, 1);
  return (
    <div className="bg-white rounded-2xl border border-border-default p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex items-center justify-between border-b border-border-default pb-3">
        <span className="flex items-center gap-2 text-xs font-bold"><Cpu className="w-4 h-4 text-brand-primary" /> Round Robin CPU</span>
        <span className="text-[11px] font-mono bg-bg-secondary border border-border-default px-2 py-1 rounded-lg">t = {state.time} | quantum = {state.quantum}</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-border-default p-3">
          <div className="text-[10px] text-text-secondary uppercase font-bold mb-2">Ready queue</div>
          <div className="flex gap-1.5 flex-wrap">{state.queue.length ? state.queue.map(id => <span key={id} className="px-2 py-1 rounded-md bg-highlight border border-brand-primary/20 font-mono text-xs font-bold">{id}</span>) : <span className="text-xs text-text-secondary">Empty</span>}</div>
        </div>
        <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-3">
          <div className="text-[10px] text-blue-700 uppercase font-bold mb-2">Executing</div>
          <div className="font-mono text-lg font-bold text-brand-primary">{state.running || '-'}</div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3">
          <div className="text-[10px] text-emerald-700 uppercase font-bold mb-2">Completed</div>
          <div className="text-sm font-bold">{state.processes.filter(p => p.state === 'completed').length} / {state.processes.length}</div>
        </div>
      </div>
      <div>
        <div className="text-[11px] font-bold text-text-secondary uppercase mb-2 flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Gantt chart</div>
        <div className="min-h-[58px] flex border border-border-default rounded-xl overflow-hidden">
          {state.gantt.length ? state.gantt.map((b, i) => <div key={i} style={{ width: `${((b.end-b.start)/total)*100}%` }} className={`min-w-[44px] h-14 flex flex-col items-center justify-center border-r border-white ${b.id==='IDLE'?'bg-slate-200 text-slate-600':'bg-brand-secondary text-white'}`}><span className="text-xs font-bold">{b.id}</span><span className="text-[9px]">{b.start}-{b.end}</span></div>) : <div className="m-auto text-xs text-text-secondary">No execution yet</div>}
        </div>
      </div>
      <div className="overflow-x-auto rounded-xl border border-border-default">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 border-b border-border-default"><tr><th className="p-2">PID</th><th>AT</th><th>BT</th><th>Remaining</th><th>CT</th><th>TAT</th><th>WT</th><th>Status</th></tr></thead>
          <tbody>{state.processes.map(p => { const tat=p.completion!==undefined?p.completion-p.arrivalTime:undefined; const wt=tat!==undefined?tat-p.burstTime:undefined; return <tr key={p.id} className="border-b border-border-default last:border-0"><td className="p-2 font-mono font-bold">{p.id}</td><td>{p.arrivalTime}</td><td>{p.burstTime}</td><td>{p.remaining}</td><td>{p.completion ?? '-'}</td><td>{tat ?? '-'}</td><td>{wt ?? '-'}</td><td>{p.state==='completed' ? <span className="inline-flex items-center gap-1 text-emerald-700"><CheckCircle2 className="w-3 h-3" />Done</span> : p.state}</td></tr>; })}</tbody>
        </table>
      </div>
    </div>
  );
};
