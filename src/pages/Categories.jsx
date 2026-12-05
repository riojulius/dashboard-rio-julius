import React, { useState } from 'react';
import { Plus, Trash2, Tags } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatRupiah } from '../utils/formatters';

export default function Categories() {
  const { categories, transactions, addCategory, deleteCategory } = useFinance();
  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [color, setColor] = useState('#F43F5E');
  const [error, setError] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Nama kategori wajib diisi.');
      return;
    }
    const exists = categories.some(
      (c) => c.name.toLowerCase() === name.trim().toLowerCase() && c.type === type
    );
    if (exists) {
      setError('Kategori dengan nama dan jenis tersebut sudah ada.');
      return;
    }
    addCategory({ name, type, color });
    setName('');
    setError('');
  };

  const getCategoryStats = (catName) => {
    const matching = transactions.filter((t) => t.category === catName);
    const total = matching.reduce((sum, t) => sum + Number(t.amount || 0), 0);
    return { count: matching.length, total };
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Form Tambah Kategori */}
      <div className="lg:col-span-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] h-fit">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-emerald-400">
            <Tags className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Kategori Baru</h2>
            <p className="text-xs text-slate-500">Kelompokkan pemasukan & pengeluaran</p>
          </div>
        </div>

        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Nama Kategori
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="Contoh: Kesehatan atau Bonus"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
            {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Jenis Kategori
            </label>
            <select
              value={type}
              onChange={(e) => {
                const nextType = e.target.value;
                setType(nextType);
                setColor(nextType === 'income' ? '#10B981' : '#F43F5E');
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none cursor-pointer"
            >
              <option value="expense">Pengeluaran</option>
              <option value="income">Pemasukan</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Warna Label
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
              />
              <span className="text-xs font-medium text-slate-600">{color}</span>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 cursor-pointer"
          >
            <Plus className="h-4 w-4 text-emerald-400" />
            Simpan Kategori
          </button>
        </form>
      </div>

      {/* Daftar Kategori */}
      <div className="lg:col-span-8 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">
            Daftar Kategori ({categories.length})
          </h2>
          <p className="text-xs text-slate-500">
            Ringkasan nilai transaksi per kategori di seluruh riwayat
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {categories.map((cat) => {
            const stats = getCategoryStats(cat.name);
            return (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 p-3.5 transition hover:border-slate-300"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {cat.name}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {cat.type === 'income' ? 'Pemasukan' : 'Pengeluaran'} •{' '}
                      {stats.count} trx • {formatRupiah(stats.total)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => deleteCategory(cat.id)}
                  title="Hapus kategori"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}