import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function StatCard({
  title,
  value,
  changePercent = 0,
  changeLabel = 'vs periode lalu',
  icon: Icon,
  accent = 'navy', // 'emerald' | 'rose' | 'navy' | 'indigo'
  positiveIsGood = true,
}) {
  const isPositive = Number(changePercent) >= 0;
  const isFavorable = positiveIsGood ? isPositive : !isPositive;

  const iconStyles = {
    emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-500/20',
    rose: 'bg-rose-50 text-rose-600 ring-rose-500/20',
    navy: 'bg-slate-900 text-emerald-400 ring-slate-900/10',
    indigo: 'bg-indigo-50 text-indigo-600 ring-indigo-500/20',
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-150 hover:border-slate-300/90">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="mt-2 truncate text-xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-2xl">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${
            iconStyles[accent] || iconStyles.navy
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-semibold tabular-nums ${
            isFavorable
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-rose-50 text-rose-700'
          }`}
        >
          {isPositive ? (
            <ArrowUpRight className="h-3.5 w-3.5" />
          ) : (
            <ArrowDownRight className="h-3.5 w-3.5" />
          )}
          {Math.abs(changePercent)}%
        </span>
        <span className="truncate text-slate-500">{changeLabel}</span>
      </div>
    </div>
  );
}