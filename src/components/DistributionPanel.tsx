import React from 'react';
import { OrderRecord, SHIRT_SIZES, ShirtSize } from '../data/orders';

interface DistributionPanelProps {
  orders: OrderRecord[];
  activeSize: ShirtSize | '';
  onSelectSize: (size: ShirtSize | '') => void;
}

export const DistributionPanel: React.FC<DistributionPanelProps> = ({
  orders,
  activeSize,
  onSelectSize,
}) => {
  const total = orders.length;
  const shortCount = orders.filter((o) => o.lengan === 'Pendek').length;
  const longCount = total - shortCount;
  const receivedCount = orders.filter((o) => o.status === 'diterima').length;
  const inProcessCount = total - receivedCount;
  const shortPct = total ? Math.round((shortCount / total) * 100) : 0;

  return (
    <section
      id="distribusi"
      aria-label="Ringkasan dan distribusi ukuran"
      className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3"
    >
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Total pesanan kaos
        </div>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-display tabular-nums text-2xl font-bold text-slate-900 dark:text-slate-100">
            {total}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            potong
          </span>
        </div>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-blue-700 transition-[width] duration-300 dark:bg-blue-400"
            style={{ width: `${shortPct}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <span className="tabular-nums">{shortCount} lengan pendek</span>
          <span className="tabular-nums">{longCount} lengan panjang</span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Status penerimaan
        </div>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-display tabular-nums text-2xl font-bold text-slate-900 dark:text-slate-100">
            {receivedCount}
          </span>
          <span className="tabular-nums text-xs font-medium text-slate-500 dark:text-slate-400">
            dari {total} diterima
          </span>
        </div>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-emerald-600 transition-[width] duration-300 dark:bg-emerald-400"
            style={{ width: `${total ? (receivedCount / total) * 100 : 0}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <span className="tabular-nums">{inProcessCount} dalam proses</span>
          <span className="tabular-nums">
            {total ? Math.round((receivedCount / total) * 100) : 0}% selesai
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:col-span-2 lg:col-span-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Distribusi ukuran
          </span>
          {activeSize && (
            <button
              type="button"
              onClick={() => onSelectSize('')}
              className="cursor-pointer text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
            >
              Reset ukuran
            </button>
          )}
        </div>
        <div className="mt-2.5 grid grid-cols-6 gap-1.5">
          {SHIRT_SIZES.map((sz) => {
            const count = orders.filter((o) => o.ukuran === sz).length;
            const isSelected = activeSize === sz;
            return (
              <button
                key={sz}
                type="button"
                onClick={() => onSelectSize(isSelected ? '' : sz)}
                aria-pressed={isSelected}
                className={`flex min-h-[48px] cursor-pointer flex-col items-center justify-center rounded-lg border px-1 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                    : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <span className="text-[11px] font-semibold leading-tight">
                  {sz}
                </span>
                <span
                  className={`font-mono-tabular mt-0.5 text-xs font-medium leading-tight ${
                    isSelected
                      ? 'text-slate-200 dark:text-slate-700'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
