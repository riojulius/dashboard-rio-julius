import React, { useState, useMemo } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import MainLayout from './components/layout/MainLayout';
import TransactionModal from './components/transactions/TransactionModal';
import { formatRupiah } from './utils/formatters';

import Overview from './pages/Overview';
import Income from './pages/Income';
import Expense from './pages/Expense';
import Transactions from './pages/Transactions';
import Categories from './pages/Categories';
import Reports from './pages/Reports';
import Prediction from './pages/Prediction';
import Settings from './pages/Settings';

const PAGE_META = {
  overview: {
    title: 'Overview Keuangan',
    subtitle: 'Ringkasan arus kas, statistik utama, dan visualisasi keuangan Anda.',
  },
  income: {
    title: 'Pemasukan',
    subtitle: 'Kelola dan pantau seluruh pemasukan berdasarkan kategori dan periode.',
  },
  expense: {
    title: 'Pengeluaran',
    subtitle: 'Pantau alokasi pengeluaran dan kendalikan biaya rutin Anda.',
  },
  transactions: {
    title: 'Riwayat Transaksi',
    subtitle: 'Tambah, ubah, cari, saring, dan hapus seluruh transaksi keuangan.',
  },
  categories: {
    title: 'Kategori',
    subtitle: 'Atur kategori pemasukan dan pengeluaran sesuai kebutuhan Anda.',
  },
  reports: {
    title: 'Laporan Keuangan',
    subtitle: 'Tinjau rekap keuangan dan unduh laporan dalam format CSV atau Excel.',
  },
  prediction: {
    title: 'Prediksi Keuangan',
    subtitle: 'Proyeksi arus kas periode berikutnya menggunakan metode Moving Average.',
  },
  settings: {
    title: 'Pengaturan',
    subtitle: 'Kelola profil pengguna dan data penyimpanan lokal di browser.',
  },
};

function DashboardAppContent() {
  const {
    profile,
    periodFilter,
    setPeriodFilter,
    summary,
    deleteTransaction,
  } = useFinance();

  const [activePage, setActivePage] = useState('overview');

  // State modal Tambah / Edit Transaksi
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [modalDefaultType, setModalDefaultType] = useState('expense');
  const [modalLockType, setModalLockType] = useState(false);

  // State konfirmasi hapus transaksi
  const [transactionToDelete, setTransactionToDelete] = useState(null);

  const openAddModal = (defaultType = 'expense', lockType = false) => {
    setEditingTransaction(null);
    setModalDefaultType(defaultType);
    setModalLockType(lockType);
    setModalOpen(true);
  };

  const openEditModal = (trx) => {
    setEditingTransaction(trx);
    setModalDefaultType(trx.type || 'expense');
    setModalLockType(false);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingTransaction(null);
  };

  const confirmDeleteTransaction = () => {
    if (!transactionToDelete) return;
    deleteTransaction(transactionToDelete.id);
    setTransactionToDelete(null);
  };

  const notifications = useMemo(() => {
    const items = [
      {
        title: 'Saldo Bersih Periode Aktif',
        desc: `Posisi saldo saat ini: ${formatRupiah(summary.netBalance)}.`,
      },
      {
        title: 'Penyimpanan Otomatis Aktif',
        desc: 'Setiap tambah, edit, atau hapus data langsung tersimpan di browser.',
      },
    ];
    return items;
  }, [summary.netBalance]);

  const meta = PAGE_META[activePage] || PAGE_META.overview;

  const renderCurrentPage = () => {
    switch (activePage) {
      case 'overview':
        return (
          <Overview
            onNavigate={setActivePage}
            onOpenNewTransaction={() => openAddModal('expense', false)}
          />
        );
      case 'income':
        return (
          <Income
            onOpenAdd={openAddModal}
            onEditTransaction={openEditModal}
            onDeleteTransaction={(trx) => setTransactionToDelete(trx)}
          />
        );
      case 'expense':
        return (
          <Expense
            onOpenAdd={openAddModal}
            onEditTransaction={openEditModal}
            onDeleteTransaction={(trx) => setTransactionToDelete(trx)}
          />
        );
      case 'transactions':
        return (
          <Transactions
            onOpenAdd={openAddModal}
            onEditTransaction={openEditModal}
            onDeleteTransaction={(trx) => setTransactionToDelete(trx)}
          />
        );
      case 'categories':
        return <Categories />;
      case 'reports':
        return <Reports />;
      case 'prediction':
        return <Prediction onNavigate={setActivePage} />;
      case 'settings':
        return <Settings />;
      default:
        return (
          <Overview
            onNavigate={setActivePage}
            onOpenNewTransaction={() => openAddModal('expense', false)}
          />
        );
    }
  };

  return (
    <>
      <MainLayout
        activePage={activePage}
        onSelectPage={setActivePage}
        pageTitle={meta.title}
        pageSubtitle={`Halo, ${profile.name}! ${meta.subtitle}`}
        userName={profile.name}
        userRole={profile.role}
        periodFilter={periodFilter}
        onPeriodChange={setPeriodFilter}
        notifications={notifications}
      >
        {renderCurrentPage()}
      </MainLayout>

      {/* Modal Tambah & Edit Transaksi */}
      <TransactionModal
        isOpen={modalOpen}
        onClose={closeModal}
        initialTransaction={editingTransaction}
        defaultType={modalDefaultType}
        lockType={modalLockType}
      />

      {/* Modal Konfirmasi Hapus Transaksi */}
      {transactionToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setTransactionToDelete(null)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Hapus Transaksi?
                  </h3>
                  <p className="text-xs text-slate-500">
                    Tindakan ini akan memperbarui saldo dan grafik secara otomatis.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTransactionToDelete(null)}
                aria-label="Tutup dialog"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs border border-slate-100">
              <p className="font-bold text-slate-900">{transactionToDelete.title}</p>
              <p className="mt-0.5 text-slate-500">
                {transactionToDelete.category} •{' '}
                <span className="font-semibold text-slate-800 tabular-nums">
                  {formatRupiah(transactionToDelete.amount)}
                </span>
              </p>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setTransactionToDelete(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDeleteTransaction}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 cursor-pointer"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <FinanceProvider>
      <DashboardAppContent />
    </FinanceProvider>
  );
}