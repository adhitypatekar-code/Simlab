import React from 'react';
import { Code, Copy, Check } from 'lucide-react';

interface PseudocodeViewProps {
  language: string;
  code: string;
  annotations?: { line: number; comment: string }[];
}

export const PseudocodeView: React.FC<PseudocodeViewProps> = ({
  code,
  annotations = [],
}) => {
  const [copied, setCopied] = React.useState(false);

  const lines = code.split('\n');

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-border-default p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-border-default">
        <div className="flex items-center gap-2">
          <Code className="w-5 h-5 text-brand-primary" />
          <h3 className="text-base font-bold text-text-primary tracking-tight">
            Algorithm Pseudocode Specification
          </h3>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-brand-primary font-medium px-2.5 py-1 rounded-lg border border-border-default hover:bg-bg-secondary transition-all"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-status-success" />
              <span className="text-status-success font-semibold">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>

      {/* Code Container */}
      <div className="bg-slate-900 rounded-xl p-4 font-mono text-xs text-slate-200 overflow-x-auto shadow-inner leading-relaxed">
        <div className="min-w-[480px] divide-y divide-slate-800/60">
          {lines.map((lineText, idx) => {
            const lineNum = idx + 1;
            const annotation = annotations.find((a) => a.line === lineNum);

            return (
              <div
                key={lineNum}
                className={`flex items-start py-0.5 hover:bg-slate-800/40 rounded px-1 transition-colors ${
                  annotation ? 'bg-brand-primary/10' : ''
                }`}
              >
                {/* Line number */}
                <span className="w-8 select-none text-slate-500 text-right pr-3 font-semibold text-[11px]">
                  {lineNum}
                </span>

                {/* Line text */}
                <span className="flex-1 whitespace-pre text-slate-100">{lineText}</span>

                {/* Annotation pill */}
                {annotation && (
                  <span className="text-[10px] text-teal-300 bg-teal-900/60 border border-teal-700/60 px-2 py-0.5 rounded ml-2 select-none shrink-0 font-sans">
                    // {annotation.comment}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

