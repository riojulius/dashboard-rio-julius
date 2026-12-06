import React, { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatRupiah } from '../../utils/formatters';

const PAYMENT_METHODS = ['QRIS', 'Cash', 'Transfer Bank'];

function getTodayInputDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function TransactionModal({
  isOpen,
  onClose,
  initialTransaction = null,
  defaultType = 'expense',
  lockType = false,
}) {
  const { categories, addTransaction, updateTransaction } = useFinance();

  const [type, setType] = useState(defaultType);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('QRIS');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayInputDate());
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});

  const availableCategories = categories.filter((c) => c.type === type);

  useEffect(() => {
    if (!isOpen) return;

    setErrors({});

    if (initialTransaction) {
      const trxType = initialTransaction.type || 'expense';
      setType(trxType);
      setTitle(initialTransaction.title || '');
      setCategory(initialTransaction.category || '');
      setPaymentMethod(initialTransaction.paymentMethod || 'QRIS');
      setAmount(String(initialTransaction.amount ?? ''));
      setDate(
        initialTransaction.date
          ? initialTransaction.date.slice(0, 10)
          : getTodayInputDate()
      );
      setNotes(initialTransaction.notes || '');
    } else {
      const nextType = defaultType || 'expense';
      const firstCat =
        categories.find((c) => c.type === nextType)?.name || '';
      setType(nextType);
      setTitle('');
      setCategory(firstCat);
      setPaymentMethod('QRIS');
      setAmount('');
      setDate(getTodayInputDate());
      setNotes('');
    }
  }, [isOpen, initialTransaction, defaultType, categories]);

  // Pastikan kategori sinkron ketika jenis pemasukan/pengeluaran diganti
  const handleTypeChange = (nextType) => {
    if (lockType) return;
    setType(nextType);
    const matching = categories.filter((c) => c.type === nextType);
    setCategory(matching[0]?.name || '');
    setErrors((prev) => ({ ...prev, category: undefined }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!title.trim()) {
      nextErrors.title = 'Nama transaksi wajib diisi.';
    } else if (title.trim().length < 2) {
      nextErrors.title = 'Nama transaksi minimal 2 karakter.';
    }

    const numericAmount = Number(amount);
    if (!amount || Number.isNaN(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Nominal harus lebih besar dari Rp 0.';
    }

    if (!category) {
      nextErrors.category = 'Pilih kategori transaksi terlebih dahulu.';
    }

    if (!paymentMethod) {
      nextErrors.paymentMethod = 'Pilih metode pembayaran terlebih dahulu.';
    }

    if (!date) {
      nextErrors.date = 'Tanggal transaksi wajib diisi.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      type,
      title: title.trim(),
      category,
      paymentMethod,
      amount: Number(amount),
      date,
      notes: notes.trim(),
    };

    if (initialTransaction) {
      updateTransaction(initialTransaction.id, payload);
    } else {
      addTransaction(payload);
    }

    onClose();
  };

  if (!isOpen) return null;

  const parsedPreview = Number(amount) > 0 ? formatRupiah(Number(amount)) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {initialTransaction ? 'Edit Transaksi' : 'Tambah Transaksi Baru'}
            </h2>
            <p className="text-xs text-slate-500">
              {initialTransaction
                ? 'Perbarui detail transaksi yang sudah tercatat.'
                : 'Catat arus kas masuk atau keluar dengan rapi.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Pilihan Jenis Transaksi */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Jenis Transaksi
            </label>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                disabled={lockType}
                onClick={() => handleTypeChange('income')}
                className={`rounded-lg py-2 text-xs font-bold transition ${
                  type === 'income'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                } ${lockType ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                Pemasukan (+)
              </button>
              <button
                type="button"
                disabled={lockType}
                onClick={() => handleTypeChange('expense')}
                className={`rounded-lg py-2 text-xs font-bold transition ${
                  type === 'expense'
                    ? 'bg-rose-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                } ${lockType ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                Pengeluaran (-)
              </button>
            </div>
          </div>

          {/* Nama Transaksi */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Nama Transaksi <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder={
                type === 'income'
                  ? 'Contoh: Uang Jajan atau Proyek Freelance'
                  : 'Contoh: Jajan, Ngopi, Makan'
              }
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none ${
                errors.title
                  ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                  : 'border-slate-200 bg-white focus:border-emerald-500'
              }`}
            />
            {errors.title && (
              <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.title}
              </p>
            )}
          </div>

          {/* Nominal & Tanggal */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Nominal (IDR) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                step="any"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
                }}
                placeholder="Contoh: 250000"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:outline-none ${
                  errors.amount
                    ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                    : 'border-slate-200 bg-white focus:border-emerald-500'
                }`}
              />
              {parsedPreview && !errors.amount && (
                <p className="mt-1 text-xs font-semibold text-slate-500 tabular-nums">
                  {parsedPreview}
                </p>
              )}
              {errors.amount && (
                <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.amount}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Tanggal <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                }}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none ${
                  errors.date
                    ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                    : 'border-slate-200 bg-white focus:border-emerald-500'
                }`}
              />
              {errors.date && (
                <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.date}
                </p>
              )}
            </div>
          </div>

          {/* Kategori & Metode Pembayaran */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Kategori <span className="text-rose-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  if (errors.category) setErrors((prev) => ({ ...prev, category: undefined }));
                }}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none cursor-pointer ${
                  errors.category
                    ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                    : 'border-slate-200 bg-white focus:border-emerald-500'
                }`}
              >
                <option value="">-- Pilih Kategori --</option>
                {availableCategories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.category}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Jenis Pembayaran (Cash / QRIS) <span className="text-rose-500">*</span>
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => {
                  setPaymentMethod(e.target.value);
                  if (errors.paymentMethod) {
                    setErrors((prev) => ({ ...prev, paymentMethod: undefined }));
                  }
                }}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none cursor-pointer ${
                  errors.paymentMethod
                    ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                    : 'border-slate-200 bg-white focus:border-emerald-500'
                }`}
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
              {errors.paymentMethod && (
                <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.paymentMethod}
                </p>
              )}
            </div>
          </div>

          {/* Keterangan */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Keterangan (Opsional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Catatan tambahan terkait transaksi..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* Tombol Aksi */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#0F172A] px-5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 cursor-pointer"
            >
              {initialTransaction ? 'Simpan Perubahan' : 'Simpan Transaksi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}