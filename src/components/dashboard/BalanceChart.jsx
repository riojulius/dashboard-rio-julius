import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useFinance } from '../../context/FinanceContext';
import { formatRupiah } from '../../utils/formatters';
import EmptyState from '../ui/EmptyState';

function CustomBalanceTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;

  const item = payload[0]?.payload;
  if (!item) return null;

  const net = Number(item.net || 0);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-md">
      <p className="mb-1.5 font-bold text-slate-900">{item.dateLabel}</p>
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-500">Saldo Akumulasi:</span>
          <span className="font-bold text-emerald-600 tabular-nums">
            {formatRupiah(item.balance)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-500">Arus Kas Hari Ini:</span>
          <span
            className={`font-semibold tabular-nums ${
              net >= 0 ? 'text-slate-800' : 'text-rose-600'
            }`}
          >
            {net >= 0 ? '+' : ''}
            {formatRupiah(net)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function BalanceChart({ data }) {
  const { dailyBalanceSeries, periodFilter } = useFinance();
  const chartData =
    Array.isArray(data) && data.length > 1 ? data : dailyBalanceSeries;
  const bulanLabel = periodFilter === 'november' ? 'November' : 'Oktober';

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-6">
      <div className="mb-4">
        <h2 className="text-base font-bold text-slate-900">
          Perkembangan Saldo
        </h2>
        <p className="text-xs text-slate-500">
          Tren akumulasi saldo bersih harian di bulan {bulanLabel}
        </p>
      </div>

      {!chartData || chartData.length === 0 ? (
        <EmptyState title="Belum ada riwayat saldo" />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
            >
              <defs>
                <linearGradient id="balanceAreaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.01} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E2E8F0"
                vertical={false}
              />

              <XAxis
                dataKey="dateLabel"
                interval={3}
                height={28}
                tick={{ fill: '#64748B', fontSize: 11 }}
                axisLine={{ stroke: '#E2E8F0' }}
                tickLine={false}
              />

              <YAxis
                tickFormatter={(v) => `${Math.round(Number(v || 0) / 1000000)}jt`}
                tick={{ fill: '#64748B', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={44}
              />

              <Tooltip content={<CustomBalanceTooltip />} />

              <Area
                type="monotone"
                dataKey="balance"
                name="Saldo Akumulasi"
                stroke="#10B981"
                strokeWidth={2.5}
                fill="url(#balanceAreaGradient)"
                isAnimationActive={false}
                dot={false}
                activeDot={{
                  r: 5,
                  fill: '#059669',
                  stroke: '#FFFFFF',
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}