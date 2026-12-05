import React, { useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  TrendingUp,
  TrendingDown,
  Wallet,
  CheckCircle2,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatRupiah, formatTanggalIndonesia } from '../utils/formatters';
import StatCard from '../components/dashboard/StatCard';

function escapeCsvCell(val) {
  const str = String(val ?? '');
  if (str.includes('"') || str.includes(',') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function Reports() {
  const { filteredTransactions, summary, expenseByCategory, periodFilter } =
    useFinance();
  const [exportMessage, setExportMessage] = useState('');

  const triggerDownload = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    const headers = [
      'Tanggal',
      'Nama Transaksi',
      'Kategori',
      'Jenis',
      'Nominal (IDR)',
      'Keterangan',
    ];
    const rows = filteredTransactions.map((trx) => [
      trx.date,
      trx.title,
      trx.category,
      trx.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      Number(trx.amount || 0),
      trx.notes || '',
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(','))
      .join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], {
      type: 'text/csv;charset=utf-8;',
    });
    triggerDownload(blob, `laporan-keuangan-${periodFilter}-${Date.now()}.csv`);
    setExportMessage('Laporan CSV berhasil diunduh.');
    setTimeout(() => setExportMessage(''), 3500);
  };

  const handleExportExcel = () => {
    const tableRows = filteredTransactions
      .map(
        (trx) => `
        <tr>
          <td>${escapeHtml(trx.date)}</td>
          <td>${escapeHtml(trx.title)}</td>
          <td>${escapeHtml(trx.category)}</td>
          <td>${trx.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</td>
          <td>${Number(trx.amount || 0)}</td>
          <td>${escapeHtml(trx.notes || '-')}</td>
        </tr>`
      )
      .join('');

    const htmlDoc = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:x="urn:schemas-microsoft-com:office:excel"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8" /></head>
      <body>
        <h3>Laporan Keuangan (${escapeHtml(periodFilter)})</h3>
        <p>Total Pemasukan: ${summary.totalIncome} | Total Pengeluaran: ${summary.totalExpense} | Saldo Akhir: ${summary.netBalance}</p>
        <table border="1">
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Nama Transaksi</th>
              <th>Kategori</th>
              <th>Jenis</th>
              <th>Nominal (IDR)</th>
              <th>Keterangan</th>
            </tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob([htmlDoc], {
      type: 'application/vnd.ms-excel;charset=utf-8;',
    });
    triggerDownload(blob, `laporan-keuangan-${periodFilter}-${Date.now()}.xls`);
    setExportMessage('Laporan Excel (.xls) berhasil diunduh.');
    setTimeout(() => setExportMessage(''), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar Export */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Laporan Keuangan & Export Data
          </h2>
          <p className="text-xs text-slate-500">
            Unduh rekap transaksi sesuai periode aktif dalam format CSV atau Excel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-4 w-4 text-slate-600" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Export Excel (.xls)
          </button>
        </div>
      </div>

      {exportMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {exportMessage}
        </div>
      )}

      {/* Ringkasan Angka Laporan */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Pemasukan Laporan"
          value={formatRupiah(summary.totalIncome)}
          changePercent={summary.incomeChange}
          icon={TrendingUp}
          accent="emerald"
          positiveIsGood={true}
        />
        <StatCard
          title="Total Pengeluaran Laporan"
          value={formatRupiah(summary.totalExpense)}
          changePercent={summary.expenseChange}
          icon={TrendingDown}
          accent="rose"
          positiveIsGood={false}
        />
        <StatCard
          title="Saldo Bersih Periode"
          value={formatRupiah(summary.netBalance)}
          changePercent={summary.balanceChange}
          icon={Wallet}
          accent="navy"
          positiveIsGood={true}
        />
      </section>

      {/* Rekap Pengeluaran per Kategori & Cuplikan Data */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <h3 className="mb-3 text-base font-bold text-slate-900">
            Rekap Pengeluaran per Kategori
          </h3>
          {expenseByCategory.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              Belum ada data pengeluaran pada periode ini.
            </p>
          ) : (
            <div className="space-y-3">
              {expenseByCategory.map((cat) => (
                <div
                  key={cat.name}
                  className="flex items-center justify-between rounded-xl bg-slate-50/80 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="truncate font-semibold text-slate-800">
                      {cat.name}
                    </span>
                  </div>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {formatRupiah(cat.value)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="xl:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <h3 className="mb-3 text-base font-bold text-slate-900">
            Pratinjau Transaksi Laporan ({filteredTransactions.length} baris)
          </h3>
          <div className="overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-3">Tanggal</th>
                  <th className="py-2.5 px-3">Nama</th>
                  <th className="py-2.5 px-3">Kategori</th>
                  <th className="py-2.5 px-3 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransactions.map((trx) => (
                  <tr key={trx.id}>
                    <td className="py-2.5 px-3 text-slate-600 tabular-nums whitespace-nowrap">
                      {formatTanggalIndonesia(trx.date)}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      {trx.title}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                      {trx.category}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-bold tabular-nums whitespace-nowrap ${
                        trx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {trx.type === 'income' ? '+' : '-'} {formatRupiah(trx.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"');
}