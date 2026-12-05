import React from 'react';
import { Plus } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import TransactionTable from '../components/transactions/TransactionTable';

export default function Transactions({ onOpenAdd, onEditTransaction, onDeleteTransaction }) {
  const { filteredTransactions, categories } = useFinance();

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
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 cursor-pointer"
        >
          <Plus className="h-4 w-4 text-emerald-400" />
          Tambah Transaksi
        </button>
      </div>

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