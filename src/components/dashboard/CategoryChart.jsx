import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { formatRupiah } from '../../utils/formatters';
import EmptyState from '../ui/EmptyState';

function CustomPieTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-md text-xs">
      <p className="font-bold text-slate-900">{item.name}</p>
      <p className="mt-1 font-semibold text-rose-600 tabular-nums">
        {formatRupiah(item.value)}
      </p>
    </div>
  );
}

export default function CategoryChart({ data = [] }) {
  const totalExpense = data.reduce((acc, item) => acc + item.value, 0);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-6">
      <div className="mb-4">
        <h2 className="text-base font-bold text-slate-900">
          Pengeluaran per Kategori
        </h2>
        <p className="text-xs text-slate-500">
          Distribusi porsi pengeluaran pada periode terpilih
        </p>
      </div>

      {!data.length || totalExpense === 0 ? (
        <EmptyState
          title="Belum ada pengeluaran"
          description="Data kategori pengeluaran akan muncul saat Anda mencatat transaksi pengeluaran."
        />
      ) : (
        <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {data.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {data.map((item) => {
              const pct = ((item.value / totalExpense) * 100).toFixed(1);
              return (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-medium text-slate-700">
                      {item.name}
                    </span>
                    <span className="shrink-0 text-slate-400 tabular-nums">
                      ({pct}%)
                    </span>
                  </div>
                  <span className="shrink-0 font-semibold text-slate-900 tabular-nums">
                    {formatRupiah(item.value)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}