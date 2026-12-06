import React from 'react';
import { Plus, CreditCard } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatRupiah } from '../utils/formatters';
import TransactionTable from '../components/transactions/TransactionTable';
import PaymentMethodComparison from '../components/dashboard/PaymentMethodComparison';

export default function Transactions({
  onOpenAdd,
  onEditTransaction,
  onDeleteTransaction,
}) {
  const { filteredTransactions, categories, paymentMethodSummary } = useFinance();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Riwayat & Manajemen Transaksi
          </h2>
          <p className="text-xs text-slate-500">
            Tambah, ubah, cari, saring, dan hapus seluruh transaksi keuangan Anda.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenAdd('expense', false)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4 text-emerald-400" />
          Tambah Transaksi
        </button>
      </div>

      {paymentMethodSummary?.length > 0 && (
        <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <CreditCard className="h-3.5 w-3.5 text-slate-400" />
            Jenis Transaksi:
          </span>
          {paymentMethodSummary.map((item) => (
            <span
              key={item.method}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 tabular-nums"
            >
              {item.method}: {formatRupiah(item.amount)}
            </span>
          ))}
        </div>
      )}

      <PaymentMethodComparison
        transactions={filteredTransactions}
        items={paymentMethodSummary}
      />

      <TransactionTable
        transactions={filteredTransactions}
        categories={categories}
        showTypeFilter={true}
        onEdit={onEditTransaction}
        onDelete={onDeleteTransaction}
        onAddNew={() => onOpenAdd('expense', false)}
      />
    </div>
  );
}