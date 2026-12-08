import React from 'react';
import { Lock } from 'lucide-react';

interface TopBarProps {
  isAdminView: boolean;
  isAuthenticated: boolean;
  onOpenAdmin: () => void;
  onBackToPublic: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  isAdminView,
  isAuthenticated,
  onOpenAdmin,
  onBackToPublic,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0b0f17]/90">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-safe sm:gap-8 sm:px-6">
        <a
          href="#ringkasan"
          onClick={() => {
            if (isAdminView) onBackToPublic();
          }}
          className="font-display shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-lg"
        >
          GreeOne91 · 35th
        </a>

        {!isAdminView ? (
          <nav
            aria-label="Navigasi bagian"
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400 md:flex"
          >
            <a
              href="#ringkasan"
              className="shrink-0 whitespace-nowrap py-1 transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4 dark:hover:text-slate-100"
            >
              Ringkasan
            </a>
            <a
              href="#distribusi"
              className="shrink-0 whitespace-nowrap py-1 transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4 dark:hover:text-slate-100"
            >
              Distribusi
            </a>
            <a
              href="#katalog"
              className="shrink-0 whitespace-nowrap py-1 transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4 dark:hover:text-slate-100"
            >
              Katalog
            </a>
            <a
              href="#daftar-pesanan"
              className="shrink-0 whitespace-nowrap py-1 transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4 dark:hover:text-slate-100"
            >
              Daftar Pesanan
            </a>
          </nav>
        ) : (
          <div className="hidden items-center text-sm font-medium text-slate-500 dark:text-slate-400 md:flex">
            <span>{isAuthenticated ? 'Panel Admin' : 'Login Admin'}</span>
          </div>
        )}

        <div className="flex shrink-0 items-center">
          {isAdminView ? (
            <button
              type="button"
              onClick={onBackToPublic}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 sm:text-sm"
            >
              Halaman Utama
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 sm:text-sm"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Admin</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
