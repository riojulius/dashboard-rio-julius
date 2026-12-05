import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ReceiptText,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatRupiah, formatTanggalIndonesia } from '../utils/formatters';
import StatCard from '../components/dashboard/StatCard';
import CashflowChart from '../components/dashboard/CashflowChart';
import CategoryChart from '../components/dashboard/CategoryChart';
import BalanceChart from '../components/dashboard/BalanceChart';
import EmptyState from '../components/ui/EmptyState';

export default function Overview({ onNavigate, onOpenNewTransaction }) {
  const {
    summary,
    monthlySeries,
    expenseByCategory,
    filteredTransactions,
  } = useFinance();

  const recentTransactions = filteredTransactions.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Baris 1: 4 Kartu Statistik */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Pemasukan"
          value={formatRupiah(summary.totalIncome)}
          changePercent={summary.incomeChange}
          icon={TrendingUp}
          accent="emerald"
          positiveIsGood={true}
        />
        <StatCard
          title="Total Pengeluaran"
          value={formatRupiah(summary.totalExpense)}
          changePercent={summary.expenseChange}
          icon={TrendingDown}
          accent="rose"
          positiveIsGood={false}
        />
        <StatCard
          title="Saldo Akhir"
          value={formatRupiah(summary.netBalance)}
          changePercent={summary.balanceChange}
          icon={Wallet}
          accent="navy"
          positiveIsGood={true}
        />
        <StatCard
          title="Total Transaksi"
          value={`${summary.totalCount} Transaksi`}
          changePercent={summary.countChange}
          icon={ReceiptText}
          accent="indigo"
          positiveIsGood={true}
        />
      </section>

      {/* Baris 2: Grafik Utama (7 kolom) & Kategori (5 kolom) */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <CashflowChart data={monthlySeries} />
        </div>
        <div className="xl:col-span-5">
          <CategoryChart data={expenseByCategory} />
        </div>
      </section>

      {/* Baris 3: Grafik Perkembangan Saldo & Aktivitas Terbaru */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <BalanceChart />
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-6 xl:col-span-6">
          <div>
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Transaksi Terbaru
                </h2>
                <p className="text-xs text-slate-500">
                  5 aktivitas keuangan terakhir pada periode ini
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('transactions')}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
              >
                Lihat Semua
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {recentTransactions.length === 0 ? (
              <EmptyState
                title="Belum ada transaksi"
                actionLabel="Catat Transaksi"
                onAction={onOpenNewTransaction}
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {recentTransactions.map((trx) => {
                  const isIncome = trx.type === 'income';
                  return (
                    <div
                      key={trx.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {trx.title}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {trx.category} • {formatTanggalIndonesia(trx.date)}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 text-sm font-bold tabular-nums ${
                          isIncome ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {isIncome ? '+' : '-'} {formatRupiah(trx.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 rounded-xl bg-slate-900 px-4 py-3 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <Sparkles className="h-4 w-4 shrink-0 text-emerald-400" />
              <p className="truncate text-xs text-slate-200">
                Ingin melihat proyeksi arus kas bulan depan dengan Moving Average?
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('prediction')}
              className="shrink-0 cursor-pointer rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Buka Prediksi
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}