import React, { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import {
  OrderRecord,
  OrderStatus,
  STATUSES,
  formatWibTime,
  getCategoryMeta,
  getOrderProductImage,
  getPaymentMeta,
  getShippingMeta,
  getStatusMeta,
} from '../data/orders';

interface OrderDetailSheetProps {
  order: OrderRecord | null;
  pendingStatus?: OrderStatus;
  canEdit: boolean;
  onClose: () => void;
  onSelectStatus: (id: string, status: OrderStatus) => void;
}

export const OrderDetailSheet: React.FC<OrderDetailSheetProps> = ({
  order,
  pendingStatus,
  canEdit,
  onClose,
  onSelectStatus,
}) => {
  useEffect(() => {
    if (!order) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  const activeStatus = pendingStatus ?? order.status;
  const activeIndex = STATUSES.findIndex((s) => s.key === activeStatus);
  const categoryMeta = getCategoryMeta(order.kategori);
  const statusMeta = getStatusMeta(activeStatus);
  const paymentMeta = getPaymentMeta(order.pembayaran);
  const shippingMeta = getShippingMeta(order.pengiriman);
  const productImage = getOrderProductImage(order);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-order-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="pb-safe max-h-[90vh] w-full overflow-y-auto rounded-t-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:max-w-lg sm:rounded-2xl"
      >
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-700 sm:hidden" />

        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="min-w-0">
            <div className="font-mono-tabular text-xs font-medium text-slate-500 dark:text-slate-400">
              Pesanan No. {order.no}
            </div>
            <h2
              id="detail-order-title"
              className="font-display mt-0.5 truncate text-xl font-bold text-slate-900 dark:text-slate-100"
            >
              {order.nama}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail pesanan"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 px-5 py-4">
          <div className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-800/40">
            <img
              src={productImage.src}
              alt={productImage.alt}
              referrerPolicy="no-referrer"
              className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-1 dark:border-slate-700"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Kaos Edisi 35 Tahun · {categoryMeta.label}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {categoryMeta.description}
              </div>
              {order.diperbarui && (
                <div className="font-mono-tabular mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                  Diperbarui {formatWibTime(order.diperbarui)}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-b border-slate-200 pb-4 dark:border-slate-800 sm:grid-cols-3">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Ukuran
              </div>
              <div className="font-mono-tabular mt-0.5 text-base font-bold text-slate-900 dark:text-slate-100">
                {order.ukuran}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Lengan
              </div>
              <div className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                {order.lengan}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Kategori
              </div>
              <div className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                {categoryMeta.label}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Pembayaran
              </div>
              <div className="mt-1">
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${paymentMeta.surfaceClass} ${paymentMeta.textClass} ${paymentMeta.borderClass}`}
                >
                  {paymentMeta.label}
                </span>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Pengiriman
              </div>
              <div className="mt-1">
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${shippingMeta.surfaceClass} ${shippingMeta.textClass} ${shippingMeta.borderClass}`}
                >
                  {shippingMeta.mobileLabel}
                </span>
              </div>
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Progres tahapan pesanan
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${statusMeta.surfaceClass} ${statusMeta.textClass} ${statusMeta.borderClass}`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`}
                />
                {statusMeta.label}
              </span>
            </div>

            <ol className="space-y-2">
              {STATUSES.map((st, idx) => {
                const isDone = idx < activeIndex;
                const isCurrent = idx === activeIndex;

                return (
                  <li key={st.key}>
                    {canEdit ? (
                      <button
                        type="button"
                        onClick={() => onSelectStatus(order.id, st.key)}
                        className={`flex min-h-[48px] w-full cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                          isCurrent
                            ? 'border-blue-600 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
                            : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            isCurrent
                              ? 'bg-blue-700 text-white dark:bg-blue-400 dark:text-slate-950'
                              : isDone
                                ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950'
                                : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {isDone ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {st.label}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {st.description}
                          </div>
                        </div>
                      </button>
                    ) : (
                      <div
                        className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 ${
                          isCurrent
                            ? 'border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70'
                            : 'border-transparent bg-transparent opacity-65'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            isCurrent
                              ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                              : isDone
                                ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950'
                                : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {isDone ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {st.label}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {st.description}
                          </div>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};
