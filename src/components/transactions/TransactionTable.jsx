import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  ArrowUpDown,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { formatRupiah, formatTanggalIndonesia } from '../../utils/formatters';
import EmptyState from '../ui/EmptyState';

export default function TransactionTable({
  transactions = [],
  categories = [],
  onEdit,
  onDelete,
  onAddNew,
  showTypeFilter = true,
  pageSize = 8,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('date'); // 'date' | 'amount' | 'title'
  const [sortDir, setSortDir] = useState('desc'); // 'asc' | 'desc'
  const [currentPage, setCurrentPage] = useState(1);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    selectedType !== 'all' ||
    startDate !== '' ||
    endDate !== '';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedType('all');
    setStartDate('');
    setEndDate('');
    setCurrentPage(1);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedType, startDate, endDate, sortBy, sortDir]);

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortDir(column === 'title' ? 'asc' : 'desc');
    }
  };

  const processedTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = transactions.filter((trx) => {
      if (showTypeFilter && selectedType !== 'all' && trx.type !== selectedType) {
        return false;
      }
      if (selectedCategory !== 'all' && trx.category !== selectedCategory) {
        return false;
      }
      if (startDate && trx.date < startDate) {
        return false;
      }
      if (endDate && trx.date > endDate) {
        return false;
      }
      if (q) {
        const hay = `${trx.title || ''} ${trx.category || ''} ${trx.notes || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'date') {
        cmp = new Date(a.date) - new Date(b.date);
      } else if (sortBy === 'amount') {
        cmp = Number(a.amount || 0) - Number(b.amount || 0);
      } else if (sortBy === 'title') {
        cmp = String(a.title || '').localeCompare(String(b.title || ''), 'id');
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [
    transactions,
    searchQuery,
    selectedCategory,
    selectedType,
    startDate,
    endDate,
    sortBy,
    sortDir,
    showTypeFilter,
  ]);

  const totalPages = Math.max(1, Math.ceil(processedTransactions.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = processedTransactions.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      {/* Toolbar Pencarian & Filter */}
      <div className="border-b border-slate-100 p-4 sm:p-5 space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Pencarian */}
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama transaksi, kategori, atau keterangan..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-4 text-xs font-medium text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-none sm:text-sm"
            />
          </div>

          {/* Filter Dropdown & Tanggal */}
          <div className="flex flex-wrap items-center gap-2">
            {showTypeFilter && (
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                aria-label="Filter jenis transaksi"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-emerald-500 focus:outline-none cursor-pointer"
              >
                <option value="all">Semua Jenis</option>
                <option value="income">Pemasukan</option>
                <option value="expense">Pengeluaran</option>
              </select>
            )}

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter kategori"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-emerald-500 focus:outline-none cursor-pointer"
            >
              <option value="all">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                aria-label="Dari tanggal"
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-emerald-500 focus:outline-none"
              />
              <span>-</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                aria-label="Sampai tanggal"
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Konten Tabel / Empty State */}
      {paginatedRows.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title="Tidak ada transaksi yang cocok"
            description="Coba ubah kata kunci pencarian atau reset filter untuk menampilkan transaksi lainnya."
            actionLabel={!hasActiveFilters && onAddNew ? 'Tambah Transaksi' : undefined}
            onAction={!hasActiveFilters ? onAddNew : undefined}
          />
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 pl-5 pr-3">
                    <button
                      type="button"
                      onClick={() => handleSort('date')}
                      className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                    >
                      Tanggal
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-3 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleSort('title')}
                      className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                    >
                      Nama Transaksi
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-3 py-3.5">Kategori</th>
                  <th className="px-3 py-3.5">Jenis</th>
                  <th className="px-3 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('amount')}
                      className="ml-auto inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                    >
                      Nominal
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-3 py-3.5">Keterangan</th>
                  <th className="py-3.5 pl-3 pr-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {paginatedRows.map((trx) => {
                  const isIncome = trx.type === 'income';
                  return (
                    <tr
                      key={trx.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="whitespace-nowrap py-3.5 pl-5 pr-3 text-xs font-medium text-slate-600 tabular-nums">
                        {formatTanggalIndonesia(trx.date)}
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-slate-900">
                        <span className="line-clamp-1">{trx.title}</span>
                      </td>
                      <td className="whitespace-nowrap py-3.5 px-3">
                        <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {trx.category}
                        </span>
                      </td>
                      <td className="whitespace-nowrap py-3.5 px-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isIncome
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {isIncome ? 'Pemasukan' : 'Pengeluaran'}
                        </span>
                      </td>
                      <td
                        className={`whitespace-nowrap py-3.5 px-3 text-right font-bold tabular-nums ${
                          isIncome ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {isIncome ? '+' : '-'} {formatRupiah(trx.amount)}
                      </td>
                      <td className="max-w-[220px] py-3.5 px-3 text-xs text-slate-500">
                        <span className="line-clamp-1">
                          {trx.notes || '-'}
                        </span>
                      </td>
                      <td className="whitespace-nowrap py-3.5 pl-3 pr-5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEdit && onEdit(trx)}
                            title="Edit transaksi"
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete && onDelete(trx)}
                            title="Hapus transaksi"
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Footer Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500">
            <span className="tabular-nums">
              Menampilkan {(safePage - 1) * pageSize + 1} -{' '}
              {Math.min(safePage * pageSize, processedTransactions.length)} dari{' '}
              {processedTransactions.length} transaksi
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2 font-semibold text-slate-700 tabular-nums">
                Hal {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}   