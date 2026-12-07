import { useEffect, useMemo, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import {
  BATCH_LABEL,
  DEFAULT_PRODUCT_VIDEO,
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
import { BulkActionBar } from './components/BulkActionBar';

const STORAGE_ORDERS_KEY = 'greeone91_35th_orders_v1';
const STORAGE_THEME_KEY = 'greeone91_35th_theme_v1';
const STORAGE_VIDEO_KEY = 'greeone91_35th_video_v2';

function loadSavedOrders(): OrderRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_ORDERS_KEY);
    if (!raw) return getInitialOrders();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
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
  const [canEdit, setCanEdit] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
  const [categoryFilter, setCategoryFilter] = useState<OrderCategory | ''>('');
  const [sleeveFilter, setSleeveFilter] = useState<SleeveType | ''>('');
  const [sizeFilter, setSizeFilter] = useState<ShirtSize | ''>('');
  const [sortMode, setSortMode] = useState<SortMode>('no-asc');

  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [pendingStatuses, setPendingStatuses] = useState<
    Record<string, OrderStatus>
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

  const handleStageChange = (id: string, nextStatus: OrderStatus) => {
    const original = orders.find((o) => o.id === id);
    if (!original) return;
    setPendingStatuses((prev) => {
      const next = { ...prev };
      if (original.status === nextStatus) {
        delete next[id];
      } else {
        next[id] = nextStatus;
      }
      return next;
    });
  };

  const handleBulkStatus = (nextStatus: OrderStatus) => {
    const checkedIds = Object.keys(selectedIds).filter((id) => selectedIds[id]);
    if (!checkedIds.length) return;
    setPendingStatuses((prev) => {
      const next = { ...prev };
      checkedIds.forEach((id) => {
        const original = orders.find((o) => o.id === id);
        if (!original) return;
        if (original.status === nextStatus) {
          delete next[id];
        } else {
          next[id] = nextStatus;
        }
      });
      return next;
    });
    setSelectedIds({});
  };

  const pendingKeys = useMemo(
    () =>
      Object.keys(pendingStatuses).filter((id) => {
        const ord = orders.find((o) => o.id === id);
        return ord && pendingStatuses[id] !== ord.status;
      }),
    [orders, pendingStatuses]
  );

  const selectedCount = useMemo(
    () => Object.keys(selectedIds).filter((id) => selectedIds[id]).length,
    [selectedIds]
  );

  const handleSavePending = () => {
    if (!pendingKeys.length) return;
    const nowIso = new Date().toISOString();
    const updated = orders.map((order) => {
      const nextStatus = pendingStatuses[order.id];
      if (nextStatus && nextStatus !== order.status) {
        return {
          ...order,
          status: nextStatus,
          diperbarui: nowIso,
        };
      }
      return order;
    });

    setOrders(updated);
    setPendingStatuses({});
    try {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
    showToast(`${pendingKeys.length} status pesanan disimpan`);
  };

  const handleToggleEdit = () => {
    if (canEdit) {
      setSelectedIds({});
      setPendingStatuses({});
    }
    setCanEdit((prev) => !prev);
  };

  const handleExportCsv = () => {
    const csv = ordersToCsv(filteredOrders);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pesanan-greeone91-35th.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Mengunduh ${filteredOrders.length} data pesanan (CSV)`);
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
    setPendingStatuses({});
    setSelectedIds({});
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

  const showBulkBar = canEdit && (selectedCount > 0 || pendingKeys.length > 0);

  return (
    <div className="min-h-screen bg-[#f6f7f9] text-slate-900 dark:bg-[#0b0f17] dark:text-slate-100">
      <TopBar canEdit={canEdit} onToggleEdit={handleToggleEdit} />

      <main
        id="ringkasan"
        className={`mx-auto max-w-6xl px-safe pt-5 sm:px-6 sm:pt-7 ${
          showBulkBar ? 'pb-32' : 'pb-16'
        }`}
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
          canEdit={canEdit}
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
          canEdit={canEdit}
          onExportCsv={handleExportCsv}
          onCopyJson={handleCopyJson}
          onResetData={handleResetData}
        />

        <OrderList
          orders={filteredOrders}
          totalCount={orders.length}
          canEdit={canEdit}
          selectedIds={selectedIds}
          pendingStatuses={pendingStatuses}
          onToggleSelect={(id) =>
            setSelectedIds((prev) => ({ ...prev, [id]: !prev[id] }))
          }
          onToggleSelectAll={(checked) => {
            const next: Record<string, boolean> = {};
            if (checked) {
              filteredOrders.forEach((o) => {
                next[o.id] = true;
              });
            }
            setSelectedIds(next);
          }}
          onStageChange={handleStageChange}
          onOpenDetail={(order) => setDetailOrderId(order.id)}
          onResetFilters={resetFilters}
        />

        <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="tabular-nums">
            {filteredOrders.length} dari {orders.length} pesanan ditampilkan.
          </span>
          <span>
            {canEdit
              ? 'Perubahan tersimpan di peramban perangkat ini.'
              : 'Ketuk baris pesanan untuk melihat detail tahapan.'}
          </span>
        </footer>
      </main>

      <OrderDetailSheet
        order={activeDetailOrder}
        pendingStatus={
          activeDetailOrder ? pendingStatuses[activeDetailOrder.id] : undefined
        }
        canEdit={canEdit}
        onClose={() => setDetailOrderId(null)}
        onSelectStatus={handleStageChange}
      />

      <BulkActionBar
        visible={showBulkBar}
        selectedCount={selectedCount}
        pendingCount={pendingKeys.length}
        onBulkStatus={handleBulkStatus}
        onClearSelection={() => setSelectedIds({})}
        onCancelPending={() => setPendingStatuses({})}
        onSavePending={handleSavePending}
      />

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
