import React from 'react';
import { ArrowRight, Database, MousePointer2 } from 'lucide-react';
import { VTableState } from '../engine/executors/AdvancedExecutors';

export const VTableRenderer: React.FC<{ state: VTableState }> = ({ state }) => {
  const selected = state.selected;
  return (
    <div className="bg-white rounded-2xl border border-border-default p-5 sm:p-6 shadow-xs space-y-5">
      <div className="text-xs font-bold flex items-center gap-2 border-b border-border-default pb-3"><Database className="w-4 h-4 text-brand-primary" /> Conceptual Object & vtable Layout</div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-center">
        <div className={`rounded-xl border p-4 ${state.stage >= 0 ? 'border-brand-primary/40 bg-highlight/40' : ''}`}>
          <div className="text-[10px] font-bold text-text-secondary uppercase">Compile-time type</div>
          <div className="font-mono text-sm font-bold mt-2">Animal* animalPtr</div>
        </div>
        <ArrowRight className={`w-5 h-5 mx-auto ${state.stage >= 1 ? 'text-brand-primary' : 'text-border-default'}`} />
        <div className={`rounded-xl border p-4 ${state.stage >= 1 ? 'border-purple-300 bg-purple-50/40' : 'border-border-default'}`}>
          <div className="text-[10px] font-bold text-text-secondary uppercase">Runtime object</div>
          <div className="mt-2 font-mono text-sm font-bold">{state.object} object</div>
          <div className={`mt-2 inline-flex px-2 py-1 rounded border text-[11px] font-mono ${state.stage >= 1 ? 'bg-purple-100 border-purple-300 text-purple-800' : 'bg-slate-50'}`}>{state.object === 'Animal' ? 'No derived override; vptr → Animal vtable' : `vptr → ${state.object} vtable`}</div>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl border border-border-default p-3">
          <div className="text-[11px] font-bold mb-2">Animal vtable (base)</div>
          <div className="space-y-1 text-xs font-mono"><div className="p-2 rounded bg-slate-50 border border-border-default">speak → Animal::speak()</div><div className="p-2 rounded bg-slate-50 border border-border-default">destructor → Animal::~Animal()</div></div>
        </div>
        <div className={`rounded-xl border p-3 ${state.stage >= 2 ? 'border-emerald-300 bg-emerald-50/30' : 'border-border-default'}`}>
          <div className="text-[11px] font-bold mb-2">{state.object} vtable</div>
          <div className="space-y-1 text-xs font-mono"><div className={`p-2 rounded border ${state.virtual && state.stage >= 2 ? 'bg-emerald-100 border-emerald-300 text-emerald-800' : 'bg-slate-50 border-border-default'}`}>speak → {state.object}::speak()</div><div className="p-2 rounded bg-slate-50 border border-border-default">destructor → {state.object}::~{state.object}()</div></div>
        </div>
      </div>
      <div className="rounded-xl border border-brand-primary/30 bg-highlight/40 p-4">
        <div className="flex items-center gap-2 text-xs font-bold"><MousePointer2 className="w-4 h-4" /> Virtual call result</div>
        <div className="mt-2 font-mono text-sm">{state.virtual ? (selected || `${state.object}::speak()` ) : 'Animal::speak() → "Animal sound"'}</div>
        <div className="mt-2 text-[11px] text-text-secondary">Binding mode: <strong>{state.virtual ? 'Virtual / dynamic binding' : 'Non-virtual / static binding'}</strong></div>
      </div>
      <p className="text-[11px] text-text-secondary">Conceptual illustration: vtable/vptr layouts are compiler implementation techniques, not a memory-layout requirement of the C++ standard.</p>
    </div>
  );
};
