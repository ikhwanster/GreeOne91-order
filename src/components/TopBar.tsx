import React from 'react';

interface TopBarProps {
  canEdit: boolean;
  onToggleEdit: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ canEdit, onToggleEdit }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0b0f17]/90">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-safe sm:gap-8 sm:px-6">
        <a
          href="#ringkasan"
          className="font-display shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-lg"
        >
          GreeOne91 · 35th
        </a>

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

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onToggleEdit}
            aria-pressed={canEdit}
            className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:text-sm ${
              canEdit
                ? 'bg-blue-700 text-white hover:bg-blue-800 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400'
                : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {canEdit ? 'Selesai Kelola' : 'Kelola Status'}
          </button>
        </div>
      </div>
    </header>
  );
};
