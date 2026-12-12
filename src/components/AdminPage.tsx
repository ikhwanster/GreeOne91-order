import React, { useEffect, useMemo, useState } from 'react';
import {
  Cloud,
  CloudOff,
  Download,
  Eye,
  EyeOff,
  Film,
  LogOut,
  RotateCcw,
  Search,
  Upload,
  X,
} from 'lucide-react';
import {
  DEFAULT_DP_ENTRIES,
  DEFAULT_PRODUCT_VIDEO,
  DpEntry,
  OrderRecord,
  OrderStatus,
  PAYMENT_STATUSES,
  PaymentStatus,
  SHIPPING_STATUSES,
  STATUSES,
  ShippingStatus,
  SortMode,
  TRANSFER_METHODS,
  TransferMethod,
  formatRupiah,
  getCategoryMeta,
  getOrderPrice,
  getPaymentMeta,
  getShippingMeta,
  getStatusMeta,
  sortOrders,
} from '../data/orders';

export interface AdminOrderPatch {
  status?: OrderStatus;
  pembayaran?: PaymentStatus;
  pengiriman?: ShippingStatus;
  transfer?: TransferMethod;
  catatanTransfer?: string;
}

interface AdminPageProps {
  isAuthenticated: boolean;
  isCloudConnected: boolean;
  cloudEmail: string | null;
  cloudAuthError: string | null;
  isSavingCloud: boolean;
  onLogin: (username: string, password: string) => boolean;
  onConnectGoogleAdmin: () => void;
  onConnectGoogleRedirect: () => void;
  onLogout: () => void;
  onBackToPublic: () => void;
  orders: OrderRecord[];
  pendingPatches: Record<string, AdminOrderPatch>;
  onPatchOrder: (id: string, patch: AdminOrderPatch) => void;
  onBulkPatchOrders: (ids: string[], patch: AdminOrderPatch) => void;
  onSavePending: () => void;
  onCancelPending: () => void;
  onExportCsv: (filtered: OrderRecord[]) => void;
  onCopyJson: () => void;
  onResetData: () => void;
  videoUrl: string;
  onChangeVideoUrl: (url: string) => void;
  dpEntries: DpEntry[];
  onSaveDpEntries: (entries: DpEntry[]) => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({
  isAuthenticated,
  isCloudConnected,
  cloudEmail,
  cloudAuthError,
  isSavingCloud,
  onLogin,
  onConnectGoogleAdmin,
  onConnectGoogleRedirect,
  onLogout,
  onBackToPublic,
  orders,
  pendingPatches,
  onPatchOrder,
  onBulkPatchOrders,
  onSavePending,
  onCancelPending,
  onExportCsv,
  onCopyJson,
  onResetData,
  videoUrl,
  onChangeVideoUrl,
  dpEntries,
  onSaveDpEntries,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
  const [paymentFilter, setPaymentFilter] = useState<PaymentStatus | ''>('');
  const [shippingFilter, setShippingFilter] = useState<ShippingStatus | ''>('');
  const [transferFilter, setTransferFilter] = useState<
    TransferMethod | 'sudah' | ''
  >('');
  const [sortMode, setSortMode] = useState<SortMode>('no-asc');
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [confirmReset, setConfirmReset] = useState(false);

  const [showVideoSettings, setShowVideoSettings] = useState(false);
  const [draftVideoUrl, setDraftVideoUrl] = useState(videoUrl);
  const [showDpEditor, setShowDpEditor] = useState(false);
  const [draftDpEntries, setDraftDpEntries] = useState<DpEntry[]>(dpEntries);

  useEffect(() => {
    setDraftVideoUrl(videoUrl);
  }, [videoUrl]);

  useEffect(() => {
    setDraftDpEntries(dpEntries);
  }, [dpEntries]);

  const getEffectiveOrder = (order: OrderRecord): OrderRecord => {
    const patch = pendingPatches[order.id];
    if (!patch) return order;
    return {
      ...order,
      status: patch.status ?? order.status,
      pembayaran: patch.pembayaran ?? order.pembayaran,
      pengiriman: patch.pengiriman ?? order.pengiriman,
      transfer: patch.transfer ?? order.transfer,
      catatanTransfer:
        patch.catatanTransfer !== undefined
          ? patch.catatanTransfer
          : order.catatanTransfer,
    };
  };

  const effectiveOrders = useMemo(
    () => orders.map(getEffectiveOrder),
    [orders, pendingPatches]
  );

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = effectiveOrders.filter((order) => {
      if (q) {
        const matchName = order.nama.toLowerCase().includes(q);
        const matchNo = String(order.no).includes(q.replace('#', ''));
        const matchNote = (order.catatanTransfer ?? '')
          .toLowerCase()
          .includes(q);
        if (!matchName && !matchNo && !matchNote) return false;
      }
      if (statusFilter && order.status !== statusFilter) return false;
      if (paymentFilter && order.pembayaran !== paymentFilter) return false;
      if (shippingFilter && order.pengiriman !== shippingFilter) return false;
      if (transferFilter === 'sudah' && order.transfer === 'belum') {
        return false;
      }
      if (
        transferFilter &&
        transferFilter !== 'sudah' &&
        order.transfer !== transferFilter
      ) {
        return false;
      }
      return true;
    });
    return sortOrders(list, sortMode);
  }, [
    effectiveOrders,
    search,
    statusFilter,
    paymentFilter,
    shippingFilter,
    transferFilter,
    sortMode,
  ]);

  const pendingCount = useMemo(() => {
    return Object.keys(pendingPatches).filter((id) => {
      const orig = orders.find((o) => o.id === id);
      const patch = pendingPatches[id];
      if (!orig || !patch) return false;
      return (
        (patch.status !== undefined && patch.status !== orig.status) ||
        (patch.pembayaran !== undefined &&
          patch.pembayaran !== orig.pembayaran) ||
        (patch.pengiriman !== undefined &&
          patch.pengiriman !== orig.pengiriman) ||
        (patch.transfer !== undefined && patch.transfer !== orig.transfer) ||
        (patch.catatanTransfer !== undefined &&
          patch.catatanTransfer !== (orig.catatanTransfer ?? ''))
      );
    }).length;
  }, [orders, pendingPatches]);

  const selectedList = useMemo(
    () => Object.keys(selectedIds).filter((id) => selectedIds[id]),
    [selectedIds]
  );

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onLogin(username, password);
    if (!ok) {
      setLoginError('Username atau password tidak sesuai.');
      return;
    }
    setLoginError('');
    setPassword('');
  };

  const isSafeVideoUrl = (value: string): boolean => {
    if (value.startsWith('/')) return true;
    try {
      const parsed = new URL(value);
      return (
        parsed.protocol === 'https:' ||
        parsed.protocol === 'http:' ||
        parsed.protocol === 'blob:'
      );
    } catch {
      return false;
    }
  };

  if (!isAuthenticated) {
    return (
      <main className="mx-auto max-w-md px-safe py-10 sm:px-6 sm:py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Masuk Halaman Admin
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Kelola status produksi, status pembayaran, dan metode transfer
            pesanan GreeOne91 Edisi 35th.
          </p>

          <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-user"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Username
              </label>
              <input
                id="admin-user"
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (loginError) setLoginError('');
                }}
                autoComplete="username"
                required
                placeholder="Masukkan username admin"
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="admin-pass"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-pass"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (loginError) setLoginError('');
                  }}
                  autoComplete="current-password"
                  required
                  placeholder="Masukkan password admin"
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-3.5 pr-12 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? 'Sembunyikan password'
                      : 'Tampilkan password'
                  }
                  className="absolute right-0 top-0 flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-r-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {loginError && (
              <p
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
              >
                {loginError}
              </p>
            )}

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="submit"
                className="min-h-[44px] w-full cursor-pointer rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400"
              >
                Masuk Admin
              </button>
              <button
                type="button"
                onClick={onBackToPublic}
                className="min-h-[44px] w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Kembali ke Halaman Utama
              </button>
            </div>
          </form>
        </div>
      </main>
    );
  }

  const totalCount = effectiveOrders.length;
  const cashCount = effectiveOrders.filter(
    (o) => o.pembayaran === 'cash'
  ).length;
  const billableCount = totalCount - cashCount;
  const paidOrders = effectiveOrders.filter((o) => o.pembayaran === 'lunas');
  const paidCount = paidOrders.length;
  const paidPendek = paidOrders.filter((o) => o.lengan === 'Pendek');
  const paidPanjang = paidOrders.filter((o) => o.lengan === 'Panjang');
  const totalUangMasuk = paidOrders.reduce(
    (sum, o) => sum + getOrderPrice(o),
    0
  );

  const unpaidOrders = effectiveOrders.filter(
    (o) => o.pembayaran === 'belum' || o.pembayaran === 'dp'
  );
  const dpCount = effectiveOrders.filter((o) => o.pembayaran === 'dp').length;
  const unpaidCount = effectiveOrders.filter(
    (o) => o.pembayaran === 'belum'
  ).length;
  const totalBelumMasuk = unpaidOrders.reduce(
    (sum, o) => sum + getOrderPrice(o),
    0
  );
  const totalEstimasiSemua = effectiveOrders.reduce(
    (sum, o) => sum + getOrderPrice(o),
    0
  );
  const totalDp = dpEntries.reduce((sum, item) => sum + (item.amount || 0), 0);
  const saldoKas = totalUangMasuk - totalDp;
  const transferDoneCount = effectiveOrders.filter(
    (o) => o.pembayaran !== 'cash' && o.transfer !== 'belum'
  ).length;

  const allSelected =
    filteredOrders.length > 0 &&
    filteredOrders.every((o) => selectedIds[o.id]);

  const hasFilters = Boolean(
    search || statusFilter || paymentFilter || shippingFilter || transferFilter
  );

  return (
    <main
      className={`mx-auto max-w-6xl px-safe pt-5 sm:px-6 sm:pt-7 ${
        selectedList.length > 0 || pendingCount > 0 ? 'pb-36' : 'pb-16'
      }`}
    >
      {/* Admin Header */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-balance text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
            Halaman Admin · GreeOne91 Edisi 35
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Rekap uang masuk, status produksi, pembayaran, dan transfer (tanpa
            nilai modal). Harga: Pendek Rp 125.000 · Panjang Rp 135.000.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onExportCsv(filteredOrders)}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            Unduh CSV
          </button>
          <button
            type="button"
            onClick={onCopyJson}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Salin JSON
          </button>
          <button
            type="button"
            onClick={() => setShowVideoSettings((prev) => !prev)}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Film className="h-3.5 w-3.5" />
            Video Produk
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar Admin
          </button>
        </div>
      </div>

      {/* Cloud Sync Connection Banner */}
      <div
        className={`mb-5 flex flex-col justify-between gap-3 rounded-xl border px-4 py-3 sm:flex-row sm:items-center ${
          isCloudConnected
            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200'
            : cloudAuthError
              ? 'border-rose-300 bg-rose-50/80 text-rose-950 dark:border-rose-800/70 dark:bg-rose-950/35 dark:text-rose-200'
              : 'border-amber-300 bg-amber-50/80 text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/35 dark:text-amber-200'
        }`}
      >
        <div className="flex items-start gap-2.5 sm:items-center">
          {isCloudConnected ? (
            <Cloud className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400 sm:mt-0" />
          ) : (
            <CloudOff
              className={`mt-0.5 h-4 w-4 shrink-0 sm:mt-0 ${
                cloudAuthError
                  ? 'text-rose-700 dark:text-rose-400'
                  : 'text-amber-700 dark:text-amber-400'
              }`}
            />
          )}
          <div className="space-y-1 text-xs leading-relaxed">
            {isCloudConnected ? (
              <span>
                <strong>Sinkronisasi Cloud aktif</strong>
                {cloudEmail ? ` (${cloudEmail})` : ''} — Semua perubahan status
                langsung tampil di perangkat lain dan browser incognito.
              </span>
            ) : (
              <>
                <div>
                  <strong>Hubungkan Akun Google Admin</strong> agar perubahan
                  status tersimpan ke server database dan langsung terlihat di
                  perangkat lain maupun browser incognito.
                </div>
                {cloudAuthError && (
                  <div className="font-medium text-rose-800 dark:text-rose-300">
                    {cloudAuthError}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
        {!isCloudConnected && (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onConnectGoogleAdmin}
              className="min-h-[40px] cursor-pointer rounded-lg bg-amber-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-amber-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
            >
              Hubungkan Google Admin
            </button>
            {cloudAuthError && (
              <button
                type="button"
                onClick={onConnectGoogleRedirect}
                className="min-h-[40px] cursor-pointer rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Login Mode Redirect
              </button>
            )}
          </div>
        )}
      </div>

      {/* Video Settings Collapsible Panel */}
      {showVideoSettings && (
        <section className="mb-5 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
              Pengaturan Video Produk
            </h2>
            {videoUrl !== DEFAULT_PRODUCT_VIDEO && (
              <button
                type="button"
                onClick={() => onChangeVideoUrl(DEFAULT_PRODUCT_VIDEO)}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Kembalikan video bawaan
              </button>
            )}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = draftVideoUrl.trim();
              if (!trimmed || !isSafeVideoUrl(trimmed)) return;
              onChangeVideoUrl(trimmed);
            }}
            className="flex flex-col gap-2 sm:flex-row sm:items-center"
          >
            <input
              type="url"
              value={draftVideoUrl}
              onChange={(e) => setDraftVideoUrl(e.target.value)}
              placeholder="Tempel URL video MP4 atau tautan YouTube…"
              aria-label="URL video produk"
              className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 sm:text-sm"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="min-h-[44px] cursor-pointer rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-500 dark:text-slate-950"
              >
                Terapkan URL
              </button>
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
                <Upload className="h-3.5 w-3.5" />
                <span>Unggah MP4</span>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    onChangeVideoUrl(URL.createObjectURL(file));
                  }}
                  className="sr-only"
                />
              </label>
            </div>
          </form>
        </section>
      )}

      {/* Admin Summary Columns (Rekap Total Uang Masuk, DP Produksi, Sisa Kas — tanpa nilai modal) */}
      <section
        aria-label="Rekap uang masuk, DP produksi, sisa kas, dan pembayaran"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
      >
        <button
          type="button"
          onClick={() =>
            setPaymentFilter(paymentFilter === 'lunas' ? '' : 'lunas')
          }
          aria-pressed={paymentFilter === 'lunas'}
          className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
            paymentFilter === 'lunas'
              ? 'border-emerald-600 bg-emerald-50/70 dark:border-emerald-400 dark:bg-emerald-950/35'
              : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/50'
          }`}
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total uang masuk (Lunas)
          </div>
          <div className="font-display tabular-nums mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            {formatRupiah(totalUangMasuk)}
          </div>
          <div className="tabular-nums mt-1 text-xs text-slate-600 dark:text-slate-400">
            {paidPendek.length} pendek · {paidPanjang.length} panjang (
            {paidCount} kaos{cashCount > 0 ? ` · ${cashCount} Cash` : ''})
          </div>
        </button>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              DP Produksi
            </span>
            <button
              type="button"
              onClick={() => setShowDpEditor((prev) => !prev)}
              className="cursor-pointer text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
            >
              {showDpEditor ? 'Tutup rincian' : 'Atur rincian DP'}
            </button>
          </div>
          <div className="font-display tabular-nums mt-1 text-2xl font-bold text-amber-700 dark:text-amber-400">
            {formatRupiah(totalDp)}
          </div>
          <div className="tabular-nums mt-1 text-xs text-slate-500 dark:text-slate-400">
            {dpEntries.map((d) => `${d.label}: ${formatRupiah(d.amount)}`).join(' + ')}
          </div>

          {showDpEditor && (
            <div className="mt-3 space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
              {draftDpEntries.map((entry, idx) => (
                <div key={entry.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={entry.label}
                    onChange={(e) => {
                      const next = [...draftDpEntries];
                      next[idx] = { ...entry, label: e.target.value };
                      setDraftDpEntries(next);
                    }}
                    aria-label={`Label ${entry.label}`}
                    className="min-h-[38px] w-24 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-base font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 sm:text-xs"
                  />
                  <input
                    type="number"
                    min={0}
                    step={50000}
                    value={entry.amount}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      const next = [...draftDpEntries];
                      next[idx] = { ...entry, amount: val };
                      setDraftDpEntries(next);
                    }}
                    aria-label={`Nominal ${entry.label}`}
                    className="font-mono-tabular min-h-[38px] min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 sm:text-xs"
                  />
                  {draftDpEntries.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraftDpEntries(
                          draftDpEntries.filter((item) => item.id !== entry.id)
                        )
                      }
                      aria-label={`Hapus ${entry.label}`}
                      className="flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800 dark:hover:text-rose-400"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (draftDpEntries.length >= 10) return;
                      setDraftDpEntries([
                        ...draftDpEntries,
                        {
                          id: `dp-${Date.now()}`,
                          label: `DP ${draftDpEntries.length + 1}`,
                          amount: 0,
                        },
                      ]);
                    }}
                    className="cursor-pointer text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
                  >
                    + Tambah tahap
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftDpEntries(DEFAULT_DP_ENTRIES);
                      onSaveDpEntries(DEFAULT_DP_ENTRIES);
                    }}
                    className="cursor-pointer text-xs text-slate-500 hover:underline dark:text-slate-400"
                  >
                    Reset 1,8 + 3,5 jt
                  </button>
                </div>
                <button
                  type="button"
                  disabled={isSavingCloud}
                  onClick={() => onSaveDpEntries(draftDpEntries)}
                  className="min-h-[34px] cursor-pointer rounded-lg bg-amber-700 px-3 text-xs font-semibold text-white hover:bg-amber-800 disabled:opacity-50 dark:bg-amber-500 dark:text-slate-950"
                >
                  Simpan DP
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Sisa kas (Uang masuk − DP Produksi)
          </div>
          <div
            className={`font-display tabular-nums mt-1 text-2xl font-bold ${
              saldoKas >= 0
                ? 'text-slate-900 dark:text-slate-100'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {formatRupiah(saldoKas)}
          </div>
          <div className="tabular-nums mt-1 text-xs text-slate-500 dark:text-slate-400">
            {formatRupiah(totalUangMasuk)} − {formatRupiah(totalDp)}
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            setPaymentFilter(paymentFilter === 'belum' ? '' : 'belum')
          }
          aria-pressed={paymentFilter === 'belum'}
          className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
            paymentFilter === 'belum'
              ? 'border-rose-600 bg-rose-50/70 dark:border-rose-400 dark:bg-rose-950/35'
              : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/50'
          }`}
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Sisa belum lunas
          </div>
          <div className="font-display tabular-nums mt-1 text-2xl font-bold text-rose-700 dark:text-rose-400">
            {formatRupiah(totalBelumMasuk)}
          </div>
          <div className="tabular-nums mt-1 text-xs text-slate-500 dark:text-slate-400">
            {unpaidCount} belum bayar · {dpCount} DP
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            setTransferFilter(transferFilter === 'sudah' ? '' : 'sudah')
          }
          aria-pressed={transferFilter === 'sudah'}
          className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
            transferFilter === 'sudah'
              ? 'border-blue-600 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/35'
              : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/50'
          }`}
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Sudah transfer
          </div>
          <div className="font-display tabular-nums mt-1 text-2xl font-bold text-blue-700 dark:text-blue-400">
            {transferDoneCount}{' '}
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              dari {billableCount}
            </span>
          </div>
          <div className="tabular-nums mt-1 text-xs text-slate-500 dark:text-slate-400">
            {billableCount - transferDoneCount} belum transfer
            {cashCount > 0 ? ` · ${cashCount} Cash` : ''}
          </div>
        </button>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total keseluruhan ({billableCount} berbayar
            {cashCount > 0 ? ` · ${cashCount} Cash` : ''})
          </div>
          <div className="font-display tabular-nums mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {formatRupiah(totalEstimasiSemua)}
          </div>
          <div className="tabular-nums mt-1 text-xs text-slate-500 dark:text-slate-400">
            {totalEstimasiSemua > 0
              ? Math.round((totalUangMasuk / totalEstimasiSemua) * 100)
              : 0}
            % uang sudah masuk
          </div>
        </div>
      </section>

      {/* Admin Filters */}
      <div className="mt-5 space-y-2.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama pemesan, nomor, atau catatan transfer…"
              aria-label="Cari di halaman admin"
              className="min-h-[44px] w-full rounded-lg border border-slate-200 bg-white pl-9 pr-11 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 sm:text-sm"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Hapus pencarian"
                className="absolute right-0 top-0 flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-r-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as OrderStatus | '')
              }
              aria-label="Filter status produksi"
              className="min-h-[44px] cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="">Semua produksi</option>
              {STATUSES.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>

            <select
              value={paymentFilter}
              onChange={(e) =>
                setPaymentFilter(e.target.value as PaymentStatus | '')
              }
              aria-label="Filter status pembayaran"
              className="min-h-[44px] cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="">Semua pembayaran</option>
              {PAYMENT_STATUSES.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.label}
                </option>
              ))}
            </select>

            <select
              value={shippingFilter}
              onChange={(e) =>
                setShippingFilter(e.target.value as ShippingStatus | '')
              }
              aria-label="Filter status pengiriman"
              className="min-h-[44px] cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="">Semua pengiriman</option>
              {SHIPPING_STATUSES.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.mobileLabel} (
                  {effectiveOrders.filter((o) => o.pengiriman === s.key).length}
                  )
                </option>
              ))}
            </select>

            <select
              value={transferFilter}
              onChange={(e) =>
                setTransferFilter(
                  e.target.value as TransferMethod | 'sudah' | ''
                )
              }
              aria-label="Filter metode transfer"
              className="min-h-[44px] cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="">Semua transfer</option>
              <option value="sudah">Sudah ada transfer</option>
              {TRANSFER_METHODS.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.label}
                </option>
              ))}
            </select>

            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="Urutkan pesanan"
              className="min-h-[44px] cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="no-asc">Urut: No. 1–72</option>
              <option value="nama-asc">Urut: Nama A–Z</option>
              <option value="ukuran">Urut: Ukuran</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="tabular-nums">
              {filteredOrders.length} dari {orders.length} pesanan ditampilkan
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('');
                  setPaymentFilter('');
                  setShippingFilter('');
                  setTransferFilter('');
                }}
                className="cursor-pointer font-medium text-blue-700 hover:underline dark:text-blue-400"
              >
                Reset filter
              </button>
            )}
          </div>

          <div>
            {confirmReset ? (
              <span className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetData();
                    setConfirmReset(false);
                    setSelectedIds({});
                  }}
                  className="cursor-pointer rounded bg-red-600 px-2.5 py-1 font-semibold text-white hover:bg-red-700"
                >
                  Konfirmasi reset awal
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="cursor-pointer px-2 py-1 text-slate-600 hover:underline dark:text-slate-300"
                >
                  Batal
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="cursor-pointer text-slate-500 hover:text-slate-800 hover:underline dark:text-slate-400 dark:hover:text-slate-200"
              >
                Reset data bawaan
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Admin Table / Mobile Cards */}
      <section className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {filteredOrders.length === 0 ? (
          <div className="px-4 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            Tidak ada pesanan yang cocok dengan filter admin.
          </div>
        ) : (
          <>
            {/* Mobile Admin Cards (< lg) */}
            <div className="divide-y divide-slate-200 dark:divide-slate-800 lg:hidden">
              <div className="flex items-center justify-between bg-slate-50 px-3.5 py-2 dark:bg-slate-800/60">
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={(e) => {
                      const next: Record<string, boolean> = {};
                      if (e.target.checked) {
                        filteredOrders.forEach((o) => {
                          next[o.id] = true;
                        });
                      }
                      setSelectedIds(next);
                    }}
                    className="h-4 w-4 rounded border-slate-300 accent-blue-700 dark:border-slate-600 dark:accent-blue-400"
                  />
                  <span>Pilih semua yang tampil ({filteredOrders.length})</span>
                </label>
              </div>

              {filteredOrders.map((order) => {
                const orig = orders.find((o) => o.id === order.id) ?? order;
                const isChanged =
                  order.status !== orig.status ||
                  order.pembayaran !== orig.pembayaran ||
                  order.pengiriman !== orig.pengiriman ||
                  order.transfer !== orig.transfer ||
                  (order.catatanTransfer ?? '') !==
                    (orig.catatanTransfer ?? '');
                const isSelected = Boolean(selectedIds[order.id]);
                const statusMeta = getStatusMeta(order.status);
                const payMeta = getPaymentMeta(order.pembayaran);
                const shipMeta = getShippingMeta(order.pengiriman);
                const catMeta = getCategoryMeta(order.kategori);

                return (
                  <div
                    key={order.id}
                    className={`space-y-3 p-3.5 sm:p-4 ${
                      isSelected
                        ? 'bg-blue-50/70 dark:bg-blue-950/30'
                        : isChanged
                          ? 'bg-amber-50/40 dark:bg-amber-950/20'
                          : ''
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <label className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() =>
                            setSelectedIds((prev) => ({
                              ...prev,
                              [order.id]: !prev[order.id],
                            }))
                          }
                          aria-label={`Pilih ${order.nama}`}
                          className="h-4 w-4 rounded border-slate-300 accent-blue-700 dark:border-slate-600 dark:accent-blue-400"
                        />
                      </label>

                      <div className="min-w-0 flex-1 pt-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="flex min-w-0 items-baseline gap-2">
                            <span className="font-mono-tabular shrink-0 text-xs font-medium text-slate-500 dark:text-slate-400">
                              {order.no}.
                            </span>
                            <span className="truncate text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                              {order.nama}
                            </span>
                          </div>
                          {isChanged && (
                            <span className="shrink-0 text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                              Diubah
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {catMeta.label} · Lengan {order.lengan} ·{' '}
                          <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-300">
                            {order.ukuran}
                          </span>{' '}
                          ·{' '}
                          <span className="font-mono-tabular font-medium text-slate-700 dark:text-slate-300">
                            {order.pembayaran === 'cash'
                              ? 'Cash (tidak dihitung)'
                              : formatRupiah(getOrderPrice(order))}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Status Produksi
                        </label>
                        <select
                          value={order.status}
                          onChange={(e) =>
                            onPatchOrder(order.id, {
                              status: e.target.value as OrderStatus,
                            })
                          }
                          aria-label={`Status produksi ${order.nama}`}
                          className={`min-h-[42px] w-full cursor-pointer rounded-lg border px-2.5 text-xs font-semibold ${statusMeta.surfaceClass} ${statusMeta.textClass} ${statusMeta.borderClass}`}
                        >
                          {STATUSES.map((s) => (
                            <option key={s.key} value={s.key}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Pembayaran
                        </label>
                        <select
                          value={order.pembayaran}
                          onChange={(e) =>
                            onPatchOrder(order.id, {
                              pembayaran: e.target.value as PaymentStatus,
                            })
                          }
                          aria-label={`Status pembayaran ${order.nama}`}
                          className={`min-h-[42px] w-full cursor-pointer rounded-lg border px-2.5 text-xs font-semibold ${payMeta.surfaceClass} ${payMeta.textClass} ${payMeta.borderClass}`}
                        >
                          {PAYMENT_STATUSES.map((p) => (
                            <option key={p.key} value={p.key}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Pengiriman
                        </label>
                        <select
                          value={order.pengiriman}
                          onChange={(e) =>
                            onPatchOrder(order.id, {
                              pengiriman: e.target.value as ShippingStatus,
                            })
                          }
                          aria-label={`Status pengiriman ${order.nama}`}
                          className={`min-h-[42px] w-full cursor-pointer rounded-lg border px-2.5 text-xs font-semibold ${shipMeta.surfaceClass} ${shipMeta.textClass} ${shipMeta.borderClass}`}
                        >
                          {SHIPPING_STATUSES.map((s) => (
                            <option key={s.key} value={s.key}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Transfer
                        </label>
                        <select
                          value={order.transfer}
                          onChange={(e) =>
                            onPatchOrder(order.id, {
                              transfer: e.target.value as TransferMethod,
                            })
                          }
                          aria-label={`Metode transfer ${order.nama}`}
                          className="min-h-[42px] w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                        >
                          {TRANSFER_METHODS.map((t) => (
                            <option key={t.key} value={t.key}>
                              {t.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <input
                        type="text"
                        value={order.catatanTransfer ?? ''}
                        onChange={(e) =>
                          onPatchOrder(order.id, {
                            catatanTransfer: e.target.value,
                          })
                        }
                        placeholder="Catatan transfer (misal: a.n. pengirim / tanggal)…"
                        aria-label={`Catatan transfer ${order.nama}`}
                        className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 text-base text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-900 sm:text-xs"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Admin Table (>= lg) */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                    <th className="w-12 px-3 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={(e) => {
                          const next: Record<string, boolean> = {};
                          if (e.target.checked) {
                            filteredOrders.forEach((o) => {
                              next[o.id] = true;
                            });
                          }
                          setSelectedIds(next);
                        }}
                        aria-label="Pilih semua pesanan"
                        className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-blue-700 dark:border-slate-600 dark:accent-blue-400"
                      />
                    </th>
                    <th className="w-14 px-3 py-3 font-medium">No.</th>
                    <th className="px-3 py-3 font-medium">Pemesan & Kaos</th>
                    <th className="w-32 px-3 py-3 font-medium">Produksi</th>
                    <th className="w-32 px-3 py-3 font-medium">Pembayaran</th>
                    <th className="w-28 px-3 py-3 font-medium">Pengiriman</th>
                    <th className="w-36 px-3 py-3 font-medium">Transfer</th>
                    <th className="w-48 px-3 py-3 font-medium">
                      Catatan Transfer
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredOrders.map((order) => {
                    const orig =
                      orders.find((o) => o.id === order.id) ?? order;
                    const isChanged =
                      order.status !== orig.status ||
                      order.pembayaran !== orig.pembayaran ||
                      order.pengiriman !== orig.pengiriman ||
                      order.transfer !== orig.transfer ||
                      (order.catatanTransfer ?? '') !==
                        (orig.catatanTransfer ?? '');
                    const isSelected = Boolean(selectedIds[order.id]);
                    const statusMeta = getStatusMeta(order.status);
                    const payMeta = getPaymentMeta(order.pembayaran);
                    const shipMeta = getShippingMeta(order.pengiriman);
                    const catMeta = getCategoryMeta(order.kategori);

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
                        <td className="px-3 py-2 text-center">
                          <label className="inline-flex h-10 w-10 cursor-pointer items-center justify-center">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() =>
                                setSelectedIds((prev) => ({
                                  ...prev,
                                  [order.id]: !prev[order.id],
                                }))
                              }
                              aria-label={`Pilih ${order.nama}`}
                              className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-blue-700 dark:border-slate-600 dark:accent-blue-400"
                            />
                          </label>
                        </td>
                        <td className="font-mono-tabular px-3 py-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                          {order.no}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {order.nama}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {catMeta.label} · {order.lengan} ·{' '}
                            <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-300">
                              {order.ukuran}
                            </span>{' '}
                            ·{' '}
                            <span className="font-mono-tabular font-medium text-slate-700 dark:text-slate-300">
                              {order.pembayaran === 'cash'
                                ? 'Cash (tidak dihitung)'
                                : formatRupiah(getOrderPrice(order))}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              onPatchOrder(order.id, {
                                status: e.target.value as OrderStatus,
                              })
                            }
                            aria-label={`Status produksi ${order.nama}`}
                            className={`min-h-[38px] w-full cursor-pointer rounded-lg border px-2 text-xs font-semibold ${statusMeta.surfaceClass} ${statusMeta.textClass} ${statusMeta.borderClass}`}
                          >
                            {STATUSES.map((s) => (
                              <option key={s.key} value={s.key}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <select
                            value={order.pembayaran}
                            onChange={(e) =>
                              onPatchOrder(order.id, {
                                pembayaran: e.target.value as PaymentStatus,
                              })
                            }
                            aria-label={`Status pembayaran ${order.nama}`}
                            className={`min-h-[38px] w-full cursor-pointer rounded-lg border px-2 text-xs font-semibold ${payMeta.surfaceClass} ${payMeta.textClass} ${payMeta.borderClass}`}
                          >
                            {PAYMENT_STATUSES.map((p) => (
                              <option key={p.key} value={p.key}>
                                {p.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <select
                            value={order.pengiriman}
                            onChange={(e) =>
                              onPatchOrder(order.id, {
                                pengiriman: e.target.value as ShippingStatus,
                              })
                            }
                            aria-label={`Status pengiriman ${order.nama}`}
                            className={`min-h-[38px] w-full cursor-pointer rounded-lg border px-2 text-xs font-semibold ${shipMeta.surfaceClass} ${shipMeta.textClass} ${shipMeta.borderClass}`}
                          >
                            {SHIPPING_STATUSES.map((s) => (
                              <option key={s.key} value={s.key}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <select
                            value={order.transfer}
                            onChange={(e) =>
                              onPatchOrder(order.id, {
                                transfer: e.target.value as TransferMethod,
                              })
                            }
                            aria-label={`Metode transfer ${order.nama}`}
                            className="min-h-[38px] w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                          >
                            {TRANSFER_METHODS.map((t) => (
                              <option key={t.key} value={t.key}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            value={order.catatanTransfer ?? ''}
                            onChange={(e) =>
                              onPatchOrder(order.id, {
                                catatanTransfer: e.target.value,
                              })
                            }
                            placeholder="a.n. pengirim / tgl…"
                            aria-label={`Catatan transfer ${order.nama}`}
                            className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* Floating Admin Batch & Save Bar */}
      {(selectedList.length > 0 || pendingCount > 0) && (
        <div className="pb-safe px-safe pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center pt-2">
          <div className="pointer-events-auto flex max-w-full flex-wrap items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-white shadow-2xl dark:border-slate-300 dark:bg-slate-100 dark:text-slate-900">
            {selectedList.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="tabular-nums pr-1 text-xs font-semibold">
                  {selectedList.length} dipilih:
                </span>
                <select
                  defaultValue=""
                  aria-label="Ubah status produksi massal"
                  onChange={(e) => {
                    if (!e.target.value) return;
                    onBulkPatchOrders(selectedList, {
                      status: e.target.value as OrderStatus,
                    });
                    setSelectedIds({});
                    e.target.value = '';
                  }}
                  className="min-h-[36px] cursor-pointer rounded-lg border border-white/25 bg-slate-800 px-2 text-xs font-medium text-white dark:border-slate-900/20 dark:bg-white dark:text-slate-900"
                >
                  <option value="">Set Produksi…</option>
                  {STATUSES.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>

                <select
                  defaultValue=""
                  aria-label="Ubah status pembayaran massal"
                  onChange={(e) => {
                    if (!e.target.value) return;
                    onBulkPatchOrders(selectedList, {
                      pembayaran: e.target.value as PaymentStatus,
                    });
                    setSelectedIds({});
                    e.target.value = '';
                  }}
                  className="min-h-[36px] cursor-pointer rounded-lg border border-white/25 bg-slate-800 px-2 text-xs font-medium text-white dark:border-slate-900/20 dark:bg-white dark:text-slate-900"
                >
                  <option value="">Set Pembayaran…</option>
                  {PAYMENT_STATUSES.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.label}
                    </option>
                  ))}
                </select>

                <select
                  defaultValue=""
                  aria-label="Ubah status pengiriman massal"
                  onChange={(e) => {
                    if (!e.target.value) return;
                    onBulkPatchOrders(selectedList, {
                      pengiriman: e.target.value as ShippingStatus,
                    });
                    setSelectedIds({});
                    e.target.value = '';
                  }}
                  className="min-h-[36px] cursor-pointer rounded-lg border border-white/25 bg-slate-800 px-2 text-xs font-medium text-white dark:border-slate-900/20 dark:bg-white dark:text-slate-900"
                >
                  <option value="">Set Pengiriman…</option>
                  {SHIPPING_STATUSES.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>

                <select
                  defaultValue=""
                  aria-label="Ubah transfer massal"
                  onChange={(e) => {
                    if (!e.target.value) return;
                    onBulkPatchOrders(selectedList, {
                      transfer: e.target.value as TransferMethod,
                    });
                    setSelectedIds({});
                    e.target.value = '';
                  }}
                  className="min-h-[36px] cursor-pointer rounded-lg border border-white/25 bg-slate-800 px-2 text-xs font-medium text-white dark:border-slate-900/20 dark:bg-white dark:text-slate-900"
                >
                  <option value="">Set Transfer…</option>
                  {TRANSFER_METHODS.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setSelectedIds({})}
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
                  disabled={isSavingCloud}
                  onClick={onSavePending}
                  className="min-h-[36px] cursor-pointer rounded-lg bg-white px-3.5 text-xs font-semibold text-slate-900 transition-opacity hover:opacity-90 disabled:opacity-50 dark:bg-slate-900 dark:text-white"
                >
                  {isSavingCloud
                    ? 'Menyimpan ke Cloud…'
                    : isCloudConnected
                      ? 'Simpan perubahan'
                      : 'Hubungkan Google & Simpan'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
};
