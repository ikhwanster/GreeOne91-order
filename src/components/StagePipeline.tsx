import React from 'react';
import { OrderRecord, OrderStatus, STATUSES } from '../data/orders';

interface StagePipelineProps {
  orders: OrderRecord[];
  activeStatus: OrderStatus | '';
  onSelectStatus: (status: OrderStatus | '') => void;
}

export const StagePipeline: React.FC<StagePipelineProps> = ({
  orders,
  activeStatus,
  onSelectStatus,
}) => {
  const total = orders.length;
  const safeTotal = total || 1;

  return (
    <section
      aria-label="Tahap pesanan"
      className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="grid grid-cols-2 divide-x divide-y divide-slate-200 dark:divide-slate-800 sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0">
        <button
          type="button"
          onClick={() => onSelectStatus('')}
          aria-pressed={activeStatus === ''}
          className={`group flex min-h-[84px] min-w-0 cursor-pointer flex-col justify-between gap-2 p-3.5 text-left transition-colors focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600 sm:p-4 ${
            activeStatus === ''
              ? 'bg-slate-100/90 shadow-[inset_0_-3px_0_0_#1d4ed8] dark:bg-slate-800/80 dark:shadow-[inset_0_-3px_0_0_#60a5fa]'
              : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
          }`}
        >
          <span className="truncate text-xs font-medium text-slate-600 dark:text-slate-400">
            Semua tahap
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-display tabular-nums text-2xl font-bold leading-none text-slate-900 dark:text-slate-100 sm:text-[28px]">
              {total}
            </span>
            <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
              100%
            </span>
          </div>
          <span className="block h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <span className="block h-full w-full rounded-full bg-slate-500 dark:bg-slate-400" />
          </span>
        </button>

        {STATUSES.map((st) => {
          const count = orders.filter((o) => o.status === st.key).length;
          const pct = Math.round((count / safeTotal) * 100);
          const isActive = activeStatus === st.key;

          return (
            <button
              key={st.key}
              type="button"
              onClick={() => onSelectStatus(isActive ? '' : st.key)}
              aria-pressed={isActive}
              className={`group flex min-h-[84px] min-w-0 cursor-pointer flex-col justify-between gap-2 p-3.5 text-left transition-colors focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600 sm:p-4 ${
                isActive
                  ? 'bg-slate-100/90 shadow-[inset_0_-3px_0_0_#1d4ed8] dark:bg-slate-800/80 dark:shadow-[inset_0_-3px_0_0_#60a5fa]'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <span className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 rounded-full ${st.dotClass}`}
                />
                <span className="truncate">{st.label}</span>
              </span>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display tabular-nums text-2xl font-bold leading-none text-slate-900 dark:text-slate-100 sm:text-[28px]">
                  {count}
                </span>
                <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                  {pct}%
                </span>
              </div>
              <span className="block h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <span
                  className={`block h-full rounded-full transition-[width] duration-300 ${st.barClass}`}
                  style={{ width: `${(count / safeTotal) * 100}%` }}
                />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
