import React from 'react';
import { Server, Monitor, Send } from 'lucide-react';
import { TCPState } from '../engine/executors/AdvancedExecutors';

export const TCPHandshakeRenderer: React.FC<{ state: TCPState }> = ({ state }) => {
  const packets = state.packets;
  const last = packets[packets.length - 1];
  return (
    <div className="bg-white rounded-2xl border border-border-default p-5 sm:p-6 shadow-xs space-y-5">
      <div className="text-xs font-bold border-b border-border-default pb-3">TCP Client–Server Handshake</div>
      <div className="grid grid-cols-[1fr_2fr_1fr] items-center gap-3">
        <div className="text-center rounded-xl border border-border-default p-3"><Monitor className="w-7 h-7 mx-auto text-brand-primary mb-2" /><div className="text-xs font-bold">Client</div><div className={`mt-2 text-[10px] font-mono px-2 py-1 rounded-full ${state.clientState==='ESTABLISHED'?'bg-emerald-100 text-emerald-700':'bg-highlight text-brand-primary'}`}>{state.clientState}</div></div>
        <div className="relative border-t-2 border-dashed border-brand-primary/40 h-12">
          {last && <div className="absolute left-1/2 -translate-x-1/2 -top-5 text-center"><span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold border ${last.from==='Client'?'bg-blue-50 border-blue-200 text-blue-700':'bg-purple-50 border-purple-200 text-purple-700'}`}><Send className="w-3 h-3" />{last.label}: {last.flags}</span></div>}
          <div className="absolute inset-x-0 top-3 flex justify-around text-[9px] font-mono text-text-secondary"><span>Sequence / Ack</span><span>TCP channel</span></div>
        </div>
        <div className="text-center rounded-xl border border-border-default p-3"><Server className="w-7 h-7 mx-auto text-brand-secondary mb-2" /><div className="text-xs font-bold">Server</div><div className={`mt-2 text-[10px] font-mono px-2 py-1 rounded-full ${state.serverState==='ESTABLISHED'?'bg-emerald-100 text-emerald-700':'bg-teal-50 text-teal-700'}`}>{state.serverState}</div></div>
      </div>
      <div className="rounded-xl border border-border-default overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 border-b border-border-default"><tr><th className="p-2">Packet</th><th>Direction</th><th>Flags</th><th>SEQ</th><th>ACK</th></tr></thead>
          <tbody>{packets.map((p,i) => <tr key={i} className="border-b border-border-default last:border-0"><td className="p-2 font-bold">{p.label}</td><td>{p.from} → {p.from==='Client'?'Server':'Client'}</td><td className="font-mono">{p.flags}</td><td className="font-mono">{p.seq}</td><td className="font-mono">{p.ack ?? '-'}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="grid grid-cols-2 gap-3 text-[11px]">
        <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-200"><strong>Client ISN:</strong> <span className="font-mono">{state.clientISN}</span><br/><strong>Expected server ACK:</strong> <span className="font-mono">{state.serverISN + 1}</span></div>
        <div className="p-3 rounded-xl bg-purple-50/50 border border-purple-200"><strong>Server ISN:</strong> <span className="font-mono">{state.serverISN}</span><br/><strong>Expected client ACK:</strong> <span className="font-mono">{state.clientISN + 1}</span></div>
      </div>
    </div>
  );
};
