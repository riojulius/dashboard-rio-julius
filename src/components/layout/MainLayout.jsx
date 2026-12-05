import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

export default function MainLayout({
  children,
  activePage,
  onSelectPage,
  pageTitle,
  userName,
  userRole,
  periodFilter,
  onPeriodChange,
  notifications = [],
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <div className="flex min-h-screen">
        {/* Sidebar Desktop & Drawer Mobile */}
        <Sidebar
          activePage={activePage}
          onSelectPage={onSelectPage}
          isCollapsed={isCollapsed}
          onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Area Konten Utama */}
        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            pageTitle={pageTitle}
            userName={userName}
            userRole={userRole}
            periodFilter={periodFilter}
            onPeriodChange={onPeriodChange}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            notifications={notifications}
          />

          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}