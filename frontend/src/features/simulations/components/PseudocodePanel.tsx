import React from 'react';
import { Code2 } from 'lucide-react';
import { PseudocodeLine } from '../engine/types/simulation';

export interface PseudocodePanelProps {
  pseudocode: PseudocodeLine[];
  activeLineNumber?: number;
  className?: string;
}

export const PseudocodePanel: React.FC<PseudocodePanelProps> = ({
  pseudocode,
  activeLineNumber,
  className = '',
}) => {
  return (
    <div className={`bg-white rounded-2xl border border-border-default shadow-xs flex flex-col overflow-hidden ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border-default text-xs">
        <span className="flex items-center gap-1.5 font-bold text-text-primary uppercase tracking-wider text-[11px]">
          <Code2 className="w-4 h-4 text-brand-primary" />
          Synchronized Pseudocode
        </span>
        <span className="font-mono text-[10px] text-text-secondary bg-bg-secondary px-2 py-0.5 rounded border border-border-default">
          {activeLineNumber ? `Line ${activeLineNumber} Active` : 'Idle'}
        </span>
      </div>

      {/* Code Listing */}
      <div className="p-3 bg-slate-900 text-slate-100 font-mono text-[11px] leading-relaxed overflow-x-auto max-h-72">
        {pseudocode.map((line) => {
          const isActive = line.lineNumber === activeLineNumber;

          return (
            <div
              key={line.lineNumber}
              className={`flex items-center px-2 py-1 rounded transition-colors duration-150 ${
                isActive
                  ? 'bg-brand-primary/30 border-l-2 border-brand-primary text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {/* Line Number */}
              <span className={`w-6 shrink-0 text-[10px] select-none text-right mr-3 ${
                isActive ? 'text-amber-400' : 'text-slate-600'
              }`}>
                {line.lineNumber}
              </span>

              {/* Indented Code */}
              <span
                style={{ paddingLeft: `${line.indent * 12}px` }}
                className="whitespace-pre truncate"
              >
                {line.code}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

