import React, { useState } from 'react';
import { RotateCcw, Trash2, Save, CheckCircle2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';

export default function Settings() {
  const { profile, setProfile, resetToDefaultData, clearAllData } = useFinance();
  const [name, setName] = useState(profile.name || '');
  const [role, setRole] = useState(profile.role || '');
  const [statusMsg, setStatusMsg] = useState('');

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfile({
      ...profile,
      name: name.trim() || 'Pengguna',
      role: role.trim() || 'Personal Finance',
    });
    setStatusMsg('Profil berhasil diperbarui.');
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleResetDefault = () => {
    resetToDefaultData();
    setStatusMsg('Data dikembalikan ke data awal simulasi.');
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleClearAll = () => {
    clearAllData();
    setStatusMsg('Semua transaksi telah dihapus dari LocalStorage.');
    setTimeout(() => setStatusMsg(''), 3000);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-6">
        <h2 className="text-base font-bold text-slate-900 mb-1">Profil Pengguna</h2>
        <p className="text-xs text-slate-500 mb-5">
          Sesuaikan nama sapaan dan label akun yang tampil pada header dashboard.
        </p>

        {statusMsg && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {statusMsg}
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Nama Tampilan
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Keterangan Akun
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 cursor-pointer"
          >
            <Save className="h-4 w-4 text-emerald-400" />
            Simpan Profil
          </button>
        </form>
      </div>

      <div className="lg:col-span-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-6 h-fit">
        <h2 className="text-base font-bold text-slate-900 mb-1">
          Manajemen Penyimpanan (LocalStorage)
        </h2>
        <p className="text-xs text-slate-500 mb-5">
          Data transaksi dan kategori disimpan secara lokal di browser Anda.
        </p>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 p-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Pulihkan Data Simulasi Awal
              </p>
              <p className="text-xs text-slate-500">
                Mengembalikan transaksi & kategori bawaan untuk pengujian.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetDefault}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Data
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200/80 bg-rose-50/30 p-4">
            <div>
              <p className="text-sm font-semibold text-rose-900">
                Hapus Seluruh Transaksi
              </p>
              <p className="text-xs text-rose-600/80">
                Mengosongkan daftar transaksi untuk mulai dari nol.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Kosongkan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}