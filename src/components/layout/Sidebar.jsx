import React from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  Tags,
  FileSpreadsheet,
  LineChart,
  Settings,
  ChevronLeft,
  ChevronRight,
  Wallet,
  X,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'income', label: 'Pemasukan', icon: TrendingUp },
  { id: 'expense', label: 'Pengeluaran', icon: TrendingDown },
  { id: 'transactions', label: 'Transaksi', icon: ArrowLeftRight },
  { id: 'categories', label: 'Kategori', icon: Tags },
  { id: 'reports', label: 'Laporan Keuangan', icon: FileSpreadsheet },
  { id: 'prediction', label: 'Prediksi Keuangan', icon: LineChart },
  { id: 'settings', label: 'Pengaturan', icon: Settings },
];

export default function Sidebar({
  activePage,
  onSelectPage,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  brandName = 'Mata Kuliah',
}) {
  const renderNavContent = (isMobile = false) => (
    <div className="flex h-full flex-col justify-between bg-[#0F172A] text-slate-300 select-none">
      {/* Bagian Atas: Logo & Tombol Collapse */}
      <div>
        <div
          className={`flex h-16 items-center border-b border-slate-800/90 px-4 ${
            collapsed && !isMobile ? 'justify-center' : 'justify-between'
          }`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Wallet className="h-5 w-5" />
            </div>
            {(!collapsed || isMobile) && (
              <div className="min-w-0">
                <span className="block truncate text-base font-bold tracking-tight text-white">
                  {brandName}
                </span>
                <span className="block truncate text-[11px] font-medium text-slate-400">
                  Kecerdasan Bisnis
                </span>
              </div>
            )}
          </div>

          {!isMobile && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={collapsed ? 'Perbesar Sidebar' : 'Perkecil Sidebar'}
              className="hidden lg:flex h-7 w-7 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/70 text-slate-400 transition hover:border-slate-700 hover:text-white cursor-pointer"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}

          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup menu"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Daftar Menu */}
        <nav className="space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            const hideLabel = collapsed && !isMobile;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectPage(item.id);
                  if (isMobile) onCloseMobile();
                }}
                title={hideLabel ? item.label : undefined}
                className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 cursor-pointer ${
                  hideLabel ? 'justify-center px-0' : ''
                } ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-400 shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-emerald-400" />
                )}
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                    isActive
                      ? 'text-emerald-400'
                      : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                {!hideLabel && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bagian Bawah: Status Penyimpanan Lokal */}
      <div className="border-t border-slate-800/90 p-3">
        <div
          className={`flex items-center gap-2.5 rounded-xl bg-slate-900/80 px-3 py-2.5 ${
            collapsed && !isMobile ? 'justify-center px-0' : ''
          }`}
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-200">
                Mode Real-Time
              </p>
              <p className="truncate text-[11px] text-slate-500">
                Tersimpan otomatis
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Sidebar Desktop */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ease-in-out ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
      </aside>

      {/* Sidebar Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-72 max-w-[82vw]">{renderNavContent(true)}</div>
        </div>
      )}
    </>
  );
}