import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Info,
  SlidersHorizontal,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { calculateMovingAverageForecast } from '../utils/movingAverage';
import { formatRupiah } from '../utils/formatters';
import StatCard from '../components/dashboard/StatCard';
import EmptyState from '../components/ui/EmptyState';

function parseDateSafe(dateString) {
  if (!dateString) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateString).trim());
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  const parsed = new Date(dateString);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function ForecastTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  const uniqueItems = payload.filter(
    (entry, index, arr) =>
      entry.value !== null &&
      entry.value !== undefined &&
      arr.findIndex((item) => item.name === entry.name) === index
  );

  if (!uniqueItems.length) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-md">
      <p className="mb-1.5 font-bold text-slate-900">{label}</p>
      <div className="space-y-1">
        {uniqueItems.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-600">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {formatRupiah(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Prediction({ onNavigate }) {
  const { transactions, monthlySeries } = useFinance();
  const [windowSize, setWindowSize] = useState(3);
  const [horizonMonths, setHorizonMonths] = useState(2);

  const monthlyForecast = useMemo(
    () => calculateMovingAverageForecast(monthlySeries, windowSize, horizonMonths),
    [monthlySeries, windowSize, horizonMonths]
  );

  // Proyeksi khusus bulan November per 2 minggu (1-15 Nov & 16-30 Nov)
  const novemberBiweekly = useMemo(() => {
    const year = new Date().getFullYear();

    // Kelompokkan total pemasukan & pengeluaran per bulan dari transaksi aktual
    const monthTotalsMap = new Map();
    for (const trx of transactions) {
      const d = parseDateSafe(trx.date);
      if (!d) continue;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!monthTotalsMap.has(key)) {
        monthTotalsMap.set(key, { income: 0, expense: 0 });
      }
      const entry = monthTotalsMap.get(key);
      const amt = Math.max(0, Number(trx.amount || 0));
      if (trx.type === 'income') {
        entry.income += amt;
      } else {
        entry.expense += amt;
      }
    }

    const sortedMonths = Array.from(monthTotalsMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, val]) => val);

    // Hitung rata-rata bulanan dengan SMA (windowSize)
    const effectiveWindow = Math.min(
      windowSize,
      sortedMonths.length > 0 ? sortedMonths.length : 1
    );
    const recentMonths =
      sortedMonths.length > 0
        ? sortedMonths.slice(-effectiveWindow)
        : [{ income: 2500000, expense: 0 }];

    const avgMonthlyIncome =
      recentMonths.reduce((sum, item) => sum + item.income, 0) / recentMonths.length;
    const avgMonthlyExpense =
      recentMonths.reduce((sum, item) => sum + item.expense, 0) / recentMonths.length;

    // Bagi proyeksi bulanan menjadi 2 periode 2-mingguan (masing-masing 50% / setengah bulan)
    const halfIncome = Math.round(avgMonthlyIncome / 2);
    const halfExpense = Math.round(avgMonthlyExpense / 2);

    const periods = [
      {
        id: 'nov-1',
        label: `1–15 Nov ${year}`,
        income: halfIncome,
        expense: halfExpense,
      },
      {
        id: 'nov-2',
        label: `16–30 Nov ${year}`,
        income: halfIncome,
        expense: halfExpense,
      },
    ];

    const rows = periods.map((period) => ({
      ...period,
      status: `Prediksi Nov (SMA ${effectiveWindow} bln)`,
      cashflow: period.income - period.expense,
    }));

    const totalIncome = rows.reduce((sum, r) => sum + r.income, 0);
    const totalExpense = rows.reduce((sum, r) => sum + r.expense, 0);

    return {
      rows,
      firstPeriod: rows[0],
      totalIncome,
      totalExpense,
      totalCashflow: totalIncome - totalExpense,
    };
  }, [transactions, windowSize]);

  return (
    <div className="space-y-6">
      {/* Header & Pengaturan Parameter Moving Average */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Analisis & Prediksi Keuangan (Moving Average)
          </h2>
          <p className="text-xs text-slate-500">
            Proyeksi arus kas per 2 minggu di bulan November berdasarkan rata-rata bergerak data aktual.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <SlidersHorizontal className="h-4 w-4 text-slate-400" />
            <label htmlFor="ma-window">Jendela SMA:</label>
            <select
              id="ma-window"
              value={windowSize}
              onChange={(e) => setWindowSize(Number(e.target.value))}
              className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none"
            >
              <option value={2}>2 Periode Acuan</option>
              <option value={3}>3 Periode Acuan</option>
              <option value={4}>4 Periode Acuan</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <label htmlFor="ma-horizon">Rentang:</label>
            <select
              id="ma-horizon"
              value={horizonMonths}
              onChange={(e) => setHorizonMonths(Number(e.target.value))}
              className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none"
            >
              <option value={1}>2 Minggu (1–15 Nov)</option>
              <option value={2}>4 Minggu (Penuh Nov)</option>
            </select>
          </div>
        </div>
      </div>

      {!monthlySeries.length && !transactions.length ? (
        <EmptyState
          title="Belum ada data historis"
          description="Catat beberapa transaksi pemasukan dan pengeluaran terlebih dahulu agar sistem dapat menghitung Moving Average."
          actionLabel="Ke Halaman Transaksi"
          onAction={() => onNavigate && onNavigate('transactions')}
        />
      ) : (
        <>
          {/* Ringkasan Hasil Prediksi 2 Minggu Pertama November */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              title="Prediksi Pemasukan (2 Minggu Nov)"
              value={formatRupiah(novemberBiweekly.firstPeriod.income)}
              changePercent={windowSize}
              changeLabel={novemberBiweekly.firstPeriod.label}
              icon={TrendingUp}
              accent="emerald"
              positiveIsGood={true}
            />
            <StatCard
              title="Prediksi Pengeluaran (2 Minggu Nov)"
              value={formatRupiah(novemberBiweekly.firstPeriod.expense)}
              changePercent={windowSize}
              changeLabel={novemberBiweekly.firstPeriod.label}
              icon={TrendingDown}
              accent="rose"
              positiveIsGood={false}
            />
            <StatCard
              title="Proyeksi Arus Kas (2 Minggu Nov)"
              value={formatRupiah(novemberBiweekly.firstPeriod.cashflow)}
              changePercent={windowSize}
              changeLabel="selisih 2 minggu pertama"
              icon={Wallet}
              accent="navy"
              positiveIsGood={novemberBiweekly.firstPeriod.cashflow >= 0}
            />
          </section>

          {/* Grafik Perbandingan 2 Mingguan November */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-6">
            <div className="mb-4">
              <h3 className="text-base font-bold text-slate-900">
                Grafik Proyeksi 2 Mingguan Bulan November
              </h3>
              <p className="text-xs text-slate-500">
                Perbandingan proyeksi pemasukan, pengeluaran, dan arus kas per 2 minggu di November
              </p>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={novemberBiweekly.rows}
                  margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) => `${(Number(v || 0) / 1000000).toFixed(1).replace(/\.0$/, '')}jt`}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={48}
                  />
                  <Tooltip content={<ForecastTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                  <Bar
                    dataKey="income"
                    name="Prediksi Pemasukan"
                    fill="#10B981"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="expense"
                    name="Prediksi Pengeluaran"
                    fill="#F43F5E"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  />
                  <Line
                    type="monotone"
                    dataKey="cashflow"
                    name="Arus Kas Bersih"
                    stroke="#0F172A"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#0F172A' }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Penjelasan & Tabel Rincian Per 2 Minggu November */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="h-fit rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] xl:col-span-5">
              <div className="mb-3 flex items-center gap-2 text-slate-900">
                <Info className="h-5 w-5 text-emerald-600" />
                <h3 className="text-base font-bold">Penjelasan Perhitungan</h3>
              </div>
              <p className="text-xs leading-relaxed text-slate-600">
                {monthlyForecast?.explanation ||
                  'Proyeksi bulan November dibagi menjadi dua periode 2 mingguan (1–15 Nov dan 16–30 Nov) berdasarkan rata-rata bergerak (Moving Average) pemasukan dan pengeluaran bulanan aktual.'}
              </p>

              <div className="mt-4 space-y-1.5 rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs">
                <p className="font-bold text-slate-800">
                  Rincian 2 Minggu Pertama ({novemberBiweekly.firstPeriod.label}):
                </p>
                <div className="flex justify-between">
                  <span className="text-slate-500">Prediksi Pemasukan:</span>
                  <span className="font-semibold text-emerald-600 tabular-nums">
                    {formatRupiah(novemberBiweekly.firstPeriod.income)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Prediksi Pengeluaran:</span>
                  <span className="font-semibold text-rose-600 tabular-nums">
                    {formatRupiah(novemberBiweekly.firstPeriod.expense)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-1.5">
                  <span className="font-semibold text-slate-700">Prediksi Arus Kas:</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {formatRupiah(novemberBiweekly.firstPeriod.cashflow)}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] xl:col-span-7">
              <h3 className="mb-3 text-base font-bold text-slate-900">
                Proyeksi November (Per 2 Minggu)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-2.5 px-3">Periode</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Pemasukan</th>
                      <th className="py-2.5 px-3 text-right">Pengeluaran</th>
                      <th className="py-2.5 px-3 text-right">Arus Kas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {novemberBiweekly.rows.map((row) => (
                      <tr key={row.id} className="bg-emerald-50/35">
                        <td className="py-2.5 px-3 font-bold text-slate-900">
                          {row.label}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                            {row.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-emerald-700 tabular-nums">
                          {formatRupiah(row.income)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-rose-700 tabular-nums">
                          {formatRupiah(row.expense)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-slate-900 tabular-nums">
                          {formatRupiah(row.cashflow)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}