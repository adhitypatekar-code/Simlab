import React, { useState } from 'react';
import { Button } from '@/components/ui';
import { MergeInput, RRInput, VTableInput, TCPInput } from '../engine/executors/AdvancedExecutors';

export const MergeSortInputBar: React.FC<{ currentInput: MergeInput; onApplyInput: (v: MergeInput) => boolean; errorMessage?: string|null }> = ({ currentInput, onApplyInput, errorMessage }) => {
  const [text,setText]=useState(currentInput.array.join(', '));
  const apply=()=>onApplyInput({array:text.trim()===''?[]:text.split(',').map(v=>Number(v.trim())).filter(v=>v!==null && v!==undefined && text.trim()!=='' && Number.isFinite(v))});
  return <div className="bg-white rounded-2xl border border-border-default p-4 shadow-xs flex flex-col sm:flex-row sm:items-center gap-3">
    <div className="text-xs font-bold text-text-primary shrink-0">Input array</div>
    <input value={text} onChange={e=>setText(e.target.value)} className="flex-1 px-3 py-2 rounded-lg border border-border-default bg-bg-secondary text-xs font-mono" placeholder="38, 27, 43, 3, 9"/>
    <Button variant="primary" size="sm" onClick={apply}>Apply & Reset</Button>
    {errorMessage && <span className="text-xs text-accent">{errorMessage}</span>}
  </div>;
};

export const RoundRobinInputBar: React.FC<{ currentInput: RRInput; onApplyInput: (v: RRInput) => boolean; errorMessage?: string|null }> = ({ currentInput, onApplyInput, errorMessage }) => {
  const [quantum,setQuantum]=useState(String(currentInput.quantum));
  const [pid,setPid]=useState(`P${currentInput.processes.length+1}`);
  const [at,setAt]=useState('0'); const [bt,setBt]=useState('3');
  const applyProcesses=(processes:RRInput['processes'])=>onApplyInput({quantum:Math.max(1,Number(quantum)||1),processes});
  const add=()=>{const arrival=Number(at),burst=Number(bt);if(!pid.trim()||arrival<0||burst<1||currentInput.processes.length>=8)return;applyProcesses([...currentInput.processes,{id:pid.trim().toUpperCase(),arrivalTime:arrival,burstTime:burst}]);setPid(`P${currentInput.processes.length+2}`);};
  return <div className="bg-white rounded-2xl border border-border-default p-4 shadow-xs space-y-3">
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className="font-bold">Quantum</span><input type="number" min="1" value={quantum} onChange={e=>setQuantum(e.target.value)} onBlur={()=>applyProcesses(currentInput.processes)} className="w-16 px-2 py-1 rounded border border-border-default font-mono"/>
      <span className="font-bold ml-2">Process</span><input value={pid} onChange={e=>setPid(e.target.value)} className="w-14 px-2 py-1 rounded border border-border-default font-mono"/><span>AT</span><input type="number" min="0" value={at} onChange={e=>setAt(e.target.value)} className="w-16 px-2 py-1 rounded border border-border-default font-mono"/><span>BT</span><input type="number" min="1" value={bt} onChange={e=>setBt(e.target.value)} className="w-16 px-2 py-1 rounded border border-border-default font-mono"/>
      <Button variant="primary" size="sm" onClick={add}>Add</Button>
    </div>
    <div className="flex gap-2 flex-wrap">{currentInput.processes.map(p=><button key={p.id} type="button" onClick={()=>currentInput.processes.length>1&&applyProcesses(currentInput.processes.filter(x=>x.id!==p.id))} className="px-2 py-1 rounded-lg border border-border-default bg-bg-secondary text-[11px] font-mono"><strong>{p.id}</strong> AT:{p.arrivalTime} BT:{p.burstTime}</button>)}</div>
    {errorMessage && <div className="text-xs text-accent">{errorMessage}</div>}
  </div>;
};

export const VTableInputBar: React.FC<{ currentInput: VTableInput; onApplyInput: (v: VTableInput) => boolean }> = ({ currentInput, onApplyInput }) => (
  <div className="bg-white rounded-2xl border border-border-default p-4 shadow-xs flex flex-wrap items-center gap-3 text-xs">
    <span className="font-bold">Runtime object</span>
    <select value={currentInput.object} onChange={e=>onApplyInput({...currentInput,object:e.target.value as 'Animal'|'Dog'|'Cat'})} className="px-3 py-2 rounded-lg border border-border-default bg-bg-secondary"><option>Animal</option><option>Dog</option><option>Cat</option></select>
    <label className="flex items-center gap-2"><input type="checkbox" checked={currentInput.virtual} onChange={e=>onApplyInput({...currentInput,virtual:e.target.checked})}/> Virtual speak()</label>
  </div>
);

export const TCPInputBar: React.FC<{ currentInput: TCPInput; onApplyInput: (v: TCPInput) => boolean; errorMessage?:string|null }> = ({currentInput,onApplyInput,errorMessage})=>{
  const [cisn,setCisn]=useState(String(currentInput.clientISN));const [sisn,setSisn]=useState(String(currentInput.serverISN));
  return <div className="bg-white rounded-2xl border border-border-default p-4 shadow-xs flex flex-wrap items-center gap-3 text-xs">
    <span className="font-bold">Client ISN</span><input type="number" min="0" value={cisn} onChange={e=>setCisn(e.target.value)} className="w-24 px-2 py-1 rounded border border-border-default font-mono"/>
    <span className="font-bold">Server ISN</span><input type="number" min="0" value={sisn} onChange={e=>setSisn(e.target.value)} className="w-24 px-2 py-1 rounded border border-border-default font-mono"/>
    <Button variant="primary" size="sm" onClick={()=>onApplyInput({clientISN:Number(cisn),serverISN:Number(sisn)})}>Restart Handshake</Button>
    {errorMessage && <span className="text-accent">{errorMessage}</span>}
  </div>;
};
