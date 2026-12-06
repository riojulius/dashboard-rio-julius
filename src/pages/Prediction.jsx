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
  Sparkles,
  CalendarRange,
  Target,
  Sliders,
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
  const { transactions, monthlySeries, summary } = useFinance();
  // 'biweekly' | 'adaptive' | 'target' | 'dynamic'
  const [activeTab, setActiveTab] = useState('biweekly');
  const [windowSize, setWindowSize] = useState(3);
  const [horizonMonths, setHorizonMonths] = useState(2);

  // Pengaturan khusus untuk tab 03 Optimasi Target & 04 Dasbor Adaptif
  const [targetBalance, setTargetBalance] = useState(1000000);
  const [aggressiveness, setAggressiveness] = useState(15); // % penyesuaian anggaran dinamis

  const monthlyForecast = useMemo(
    () => calculateMovingAverageForecast(monthlySeries, windowSize, horizonMonths),
    [monthlySeries, windowSize, horizonMonths]
  );

  // Proyeksi dasar bulan November per 2 minggu (1-15 Nov & 16-30 Nov)
  const novemberBiweekly = useMemo(() => {
    const year = new Date().getFullYear();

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

  // Tab: Adaptif
  const adaptiveForecast = useMemo(() => {
    const netCashflow = Number(summary?.netBalance ?? 0);
    const expenseMultiplier = netCashflow < 0 ? 0.9 : 1.05;

    const rows = novemberBiweekly.rows.map((row, index) => {
      const waveFactor = index === 0 ? 0.96 : 1.04;
      const income = Math.round(row.income * waveFactor);
      const expense = Math.round(row.expense * expenseMultiplier * waveFactor);
      return {
        id: `adapt-${index + 1}`,
        label: row.label,
        status: netCashflow < 0 ? 'Mode Adaptif (Hemat Kas)' : 'Mode Adaptif (Stabil)',
        income,
        expense,
        cashflow: income - expense,
      };
    });

    const totalIncome = rows.reduce((sum, r) => sum + r.income, 0);
    const totalExpense = rows.reduce((sum, r) => sum + r.expense, 0);

    return {
      rows,
      firstPeriod: rows[0],
      totalIncome,
      totalExpense,
      totalCashflow: totalIncome - totalExpense,
      modeLabel:
        netCashflow < 0
          ? 'Konservatif (-10% batas pengeluaran karena kas periode ini minus)'
          : 'Proporsional (+5% buffer pengeluaran karena kas periode ini aman)',
    };
  }, [novemberBiweekly, summary]);

  // Tab 03: Optimasi Target (Target saldo & batas harian)
  const targetOptimization = useMemo(() => {
    const safeTarget = Math.max(0, Number(targetBalance || 0));
    const halfTarget = Math.round(safeTarget / 2);

    const rows = novemberBiweekly.rows.map((row, index) => {
      const daysInPeriod = index === 0 ? 15 : 15;
      // Batas pengeluaran periode agar tetap menyisakan porsi target saldo
      const recommendedExpense = Math.max(0, row.income - halfTarget);
      const dailyLimit = Math.round(recommendedExpense / daysInPeriod);
      const projectedCashflow = row.income - recommendedExpense;

      return {
        id: `target-${index + 1}`,
        label: row.label,
        status: `Target Saldo ${formatRupiah(safeTarget)} • Batas ${formatRupiah(dailyLimit)}/hr`,
        income: row.income,
        expense: recommendedExpense,
        cashflow: projectedCashflow,
        dailyLimit,
      };
    });

    const totalIncome = rows.reduce((sum, r) => sum + r.income, 0);
    const totalExpense = rows.reduce((sum, r) => sum + r.expense, 0);
    const avgDailyLimit = Math.round(
      rows.reduce((sum, r) => sum + r.dailyLimit, 0) / rows.length
    );

    return {
      rows,
      firstPeriod: rows[0],
      totalIncome,
      totalExpense,
      totalCashflow: totalIncome - totalExpense,
      avgDailyLimit,
      safeTarget,
    };
  }, [novemberBiweekly, targetBalance]);

  // Tab 04: Dasbor Adaptif (Penyesuaian anggaran dinamis)
  const dynamicBudgetForecast = useMemo(() => {
    const ratio = aggressiveness / 100;
    const netCashflow = Number(summary?.netBalance ?? 0);
    const direction = netCashflow < 0 ? -1 : 1;

    const rows = novemberBiweekly.rows.map((row, index) => {
      const stepFactor = index === 0 ? 1 - ratio * 0.5 : 1 + ratio * 0.5;
      const adjustedExpense = Math.max(
        0,
        Math.round(row.expense * (1 + direction * ratio * 0.35) * stepFactor)
      );
      const adjustedIncome = Math.round(row.income * (index === 0 ? 0.98 : 1.02));

      return {
        id: `dyn-${index + 1}`,
        label: row.label,
        status:
          direction < 0
            ? `Rem Anggaran Dinamis (-${aggressiveness}% intensitas)`
            : `Alokasi Dinamis (${aggressiveness}% fleksibilitas)`,
        income: adjustedIncome,
        expense: adjustedExpense,
        cashflow: adjustedIncome - adjustedExpense,
      };
    });

    const totalIncome = rows.reduce((sum, r) => sum + r.income, 0);
    const totalExpense = rows.reduce((sum, r) => sum + r.expense, 0);

    return {
      rows,
      firstPeriod: rows[0],
      totalIncome,
      totalExpense,
      totalCashflow: totalIncome - totalExpense,
      directionLabel:
        direction < 0
          ? 'Penyesuaian ketat karena saldo/arus kas aktual masih negatif'
          : 'Penyesuaian elastis karena saldo/arus kas aktual positif',
    };
  }, [novemberBiweekly, summary, aggressiveness]);

  const activeData =
    activeTab === 'target'
      ? targetOptimization
      : activeTab === 'dynamic'
      ? dynamicBudgetForecast
      : activeTab === 'adaptive'
      ? adaptiveForecast
      : novemberBiweekly;

  const chartTitle =
    activeTab === 'target'
      ? 'Grafik Optimasi Target Saldo & Batas Harian (November)'
      : activeTab === 'dynamic'
      ? 'Grafik Dasbor Adaptif — Penyesuaian Anggaran Dinamis'
      : activeTab === 'adaptive'
      ? 'Grafik Proyeksi Adaptif Bulan November'
      : 'Grafik Proyeksi 2 Mingguan Bulan November';

  const chartSubtitle =
    activeTab === 'target'
      ? `Target sisa saldo November ${formatRupiah(targetOptimization.safeTarget)} dengan batas pengeluaran harian terkendali`
      : activeTab === 'dynamic'
      ? `Simulasi anggaran dinamis dengan intensitas penyesuaian ${aggressiveness}% per periode`
      : activeTab === 'adaptive'
      ? 'Penyesuaian otomatis proyeksi pemasukan, pengeluaran, dan arus kas berdasarkan kondisi kas aktual'
      : 'Perbandingan proyeksi pemasukan, pengeluaran, dan arus kas per 2 minggu di November';

  const explanationText =
    activeTab === 'target'
      ? `Optimasi Target menghitung batas pengeluaran aman dari proyeksi pemasukan November agar target saldo akhir ${formatRupiah(targetOptimization.safeTarget)} tercapai, dengan rata-rata batas belanja harian sekitar ${formatRupiah(targetOptimization.avgDailyLimit)}/hari.`
      : activeTab === 'dynamic'
      ? `Dasbor Adaptif menyesuaikan anggaran secara dinamis berdasarkan tren kas aktual (${dynamicBudgetForecast.directionLabel}) dan tingkat penyesuaian ${aggressiveness}% antara paruh awal dan paruh akhir November.`
      : activeTab === 'adaptive'
      ? `Mode Adaptif menghitung proyeksi berbasis Simple Moving Average lalu menyesuaikan estimasi secara dinamis: ${adaptiveForecast.modeLabel}.`
      : monthlyForecast?.explanation ||
        'Proyeksi bulan November dibagi menjadi dua periode 2 mingguan (1–15 Nov dan 16–30 Nov) berdasarkan rata-rata bergerak (Moving Average) pemasukan dan pengeluaran bulanan aktual.';

  return (
    <div className="space-y-6">
      {/* Header & Pengaturan Parameter Moving Average */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Analisis & Prediksi Keuangan (Moving Average)
          </h2>
          <p className="text-xs text-slate-500">
            Proyeksi arus kas per 2 minggu di bulan November, optimasi target saldo, dan penyesuaian anggaran dinamis.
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

      {/* Tab Navigasi Proyeksi */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <button
          type="button"
          onClick={() => setActiveTab('biweekly')}
          className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'biweekly'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <CalendarRange className="h-3.5 w-3.5" />
          2 Mingguan Nov
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('adaptive')}
          className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'adaptive'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Adaptif
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('target')}
          className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'target'
              ? 'bg-sky-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Target className="h-3.5 w-3.5" />
          <span>03 · Optimasi Target</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('dynamic')}
          className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'dynamic'
              ? 'bg-sky-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Sliders className="h-3.5 w-3.5" />
          <span>04 · Dasbor Adaptif</span>
        </button>
      </div>

      {/* Panel Kontrol Khusus Tab 03 (Optimasi Target) */}
      {activeTab === 'target' && (
        <div className="flex flex-col gap-3 rounded-2xl border border-sky-200 bg-sky-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold text-slate-900">
              03 · Optimasi Target — Target saldo & batas harian
            </p>
            <p className="text-[11px] text-slate-600">
              Atur target sisa saldo agar batas pengeluaran harian periode November otomatis menyesuaikan.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="target-saldo-input" className="text-xs font-semibold text-slate-700">
              Target Saldo (Rp):
            </label>
            <input
              id="target-saldo-input"
              type="number"
              min={0}
              step={50000}
              value={targetBalance}
              onChange={(e) => setTargetBalance(Number(e.target.value))}
              className="w-40 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 tabular-nums focus:border-sky-500 focus:outline-none"
            />
            <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-900 tabular-nums">
              Batas Harian: ~{formatRupiah(targetOptimization.avgDailyLimit)}/hari
            </span>
          </div>
        </div>
      )}

      {/* Panel Kontrol Khusus Tab 04 (Dasbor Adaptif) */}
      {activeTab === 'dynamic' && (
        <div className="flex flex-col gap-3 rounded-2xl border border-sky-200 bg-sky-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold text-slate-900">
              04 · Dasbor Adaptif — Penyesuaian anggaran dinamis
            </p>
            <p className="text-[11px] text-slate-600">
              Geser tingkat penyesuaian dinamis untuk mensimulasikan perubahan anggaran antar paruh bulan November.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label htmlFor="dynamic-slider" className="text-xs font-semibold text-slate-700">
              Penyesuaian:
            </label>
            <input
              id="dynamic-slider"
              type="range"
              min={5}
              max={40}
              step={5}
              value={aggressiveness}
              onChange={(e) => setAggressiveness(Number(e.target.value))}
              className="w-36 accent-sky-600"
            />
            <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-900 tabular-nums">
              {aggressiveness}%
            </span>
          </div>
        </div>
      )}

      {!monthlySeries.length && !transactions.length ? (
        <EmptyState
          title="Belum ada data historis"
          description="Catat beberapa transaksi pemasukan dan pengeluaran terlebih dahulu agar sistem dapat menghitung Moving Average."
          actionLabel="Ke Halaman Transaksi"
          onAction={() => onNavigate && onNavigate('transactions')}
        />
      ) : (
        <>
          {/* Ringkasan Hasil Prediksi */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              title="Prediksi Pemasukan (2 Minggu Nov)"
              value={formatRupiah(activeData.firstPeriod.income)}
              changePercent={windowSize}
              changeLabel={activeData.firstPeriod.label}
              icon={TrendingUp}
              accent="emerald"
              positiveIsGood={true}
            />
            <StatCard
              title={
                activeTab === 'target'
                  ? 'Batas Pengeluaran Aman (2 Minggu Nov)'
                  : 'Prediksi Pengeluaran (2 Minggu Nov)'
              }
              value={formatRupiah(activeData.firstPeriod.expense)}
              changePercent={windowSize}
              changeLabel={activeData.firstPeriod.label}
              icon={TrendingDown}
              accent="rose"
              positiveIsGood={false}
            />
            <StatCard
              title="Proyeksi Arus Kas (2 Minggu Nov)"
              value={formatRupiah(activeData.firstPeriod.cashflow)}
              changePercent={windowSize}
              changeLabel="selisih 2 minggu pertama"
              icon={Wallet}
              accent="navy"
              positiveIsGood={activeData.firstPeriod.cashflow >= 0}
            />
          </section>

          {/* Grafik Perbandingan 2 Mingguan November */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-6">
            <div className="mb-4">
              <h3 className="text-base font-bold text-slate-900">{chartTitle}</h3>
              <p className="text-xs text-slate-500">{chartSubtitle}</p>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={activeData.rows}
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
                    tickFormatter={(v) =>
                      `${(Number(v || 0) / 1000000).toFixed(1).replace(/\.0$/, '')}jt`
                    }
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
              <p className="text-xs leading-relaxed text-slate-600">{explanationText}</p>

              <div className="mt-4 space-y-1.5 rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs">
                <p className="font-bold text-slate-800">
                  Rincian 2 Minggu Pertama ({activeData.firstPeriod.label}):
                </p>
                <div className="flex justify-between">
                  <span className="text-slate-500">Prediksi Pemasukan:</span>
                  <span className="font-semibold text-emerald-600 tabular-nums">
                    {formatRupiah(activeData.firstPeriod.income)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Prediksi Pengeluaran:</span>
                  <span className="font-semibold text-rose-600 tabular-nums">
                    {formatRupiah(activeData.firstPeriod.expense)}
                  </span>
                </div>
                {activeTab === 'target' && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Estimasi Batas Harian:</span>
                    <span className="font-semibold text-sky-700 tabular-nums">
                      {formatRupiah(activeData.firstPeriod.dailyLimit)}/hari
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-200 pt-1.5">
                  <span className="font-semibold text-slate-700">Prediksi Arus Kas:</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {formatRupiah(activeData.firstPeriod.cashflow)}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] xl:col-span-7">
              <h3 className="mb-3 text-base font-bold text-slate-900">
                Rincian November (Per 2 Minggu)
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
                    {activeData.rows.map((row) => (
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