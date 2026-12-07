import React from 'react';
import { OrderStatus, STATUSES } from '../data/orders';

interface BulkActionBarProps {
  visible: boolean;
  selectedCount: number;
  pendingCount: number;
  onBulkStatus: (status: OrderStatus) => void;
  onClearSelection: () => void;
  onCancelPending: () => void;
  onSavePending: () => void;
}

export const BulkActionBar: React.FC<BulkActionBarProps> = ({
  visible,
  selectedCount,
  pendingCount,
  onBulkStatus,
  onClearSelection,
  onCancelPending,
  onSavePending,
}) => {
  if (!visible) return null;

  return (
    <div className="pb-safe px-safe pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center pt-2">
      <div className="pointer-events-auto flex max-w-full flex-wrap items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-white shadow-2xl dark:border-slate-300 dark:bg-slate-100 dark:text-slate-900">
        {selectedCount > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="tabular-nums pr-1 text-xs font-semibold">
              {selectedCount} dipilih:
            </span>
            {STATUSES.map((st) => (
              <button
                key={st.key}
                type="button"
                onClick={() => onBulkStatus(st.key)}
                className="min-h-[36px] cursor-pointer rounded-lg border border-white/20 px-2.5 text-xs font-medium transition-colors hover:bg-white/15 dark:border-slate-900/20 dark:hover:bg-slate-900/10"
              >
                {st.label}
              </button>
            ))}
            <button
              type="button"
              onClick={onClearSelection}
              className="min-h-[36px] cursor-pointer rounded-lg px-2 text-xs text-slate-300 hover:text-white dark:text-slate-600 dark:hover:text-slate-900"
            >
              Batal pilih
            </button>
          </div>
        )}

        {pendingCount > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="tabular-nums text-xs font-semibold">
              {pendingCount} perubahan belum disimpan
            </span>
            <button
              type="button"
              onClick={onCancelPending}
              className="min-h-[36px] cursor-pointer rounded-lg px-2.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white dark:text-slate-600 dark:hover:bg-slate-900/10 dark:hover:text-slate-900"
            >
              Batalkan
            </button>
            <button
              type="button"
              onClick={onSavePending}
              className="min-h-[36px] cursor-pointer rounded-lg bg-white px-3.5 text-xs font-semibold text-slate-900 transition-opacity hover:opacity-90 dark:bg-slate-900 dark:text-white"
            >
              Simpan perubahan
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
