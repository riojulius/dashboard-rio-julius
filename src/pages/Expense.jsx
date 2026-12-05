import React from 'react';
import { Plus, TrendingDown, Layers, AlertTriangle } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatRupiah } from '../utils/formatters';
import StatCard from '../components/dashboard/StatCard';
import TransactionTable from '../components/transactions/TransactionTable';

export default function Expense({ onOpenAdd, onEditTransaction, onDeleteTransaction }) {
  const { filteredTransactions, categories } = useFinance();

  const expenseTransactions = filteredTransactions.filter((t) => t.type === 'expense');
  const expenseCategories = categories.filter((c) => c.type === 'expense');

  const totalExpense = expenseTransactions.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );
  const avgExpense =
    expenseTransactions.length > 0
      ? Math.round(totalExpense / expenseTransactions.length)
      : 0;

  const topCategoryMap = new Map();
  expenseTransactions.forEach((t) => {
    topCategoryMap.set(t.category, (topCategoryMap.get(t.category) || 0) + Number(t.amount || 0));
  });
  const highestCategory =
    Array.from(topCategoryMap.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Data Pengeluaran</h2>
          <p className="text-xs text-slate-500">
            Kendalikan biaya operasional dan pengeluaran harian berdasarkan kategori.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenAdd('expense', true)}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-rose-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Tambah Pengeluaran
        </button>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Pengeluaran"
          value={formatRupiah(totalExpense)}
          changePercent={-2.8}
          icon={TrendingDown}
          accent="rose"
          positiveIsGood={false}
        />
        <StatCard
          title="Rata-rata per Transaksi"
          value={formatRupiah(avgExpense)}
          changePercent={-1.4}
          icon={Layers}
          accent="navy"
          positiveIsGood={false}
        />
        <StatCard
          title="Kategori Tertinggi"
          value={highestCategory}
          changePercent={100}
          changeLabel="porsi terbesar"
          icon={AlertTriangle}
          accent="indigo"
          positiveIsGood={false}
        />
      </section>

      <TransactionTable
        transactions={expenseTransactions}
        categories={expenseCategories}
        showTypeFilter={false}
        onEdit={onEditTransaction}
        onDelete={onDeleteTransaction}
        onAddNew={() => onOpenAdd('expense', true)}
      />
    </div>
  );
}