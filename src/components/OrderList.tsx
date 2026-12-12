import React from 'react';
import { ChevronRight } from 'lucide-react';
import {
  OrderRecord,
  OrderStatus,
  STATUSES,
  getCategoryMeta,
  getPaymentMeta,
  getShippingMeta,
  getStatusMeta,
} from '../data/orders';

interface OrderListProps {
  orders: OrderRecord[];
  totalCount: number;
  canEdit: boolean;
  selectedIds: Record<string, boolean>;
  pendingStatuses: Record<string, OrderStatus>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: (checked: boolean) => void;
  onStageChange: (id: string, status: OrderStatus) => void;
  onOpenDetail: (order: OrderRecord) => void;
  onResetFilters: () => void;
}

export const OrderList: React.FC<OrderListProps> = ({
  orders,
  totalCount,
  canEdit,
  selectedIds,
  pendingStatuses,
  onToggleSelect,
  onToggleSelectAll,
  onStageChange,
  onOpenDetail,
  onResetFilters,
}) => {
  if (totalCount === 0) {
    return (
      <section className="mt-3 rounded-xl border border-slate-200 bg-white px-4 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Belum ada data pesanan yang tercatat.
        </p>
      </section>
    );
  }

  if (orders.length === 0) {
    return (
      <section className="mt-3 rounded-xl border border-slate-200 bg-white px-4 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
          Tidak ada pesanan yang cocok dengan filter saat ini.
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Coba ubah kata kunci pencarian, tahap, kategori, atau ukuran kaos.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          Reset semua filter
        </button>
      </section>
    );
  }

  const allSelected = orders.every((o) => selectedIds[o.id]);

  return (
    <section
      aria-live="polite"
      aria-label="Daftar pesanan"
      className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Mobile / Smartphone List (< md) */}
      <div className="divide-y divide-slate-200 dark:divide-slate-800 md:hidden">
        {canEdit && (
          <div className="flex items-center justify-between bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={(e) => onToggleSelectAll(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-blue-700 dark:border-slate-600 dark:accent-blue-400"
              />
              <span>Pilih semua yang tampil ({orders.length})</span>
            </label>
          </div>
        )}

        {orders.map((order) => {
          const currentStatus = pendingStatuses[order.id] ?? order.status;
          const isChanged = currentStatus !== order.status;
          const isSelected = Boolean(selectedIds[order.id]);
          const statusMeta = getStatusMeta(currentStatus);
          const paymentMeta = getPaymentMeta(order.pembayaran);
          const shippingMeta = getShippingMeta(order.pengiriman);
          const categoryMeta = getCategoryMeta(order.kategori);

          return (
            <div
              key={order.id}
              className={`flex flex-col transition-colors ${
                isSelected
                  ? 'bg-blue-50/70 dark:bg-blue-950/30'
                  : isChanged
                    ? 'bg-amber-50/40 dark:bg-amber-950/20'
                    : ''
              }`}
            >
              <div className="flex items-stretch">
                {canEdit && (
                  <label className="flex w-11 shrink-0 cursor-pointer items-center justify-center pl-1">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect(order.id)}
                      aria-label={`Pilih pesanan ${order.nama}`}
                      className="h-4 w-4 rounded border-slate-300 accent-blue-700 dark:border-slate-600 dark:accent-blue-400"
                    />
                  </label>
                )}

                <button
                  type="button"
                  onClick={() => onOpenDetail(order)}
                  className={`flex min-h-[68px] min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 py-3 text-left transition-colors active:bg-slate-100/80 dark:active:bg-slate-800/60 ${
                    canEdit ? 'pr-3.5 pl-1' : 'px-4'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono-tabular shrink-0 text-xs font-medium text-slate-500 dark:text-slate-400">
                        {order.no}.
                      </span>
                      <span className="truncate text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                        {order.nama}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span>{categoryMeta.label}</span>
                      <span aria-hidden="true">·</span>
                      <span>Lengan {order.lengan}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-300">
                        {order.ukuran}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {!canEdit && (
                      <div className="flex flex-col items-end gap-1">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${statusMeta.surfaceClass} ${statusMeta.textClass} ${statusMeta.borderClass}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`}
                          />
                          {statusMeta.label}
                        </span>
                        <div className="flex flex-wrap items-center justify-end gap-1">
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${paymentMeta.surfaceClass} ${paymentMeta.textClass} ${paymentMeta.borderClass}`}
                          >
                            {paymentMeta.label}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${shippingMeta.surfaceClass} ${shippingMeta.textClass} ${shippingMeta.borderClass}`}
                          >
                            {shippingMeta.mobileLabel}
                          </span>
                        </div>
                      </div>
                    )}
                    <ChevronRight
                      aria-hidden="true"
                      className="h-4 w-4 text-slate-400 dark:text-slate-500"
                    />
                  </div>
                </button>
              </div>

              {canEdit && (
                <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-3.5 py-2 dark:border-slate-800/70">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {isChanged ? 'Belum disimpan' : 'Tahap saat ini'}
                  </span>
                  <select
                    value={currentStatus}
                    onChange={(e) =>
                      onStageChange(order.id, e.target.value as OrderStatus)
                    }
                    aria-label={`Ubah status ${order.nama}`}
                    className={`min-h-[40px] cursor-pointer rounded-lg border px-2.5 text-xs font-semibold focus:outline-none ${statusMeta.surfaceClass} ${statusMeta.textClass} ${statusMeta.borderClass}`}
                  >
                    {STATUSES.map((st) => (
                      <option key={st.key} value={st.key}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Tablet & Desktop Table (>= md) */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
              {canEdit && (
                <th className="w-12 px-3 py-3 text-center">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={(e) => onToggleSelectAll(e.target.checked)}
                    aria-label="Pilih semua pesanan yang tampil"
                    className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-blue-700 dark:border-slate-600 dark:accent-blue-400"
                  />
                </th>
              )}
              <th className="w-16 px-4 py-3 font-medium">No.</th>
              <th className="px-4 py-3 font-medium">Pemesan & Sablon</th>
              <th className="w-32 px-4 py-3 font-medium">Lengan</th>
              <th className="w-24 px-4 py-3 font-medium">Ukuran</th>
              <th className="w-40 px-4 py-3 font-medium">Status</th>
              <th className="w-36 px-4 py-3 font-medium">Pembayaran</th>
              <th className="w-28 px-4 py-3 font-medium">Pengiriman</th>
              <th className="w-16 px-4 py-3 text-right font-medium">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {orders.map((order) => {
              const currentStatus = pendingStatuses[order.id] ?? order.status;
              const isChanged = currentStatus !== order.status;
              const isSelected = Boolean(selectedIds[order.id]);
              const statusMeta = getStatusMeta(currentStatus);
              const paymentMeta = getPaymentMeta(order.pembayaran);
              const shippingMeta = getShippingMeta(order.pengiriman);
              const categoryMeta = getCategoryMeta(order.kategori);

              return (
                <tr
                  key={order.id}
                  className={`transition-colors ${
                    isSelected
                      ? 'bg-blue-50/70 dark:bg-blue-950/30'
                      : isChanged
                        ? 'bg-amber-50/40 dark:bg-amber-950/20'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                  }`}
                >
                  {canEdit && (
                    <td className="px-3 py-2 text-center">
                      <label className="inline-flex h-10 w-10 cursor-pointer items-center justify-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleSelect(order.id)}
                          aria-label={`Pilih ${order.nama}`}
                          className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-blue-700 dark:border-slate-600 dark:accent-blue-400"
                        />
                      </label>
                    </td>
                  )}
                  <td className="font-mono-tabular px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {order.no}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(order)}
                      className="cursor-pointer text-left hover:underline"
                    >
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {order.nama}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {categoryMeta.label} · {categoryMeta.description}
                      </div>
                    </button>
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                    {order.lengan}
                  </td>
                  <td className="font-mono-tabular px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                    {order.ukuran}
                  </td>
                  <td className="px-4 py-2.5">
                    {canEdit ? (
                      <select
                        value={currentStatus}
                        onChange={(e) =>
                          onStageChange(order.id, e.target.value as OrderStatus)
                        }
                        aria-label={`Status ${order.nama}`}
                        className={`min-h-[38px] w-full cursor-pointer rounded-lg border px-2.5 text-xs font-semibold focus:outline-none ${statusMeta.surfaceClass} ${statusMeta.textClass} ${statusMeta.borderClass}`}
                      >
                        {STATUSES.map((st) => (
                          <option key={st.key} value={st.key}>
                            {st.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${statusMeta.surfaceClass} ${statusMeta.textClass} ${statusMeta.borderClass}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`}
                        />
                        {statusMeta.label}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${paymentMeta.surfaceClass} ${paymentMeta.textClass} ${paymentMeta.borderClass}`}
                    >
                      {paymentMeta.label}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${shippingMeta.surfaceClass} ${shippingMeta.textClass} ${shippingMeta.borderClass}`}
                    >
                      {shippingMeta.label}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(order)}
                      aria-label={`Lihat detail pesanan ${order.nama}`}
                      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
