import React, { useMemo } from 'react';
import { Wallet, QrCode, CreditCard } from 'lucide-react';
import { formatRupiah } from '../../utils/formatters';

function getMethodStyle(method) {
  const key = String(method || '').toLowerCase();
  if (key.includes('qris')) {
    return {
      label: 'QRIS',
      hex: '#0ea5e9',
      barClass: 'bg-sky-500',
      icon: QrCode,
    };
  }
  if (key.includes('cash') || key.includes('tunai')) {
    return {
      label: 'Cash',
      hex: '#f59e0b',
      barClass: 'bg-amber-500',
      icon: Wallet,
    };
  }
  return {
    label: method || 'Lainnya',
    hex: '#10b981',
    barClass: 'bg-emerald-500',
    icon: CreditCard,
  };
}

export default function PaymentMethodComparison({ items = [] }) {
  const stats = useMemo(() => {
    const total = items.reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const cashEntry = items.find((item) => {
      const m = String(item.method || '').toLowerCase();
      return m.includes('cash') || m.includes('tunai');
    });
    const qrisEntry = items.find((item) =>
      String(item.method || '').toLowerCase().includes('qris')
    );

    const cashAmount = Number(cashEntry?.amount || 0);
    const qrisAmount = Number(qrisEntry?.amount || 0);
    const cashPercent = total > 0 ? (cashAmount / total) * 100 : 0;
    const qrisPercent = total > 0 ? (qrisAmount / total) * 100 : 0;

    const enriched = items.map((item) => {
      const amt = Number(item.amount || 0);
      const pct = total > 0 ? (amt / total) * 100 : 0;
      return {
        ...item,
        amount: amt,
        percent: pct,
        percentLabel: pct.toFixed(1),
        style: getMethodStyle(item.method),
      };
    });

    // Hitung panjang stroke untuk diagram donut Cash vs QRIS
    const radius = 36;
    const circumference = 2 * Math.PI * radius;
    const qrisDash = (qrisPercent / 100) * circumference;
    const cashDash = (cashPercent / 100) * circumference;

    return {
      total,
      cashAmount,
      qrisAmount,
      cashPercent,
      qrisPercent,
      cashPercentLabel: cashPercent.toFixed(1),
      qrisPercentLabel: qrisPercent.toFixed(1),
      enriched,
      radius,
      circumference,
      qrisDash,
      cashDash,
    };
  }, [items]);

  if (!stats.enriched.length) return null;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Diagram Perbandingan Statistik (Cash vs QRIS)
          </h3>
          <p className="text-xs text-slate-500">
            Visualisasi proporsi nominal transaksi Cash dan QRIS pada periode terpilih.
          </p>
        </div>
        <span className="text-xs font-bold text-slate-700 tabular-nums">
          Total: {formatRupiah(stats.total)}
        </span>
      </div>

      {/* Diagram Donut + Ringkasan Nominal */}
      <div className="mb-5 grid grid-cols-1 items-center gap-5 rounded-xl border border-slate-100 bg-slate-50/60 p-4 md:grid-cols-12">
        <div className="flex flex-col items-center justify-center md:col-span-4">
          <div className="relative flex h-28 w-28 items-center justify-center">
            <svg viewBox="0 0 96 96" className="h-28 w-28 -rotate-90">
              <circle
                cx="48"
                cy="48"
                r={stats.radius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="12"
              />
              {/* Segmen QRIS */}
              <circle
                cx="48"
                cy="48"
                r={stats.radius}
                fill="none"
                stroke="#0ea5e9"
                strokeWidth="12"
                strokeDasharray={`${stats.qrisDash} ${stats.circumference}`}
                strokeDashoffset={0}
              />
              {/* Segmen Cash */}
              <circle
                cx="48"
                cy="48"
                r={stats.radius}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="12"
                strokeDasharray={`${stats.cashDash} ${stats.circumference}`}
                strokeDashoffset={-stats.qrisDash}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                QRIS
              </span>
              <span className="text-sm font-bold text-sky-700 tabular-nums">
                {stats.qrisPercentLabel}%
              </span>
            </div>
          </div>
          <span className="mt-1.5 text-[11px] font-medium text-slate-500">
            Diagram Proporsi Cash & QRIS
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-8">
          <div className="rounded-xl border border-amber-200/80 bg-white p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-amber-900">
                <Wallet className="h-4 w-4 text-amber-500" />
                Cash
              </span>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 tabular-nums">
                {stats.cashPercentLabel}%
              </span>
            </div>
            <p className="mt-1.5 text-base font-bold text-slate-900 tabular-nums">
              {formatRupiah(stats.cashAmount)}
            </p>
          </div>

          <div className="rounded-xl border border-sky-200/80 bg-white p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-sky-900">
                <QrCode className="h-4 w-4 text-sky-500" />
                QRIS
              </span>
              <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-bold text-sky-800 tabular-nums">
                {stats.qrisPercentLabel}%
              </span>
            </div>
            <p className="mt-1.5 text-base font-bold text-slate-900 tabular-nums">
              {formatRupiah(stats.qrisAmount)}
            </p>
          </div>

          {/* Diagram Batang Proporsi Langsung Cash vs QRIS */}
          <div className="sm:col-span-2">
            <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-600 tabular-nums">
              <span>Cash: {stats.cashPercentLabel}%</span>
              <span>QRIS: {stats.qrisPercentLabel}%</span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="bg-amber-500 transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, stats.cashPercent))}%` }}
                title={`Cash: ${stats.cashPercentLabel}%`}
              />
              <div
                className="bg-sky-500 transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, stats.qrisPercent))}%` }}
                title={`QRIS: ${stats.qrisPercentLabel}%`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Rincian Batang Tiap Jenis Transaksi */}
      <div className="space-y-3">
        {stats.enriched.map((row) => {
          const IconComp = row.style.icon;
          return (
            <div key={row.method} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                  <IconComp className="h-3.5 w-3.5 text-slate-500" />
                  {row.method}
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatRupiah(row.amount)}{' '}
                  <span className="text-slate-500">({row.percentLabel}%)</span>
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${row.style.barClass}`}
                  style={{ width: `${Math.min(100, Math.max(0, row.percent))}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}