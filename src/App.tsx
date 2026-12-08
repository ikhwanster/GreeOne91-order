import { useEffect, useMemo, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import {
  BATCH_LABEL,
  DEFAULT_DP_ENTRIES,
  DEFAULT_PRODUCT_VIDEO,
  DpEntry,
  INITIAL_UPDATED,
  OrderCategory,
  OrderRecord,
  OrderStatus,
  ShirtSize,
  SleeveType,
  SortMode,
  formatWibTime,
  getInitialOrders,
  ordersToCsv,
  sortOrders,
} from './data/orders';
import { TopBar } from './components/TopBar';
import { StagePipeline } from './components/StagePipeline';
import { DistributionPanel } from './components/DistributionPanel';
import { ProductShowcase } from './components/ProductShowcase';
import { FilterToolbar } from './components/FilterToolbar';
import { OrderList } from './components/OrderList';
import { OrderDetailSheet } from './components/OrderDetailSheet';
import { AdminOrderPatch, AdminPage } from './components/AdminPage';

const STORAGE_ORDERS_KEY = 'greeone91_35th_orders_v4';
const STORAGE_THEME_KEY = 'greeone91_35th_theme_v1';
const STORAGE_VIDEO_KEY = 'greeone91_35th_video_v2';
const STORAGE_DP_KEY = 'greeone91_35th_dp_v1';

const ADMIN_USER = 'Admin';
const ADMIN_PASS = 'Greeone9135';

function normalizeOrderRecords(rawList: unknown[]): OrderRecord[] {
  const fallback = getInitialOrders();
  const byId = new Map<string, Partial<OrderRecord>>();
  rawList.forEach((item) => {
    if (item && typeof item === 'object' && 'id' in item) {
      const rec = item as Partial<OrderRecord>;
      if (typeof rec.id === 'string') {
        byId.set(rec.id, rec);
      }
    }
  });

  return fallback.map((base) => {
    const saved = byId.get(base.id);
    if (!saved) return base;
    return {
      ...base,
      status: saved.status ?? base.status,
      pembayaran: saved.pembayaran ?? base.pembayaran,
      transfer: saved.transfer ?? base.transfer,
      catatanTransfer:
        typeof saved.catatanTransfer === 'string'
          ? saved.catatanTransfer
          : base.catatanTransfer,
      diperbarui:
        typeof saved.diperbarui === 'string'
          ? saved.diperbarui
          : base.diperbarui,
    };
  });
}

function loadSavedOrders(): OrderRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_ORDERS_KEY);
    if (!raw) return getInitialOrders();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return normalizeOrderRecords(parsed);
    }
  } catch {
    // Ignore storage read errors and fall back to default batch data
  }
  return getInitialOrders();
}

function getInitialDarkTheme(): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // Ignore storage errors
  }
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

export default function App() {
  const [orders, setOrders] = useState<OrderRecord[]>(loadSavedOrders);
  const [isDark, setIsDark] = useState<boolean>(getInitialDarkTheme);

  const [isAdminView, setIsAdminView] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
  const [categoryFilter, setCategoryFilter] = useState<OrderCategory | ''>('');
  const [sleeveFilter, setSleeveFilter] = useState<SleeveType | ''>('');
  const [sizeFilter, setSizeFilter] = useState<ShirtSize | ''>('');
  const [sortMode, setSortMode] = useState<SortMode>('no-asc');

  const [pendingPatches, setPendingPatches] = useState<
    Record<string, AdminOrderPatch>
  >({});
  const [detailOrderId, setDetailOrderId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_VIDEO_KEY) || DEFAULT_PRODUCT_VIDEO;
    } catch {
      return DEFAULT_PRODUCT_VIDEO;
    }
  });
  const [dpEntries, setDpEntries] = useState<DpEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_DP_KEY);
      if (!raw) return DEFAULT_DP_ENTRIES;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      // Ignore storage read errors
    }
    return DEFAULT_DP_ENTRIES;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = orders.filter((order) => {
      if (q) {
        const matchesName = order.nama.toLowerCase().includes(q);
        const matchesNo = String(order.no).includes(q.replace('#', ''));
        if (!matchesName && !matchesNo) return false;
      }
      if (statusFilter && order.status !== statusFilter) return false;
      if (categoryFilter && order.kategori !== categoryFilter) return false;
      if (sleeveFilter && order.lengan !== sleeveFilter) return false;
      if (sizeFilter && order.ukuran !== sizeFilter) return false;
      return true;
    });
    return sortOrders(filtered, sortMode);
  }, [
    orders,
    search,
    statusFilter,
    categoryFilter,
    sleeveFilter,
    sizeFilter,
    sortMode,
  ]);

  const hasActiveFilters = Boolean(
    search || statusFilter || categoryFilter || sleeveFilter || sizeFilter
  );

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('');
    setCategoryFilter('');
    setSleeveFilter('');
    setSizeFilter('');
  };

  const handleAdminLogin = (userInput: string, passInput: string): boolean => {
    if (userInput.trim() === ADMIN_USER && passInput === ADMIN_PASS) {
      setIsAdminAuthenticated(true);
      showToast('Berhasil masuk ke Halaman Admin');
      return true;
    }
    return false;
  };

  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    setPendingPatches({});
    setIsAdminView(false);
    showToast('Keluar dari Halaman Admin');
  };

  const handlePatchOrder = (id: string, patch: AdminOrderPatch) => {
    const orig = orders.find((o) => o.id === id);
    if (!orig) return;

    setPendingPatches((prev) => {
      const merged: AdminOrderPatch = { ...(prev[id] ?? {}), ...patch };
      const isSame =
        (merged.status === undefined || merged.status === orig.status) &&
        (merged.pembayaran === undefined ||
          merged.pembayaran === orig.pembayaran) &&
        (merged.transfer === undefined || merged.transfer === orig.transfer) &&
        (merged.catatanTransfer === undefined ||
          merged.catatanTransfer === (orig.catatanTransfer ?? ''));

      const next = { ...prev };
      if (isSame) {
        delete next[id];
      } else {
        next[id] = merged;
      }
      return next;
    });
  };

  const handleBulkPatchOrders = (ids: string[], patch: AdminOrderPatch) => {
    setPendingPatches((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        const orig = orders.find((o) => o.id === id);
        if (!orig) return;
        const merged: AdminOrderPatch = { ...(next[id] ?? {}), ...patch };
        const isSame =
          (merged.status === undefined || merged.status === orig.status) &&
          (merged.pembayaran === undefined ||
            merged.pembayaran === orig.pembayaran) &&
          (merged.transfer === undefined ||
            merged.transfer === orig.transfer) &&
          (merged.catatanTransfer === undefined ||
            merged.catatanTransfer === (orig.catatanTransfer ?? ''));
        if (isSame) {
          delete next[id];
        } else {
          next[id] = merged;
        }
      });
      return next;
    });
  };

  const handleSavePending = () => {
    const changedIds = Object.keys(pendingPatches);
    if (!changedIds.length) return;

    const nowIso = new Date().toISOString();
    const updated = orders.map((order) => {
      const patch = pendingPatches[order.id];
      if (!patch) return order;
      return {
        ...order,
        status: patch.status ?? order.status,
        pembayaran: patch.pembayaran ?? order.pembayaran,
        transfer: patch.transfer ?? order.transfer,
        catatanTransfer:
          patch.catatanTransfer !== undefined
            ? patch.catatanTransfer
            : order.catatanTransfer,
        diperbarui: nowIso,
      };
    });

    setOrders(updated);
    setPendingPatches({});
    try {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
    showToast(`${changedIds.length} data pesanan disimpan`);
  };

  const handleExportCsv = (list: OrderRecord[]) => {
    const csv = ordersToCsv(list, true);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'admin-pesanan-greeone91-35th.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Mengunduh ${list.length} data admin (CSV)`);
  };

  const handleCopyJson = async () => {
    try {
      const payload = orders.map(({ id: _id, ...rest }) => rest);
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      showToast('Data JSON disalin ke clipboard');
    } catch {
      showToast('Gagal menyalin JSON ke clipboard');
    }
  };

  const handleResetData = () => {
    const fresh = getInitialOrders();
    setOrders(fresh);
    setPendingPatches({});
    try {
      localStorage.removeItem(STORAGE_ORDERS_KEY);
    } catch {
      // Ignore storage errors
    }
    showToast('Data dikembalikan ke daftar Batch 1 awal');
  };

  const latestTimestamp = useMemo(() => {
    let latest = '';
    orders.forEach((o) => {
      if (o.diperbarui && o.diperbarui > latest) {
        latest = o.diperbarui;
      }
    });
    return latest;
  }, [orders]);

  const activeDetailOrder = useMemo(
    () => orders.find((o) => o.id === detailOrderId) ?? null,
    [orders, detailOrderId]
  );

  return (
    <div className="min-h-screen bg-[#f6f7f9] text-slate-900 dark:bg-[#0b0f17] dark:text-slate-100">
      <TopBar
        isAdminView={isAdminView}
        isAuthenticated={isAdminAuthenticated}
        onOpenAdmin={() => {
          setIsAdminView(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onBackToPublic={() => {
          setIsAdminView(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {isAdminView ? (
        <AdminPage
          isAuthenticated={isAdminAuthenticated}
          onLogin={handleAdminLogin}
          onLogout={handleAdminLogout}
          onBackToPublic={() => setIsAdminView(false)}
          orders={orders}
          pendingPatches={pendingPatches}
          onPatchOrder={handlePatchOrder}
          onBulkPatchOrders={handleBulkPatchOrders}
          onSavePending={handleSavePending}
          onCancelPending={() => setPendingPatches({})}
          onExportCsv={handleExportCsv}
          onCopyJson={handleCopyJson}
          onResetData={handleResetData}
          videoUrl={videoUrl}
          onChangeVideoUrl={(nextUrl) => {
            setVideoUrl(nextUrl);
            try {
              if (!nextUrl.startsWith('blob:')) {
                localStorage.setItem(STORAGE_VIDEO_KEY, nextUrl);
              }
            } catch {
              // Ignore storage errors
            }
            showToast('Video produk diperbarui');
          }}
          dpEntries={dpEntries}
          onChangeDpEntries={(nextEntries) => {
            setDpEntries(nextEntries);
            try {
              localStorage.setItem(STORAGE_DP_KEY, JSON.stringify(nextEntries));
            } catch {
              // Ignore storage errors
            }
          }}
        />
      ) : (
        <main
          id="ringkasan"
          className="mx-auto max-w-6xl px-safe pt-5 pb-16 sm:px-6 sm:pt-7"
        >
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-balance text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
                Pesanan Kaos 35 Tahun GreeOne91
              </h1>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                <span>{BATCH_LABEL}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {latestTimestamp
                    ? `Diperbarui ${formatWibTime(latestTimestamp)}`
                    : `Diperbarui ${INITIAL_UPDATED}`}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={
                isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'
              }
              className="inline-flex min-h-[40px] self-start cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 sm:self-auto"
            >
              {isDark ? (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  <span>Mode Terang</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  <span>Mode Gelap</span>
                </>
              )}
            </button>
          </div>

          <StagePipeline
            orders={orders}
            activeStatus={statusFilter}
            onSelectStatus={setStatusFilter}
          />

          <DistributionPanel
            orders={orders}
            activeSize={sizeFilter}
            onSelectSize={setSizeFilter}
          />

          <ProductShowcase
            orders={orders}
            activeCategory={categoryFilter}
            activeSleeve={sleeveFilter}
            onSelectFilter={(cat, sleeve) => {
              setCategoryFilter(cat);
              if (sleeve !== undefined) {
                setSleeveFilter(sleeve);
              }
            }}
            canEdit={false}
            videoUrl={videoUrl}
            onChangeVideoUrl={() => {}}
          />

          <FilterToolbar
            orders={orders}
            search={search}
            onSearchChange={setSearch}
            sleeve={sleeveFilter}
            onSleeveChange={setSleeveFilter}
            category={categoryFilter}
            onCategoryChange={setCategoryFilter}
            sort={sortMode}
            onSortChange={setSortMode}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
          />

          <OrderList
            orders={filteredOrders}
            totalCount={orders.length}
            canEdit={false}
            selectedIds={{}}
            pendingStatuses={{}}
            onToggleSelect={() => {}}
            onToggleSelectAll={() => {}}
            onStageChange={() => {}}
            onOpenDetail={(order) => setDetailOrderId(order.id)}
            onResetFilters={resetFilters}
          />

          <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">
              {filteredOrders.length} dari {orders.length} pesanan ditampilkan.
            </span>
            <span>Ketuk baris pesanan untuk melihat detail tahapan.</span>
          </footer>

          <OrderDetailSheet
            order={activeDetailOrder}
            canEdit={false}
            onClose={() => setDetailOrderId(null)}
            onSelectStatus={() => {}}
          />
        </main>
      )}

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="pt-safe pointer-events-none fixed inset-x-0 top-14 z-50 flex justify-center px-4"
        >
          <div className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-lg dark:bg-slate-100 dark:text-slate-900">
            {toastMsg}
          </div>
        </div>
      )}
    </div>
  );
}
