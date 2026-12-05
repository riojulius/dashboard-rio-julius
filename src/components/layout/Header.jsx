import React, { useState } from 'react';
import {
  Menu,
  Bell,
  Calendar,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

const PERIOD_OPTIONS = [
  { value: 'october', label: `Oktober ${CURRENT_YEAR}` },
  { value: 'november', label: `November ${CURRENT_YEAR}` },
];

export default function Header({
  pageTitle,
  pageSubtitle,
  userName = 'Rio Julius',
  userRole = 'Personal Finance',
  periodFilter,
  onPeriodChange,
  onOpenMobileMenu,
  notifications = [],
}) {
  const [notifOpen, setNotifOpen] = useState(false);

  const initials = userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Kiri: Tombol Menu Mobile + Judul & Sapaan */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Buka navigasi"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              {pageTitle}
            </h1>
            <p className="truncate text-xs text-slate-500 sm:text-sm">
              {pageSubtitle ||
                `Halo, ${userName}! Selamat datang kembali di ringkasan finansial Anda.`}
            </p>
          </div>
        </div>

        {/* Kanan: Filter Periode + Notifikasi + Profil */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Filter Periode Laporan */}
          <div className="relative flex items-center">
            <Calendar className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
            <select
              value={periodFilter}
              onChange={(e) => onPeriodChange(e.target.value)}
              aria-label="Filter periode laporan"
              className="h-10 appearance-none rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-8 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-white focus:border-emerald-500 focus:bg-white focus:outline-none sm:text-sm cursor-pointer"
            >
              {PERIOD_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 h-4 w-4 text-slate-400" />
          </div>

          {/* Notifikasi */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Notifikasi"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              <Bell className="h-[18px] w-[18px]" />
              {notifications.length > 0 && (
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
              )}
            </button>

            {notifOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setNotifOpen(false)}
                />
                <div className="absolute right-0 z-20 mt-2 w-80 max-w-[90vw] rounded-2xl border border-slate-200 bg-white p-3 shadow-lg">
                  <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Notifikasi Sistem
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-600">
                      {notifications.length} Info
                    </span>
                  </div>

                  {notifications.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-500">
                      Belum ada notifikasi baru.
                    </div>
                  ) : (
                    <div className="max-h-60 space-y-2 overflow-y-auto">
                      {notifications.map((notif, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-2.5 text-xs"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                          <div>
                            <p className="font-semibold text-slate-800">
                              {notif.title}
                            </p>
                            <p className="text-slate-500">{notif.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Profil Pengguna */}
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/90 bg-white py-1.5 pl-1.5 pr-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] text-xs font-bold text-emerald-400">
              {initials || 'RJ'}
            </div>
            <div className="hidden text-left leading-tight sm:block">
              <p className="text-xs font-semibold text-slate-900">{userName}</p>
              <p className="text-[11px] text-slate-500">{userRole}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}