import React from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import {
  CATEGORIES,
  OrderCategory,
  OrderRecord,
  PAYMENT_STATUSES,
  PaymentStatus,
  SHIPPING_STATUSES,
  ShippingStatus,
  SleeveType,
  SortMode,
} from '../data/orders';

interface FilterToolbarProps {
  orders: OrderRecord[];
  search: string;
  onSearchChange: (value: string) => void;
  sleeve: SleeveType | '';
  onSleeveChange: (value: SleeveType | '') => void;
  payment: PaymentStatus | '';
  onPaymentChange: (value: PaymentStatus | '') => void;
  shipping: ShippingStatus | '';
  onShippingChange: (value: ShippingStatus | '') => void;
  category: OrderCategory | '';
  onCategoryChange: (value: OrderCategory | '') => void;
  sort: SortMode;
  onSortChange: (value: SortMode) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export const FilterToolbar: React.FC<FilterToolbarProps> = ({
  orders,
  search,
  onSearchChange,
  sleeve,
  onSleeveChange,
  payment,
  onPaymentChange,
  shipping,
  onShippingChange,
  category,
  onCategoryChange,
  sort,
  onSortChange,
  hasActiveFilters,
  onResetFilters,
}) => {
  return (
    <div className="mt-6 space-y-3" id="daftar-pesanan">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama pemesan atau nomor urut…"
            aria-label="Cari nama pemesan atau nomor urut"
            autoComplete="off"
            className="min-h-[44px] w-full rounded-lg border border-slate-200 bg-white pl-9 pr-11 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-400 sm:text-sm"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Hapus pencarian"
              className="absolute right-0 top-0 flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-r-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">
          <select
            value={payment}
            onChange={(e) =>
              onPaymentChange(e.target.value as PaymentStatus | '')
            }
            aria-label="Filter status pembayaran"
            className="min-h-[44px] cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-400"
          >
            <option value="">Semua pembayaran</option>
            {PAYMENT_STATUSES.map((p) => {
              const count = orders.filter((o) => o.pembayaran === p.key).length;
              return (
                <option key={p.key} value={p.key}>
                  {p.label} ({count})
                </option>
              );
            })}
          </select>

          <select
            value={shipping}
            onChange={(e) =>
              onShippingChange(e.target.value as ShippingStatus | '')
            }
            aria-label="Filter status pengiriman"
            className="min-h-[44px] cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-400"
          >
            <option value="">Semua pengiriman</option>
            {SHIPPING_STATUSES.map((s) => {
              const count = orders.filter((o) => o.pengiriman === s.key).length;
              return (
                <option key={s.key} value={s.key}>
                  {s.mobileLabel} ({count})
                </option>
              );
            })}
          </select>

          <select
            value={sleeve}
            onChange={(e) => onSleeveChange(e.target.value as SleeveType | '')}
            aria-label="Filter lengan"
            className="min-h-[44px] cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-400"
          >
            <option value="">Semua lengan</option>
            <option value="Pendek">Lengan pendek</option>
            <option value="Panjang">Lengan panjang</option>
          </select>

          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortMode)}
            aria-label="Urutkan pesanan"
            className="min-h-[44px] cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-400"
          >
            <option value="no-asc">Urut: No. 1–72</option>
            <option value="nama-asc">Urut: Nama A–Z</option>
            <option value="ukuran">Urut: Ukuran (S–3XL)</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Filter kategori sablon"
          className="no-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto py-0.5"
        >
          <button
            type="button"
            onClick={() => onCategoryChange('')}
            aria-pressed={category === ''}
            className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors sm:text-sm ${
              category === ''
                ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            Semua kategori
          </button>

          {CATEGORIES.map((cat) => {
            const count = orders.filter((o) => o.kategori === cat.key).length;
            const active = category === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                title={cat.description}
                onClick={() => onCategoryChange(active ? '' : cat.key)}
                aria-pressed={active}
                className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors sm:text-sm ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`font-mono-tabular text-xs ${
                    active
                      ? 'text-slate-300 dark:text-slate-600'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset filter
          </button>
        )}
      </div>
    </div>
  );
};
