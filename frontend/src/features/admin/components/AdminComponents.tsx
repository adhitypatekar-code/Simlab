import React, { useEffect, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { AdminDateRange, AdminTrendPoint } from '../adminApi';

export function defaultAdminDateRange(): AdminDateRange {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 29);
  return {
    start_date: start.toISOString().slice(0, 10),
    end_date: end.toISOString().slice(0, 10),
  };
}

export function formatAdminDate(value: string | null): string {
  if (!value) return 'No recorded activity';
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export const PageHeading: React.FC<{
  eyebrow: string;
  title: string;
  description: string;
}> = ({ eyebrow, title, description }) => (
  <div>
    <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">{eyebrow}</p>
    <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">{title}</h1>
    <p className="mt-2 max-w-3xl text-sm text-slate-600">{description}</p>
  </div>
);

export const AdminDateRangeFilter: React.FC<{
  value: AdminDateRange;
  onApply: (range: AdminDateRange) => void;
}> = ({ value, onApply }) => {
  const [start, setStart] = useState(value.start_date);
  const [end, setEnd] = useState(value.end_date);

  useEffect(() => {
    setStart(value.start_date);
    setEnd(value.end_date);
  }, [value.start_date, value.end_date]);

  const valid = Boolean(start && end && start <= end);
  return (
    <form
      className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm"
      onSubmit={(event) => {
        event.preventDefault();
        if (valid) onApply({ start_date: start, end_date: end });
      }}
    >
      <label className="grid gap-1 text-xs font-semibold text-slate-600">
        From
        <input
          aria-label="Start date"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          type="date"
          value={start}
          max={end}
          onChange={(event) => setStart(event.target.value)}
        />
      </label>
      <label className="grid gap-1 text-xs font-semibold text-slate-600">
        Through
        <input
          aria-label="End date"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          type="date"
          value={end}
          min={start}
          onChange={(event) => setEnd(event.target.value)}
        />
      </label>
      <button
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!valid}
        type="submit"
      >
        Apply
      </button>
    </form>
  );
};

export const StatCard: React.FC<{
  label: string;
  value: number | string;
  detail: string;
  icon: LucideIcon;
}> = ({ label, value, detail, icon: Icon }) => (
  <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-semibold text-slate-500">{label}</p>
        <p className="mt-3 text-3xl font-black tracking-tight text-slate-950">{value}</p>
      </div>
      <span className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
        <Icon aria-hidden="true" className="h-5 w-5" />
      </span>
    </div>
    <p className="mt-3 text-xs text-slate-500">{detail}</p>
  </article>
);

export const AdminPanel: React.FC<{
  title: string;
  description?: string;
  children: React.ReactNode;
}> = ({ title, description, children }) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
    <div className="mb-5">
      <h2 className="text-base font-bold text-slate-950">{title}</h2>
      {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
    </div>
    {children}
  </section>
);

export const TrendBars: React.FC<{
  points: AdminTrendPoint[];
  emptyText?: string;
}> = ({ points, emptyText = 'No recorded events in this period.' }) => {
  const maximum = Math.max(1, ...points.map((point) => point.count));
  if (!points.length) {
    return <p className="py-8 text-center text-sm text-slate-500">{emptyText}</p>;
  }
  return (
    <div>
      <div className="flex h-44 items-end gap-1 border-b border-slate-100 pb-2">
        {points.map((point) => {
          const height = point.count === 0 ? 2 : Math.max(8, (point.count / maximum) * 100);
          return (
            <div
              key={point.date}
              className="group relative flex h-full min-w-0 flex-1 items-end"
              title={`${point.date}: ${point.count}`}
            >
              <span className="pointer-events-none absolute -top-7 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-2 py-1 text-[10px] text-white group-hover:block">
                {point.date}: {point.count}
              </span>
              <div
                className="w-full rounded-t bg-blue-500 transition-colors group-hover:bg-blue-700"
                style={{ height: `${height}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-slate-500">
        <span>{points[0].date}</span>
        <span>{points[points.length - 1].date}</span>
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Daily values are calculated from recorded student events.
      </p>
    </div>
  );
};

export const LoadingPanel: React.FC = () => (
  <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm" role="status">
    Loading administrator data…
  </div>
);

export const ErrorPanel: React.FC<{ message: string; onRetry?: () => void }> = ({
  message,
  onRetry,
}) => (
  <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800" role="alert">
    <p>{message}</p>
    {onRetry && (
      <button
        className="mt-3 rounded-lg border border-rose-300 px-3 py-1.5 font-semibold hover:bg-rose-100"
        onClick={onRetry}
        type="button"
      >
        Try again
      </button>
    )}
  </div>
);

export const EmptyState: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="py-8 text-center text-sm text-slate-500">{children}</p>
);
