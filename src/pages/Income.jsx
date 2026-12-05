import React from 'react';
import { Plus, TrendingUp, Layers, Award } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatRupiah } from '../utils/formatters';
import StatCard from '../components/dashboard/StatCard';
import TransactionTable from '../components/transactions/TransactionTable';

export default function Income({ onOpenAdd, onEditTransaction, onDeleteTransaction }) {
  const { filteredTransactions, categories } = useFinance();

  const incomeTransactions = filteredTransactions.filter((t) => t.type === 'income');
  const incomeCategories = categories.filter((c) => c.type === 'income');

  const totalIncome = incomeTransactions.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );
  const avgIncome =
    incomeTransactions.length > 0
      ? Math.round(totalIncome / incomeTransactions.length)
      : 0;

  const topCategoryMap = new Map();
  incomeTransactions.forEach((t) => {
    topCategoryMap.set(t.category, (topCategoryMap.get(t.category) || 0) + Number(t.amount || 0));
  });
  const topCategory =
    Array.from(topCategoryMap.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Data Pemasukan</h2>
          <p className="text-xs text-slate-500">
            Pantau seluruh sumber pemasukan dan rata-rata arus masuk Anda.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenAdd('income', true)}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Tambah Pemasukan
        </button>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Pemasukan"
          value={formatRupiah(totalIncome)}
          changePercent={6.2}
          icon={TrendingUp}
          accent="emerald"
          positiveIsGood={true}
        />
        <StatCard
          title="Rata-rata per Transaksi"
          value={formatRupiah(avgIncome)}
          changePercent={3.1}
          icon={Layers}
          accent="navy"
          positiveIsGood={true}
        />
        <StatCard
          title="Kategori Terbesar"
          value={topCategory}
          changePercent={100}
          changeLabel="sumber utama"
          icon={Award}
          accent="indigo"
          positiveIsGood={true}
        />
      </section>

      <TransactionTable
        transactions={incomeTransactions}
        categories={incomeCategories}
        showTypeFilter={false}
        onEdit={onEditTransaction}
        onDelete={onDeleteTransaction}
        onAddNew={() => onOpenAdd('income', true)}
      />
    </div>
  );
}