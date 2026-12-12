import { useEffect, useMemo, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import {
  User,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import {
  DocumentData,
  QuerySnapshot,
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  FIREBASE_PROJECT_ID,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAuthorizedAdminUser,
} from './firebase';
import {
  BATCH_LABEL,
  DEFAULT_DP_ENTRIES,
  DEFAULT_PRODUCT_VIDEO,
  DpEntry,
  INITIAL_UPDATED,
  OrderCategory,
  OrderRecord,
  OrderStatus,
  PaymentStatus,
  ShippingStatus,
  ShirtSize,
  SleeveType,
  SortMode,
  TransferMethod,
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

const STORAGE_THEME_KEY = 'greeone91_35th_theme_v1';

const ADMIN_USER = 'Admin';
const ADMIN_PASS = 'Greeone9135';

interface PublicStatusOverride {
  status: OrderStatus;
  pembayaran?: PaymentStatus;
  pengiriman?: ShippingStatus;
  diperbarui?: string;
}

interface AdminPaymentOverride {
  pembayaran: PaymentStatus;
  transfer: TransferMethod;
  catatanTransfer: string;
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

const REDIRECT_PENDING_KEY = 'greeone91_admin_redirect_pending';

function formatGoogleAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  const message = err instanceof Error ? err.message : String(err ?? '');
  const host = typeof window !== 'undefined' ? window.location.hostname : '';

  if (code === 'auth/unauthorized-domain' || message.includes('unauthorized-domain')) {
    return `Domain "${host}" belum terdaftar di Firebase Authorized Domains (Project: ${FIREBASE_PROJECT_ID}). Tambahkan domain tersebut di Firebase Console → Authentication → Settings → Authorized domains.`;
  }
  if (code === 'auth/popup-blocked' || message.includes('popup-blocked')) {
    return 'Pop-up login Google diblokir oleh browser. Izinkan pop-up untuk situs ini atau gunakan tombol Login Mode Redirect di sebelah.';
  }
  if (code === 'auth/operation-not-allowed' || message.includes('operation-not-allowed')) {
    return 'Provider Google Sign-In belum aktif di Firebase Console → Authentication → Sign-in method.';
  }
  if (
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/cancelled-popup-request' ||
    message.includes('popup-closed-by-user')
  ) {
    return 'Jendela login Google ditutup sebelum proses selesai. Coba klik Hubungkan Google Admin lagi atau gunakan Login Mode Redirect.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Koneksi internet terputus saat menghubungi Google Auth. Periksa jaringan lalu coba lagi.';
  }
  return `Gagal menghubungkan ke Google Admin (${code || message || 'error tidak diketahui'}). Coba tombol Login Mode Redirect.`;
}

export default function App() {
  const [publicStatusMap, setPublicStatusMap] = useState<
    Record<string, PublicStatusOverride>
  >({});
  const [adminPaymentMap, setAdminPaymentMap] = useState<
    Record<string, AdminPaymentOverride>
  >({});
  const [isDark, setIsDark] = useState<boolean>(getInitialDarkTheme);

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [cloudAuthError, setCloudAuthError] = useState<string | null>(null);
  const [isSavingCloud, setIsSavingCloud] = useState(false);

  const [isAdminView, setIsAdminView] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
  const [paymentFilter, setPaymentFilter] = useState<PaymentStatus | ''>('');
  const [shippingFilter, setShippingFilter] = useState<ShippingStatus | ''>('');
  const [categoryFilter, setCategoryFilter] = useState<OrderCategory | ''>('');
  const [sleeveFilter, setSleeveFilter] = useState<SleeveType | ''>('');
  const [sizeFilter, setSizeFilter] = useState<ShirtSize | ''>('');
  const [sortMode, setSortMode] = useState<SortMode>('no-asc');

  const [pendingPatches, setPendingPatches] = useState<
    Record<string, AdminOrderPatch>
  >({});
  const [detailOrderId, setDetailOrderId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [cloudVideoUrl, setCloudVideoUrl] = useState<string>(
    DEFAULT_PRODUCT_VIDEO
  );
  const [localBlobVideoUrl, setLocalBlobVideoUrl] = useState<string | null>(
    null
  );
  const [dpEntries, setDpEntries] = useState<DpEntry[]>(DEFAULT_DP_ENTRIES);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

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
    const timer = window.setTimeout(() => setToastMsg(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  // Firebase Auth readiness & redirect login completion
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (isAuthorizedAdminUser(user)) {
        setCloudAuthError(null);
      }
    });

    getRedirectResult(auth)
      .then(async (result) => {
        let wasPending = false;
        try {
          wasPending = sessionStorage.getItem(REDIRECT_PENDING_KEY) === '1';
          sessionStorage.removeItem(REDIRECT_PENDING_KEY);
        } catch {
          // Ignore storage errors
        }
        if (!result?.user) return;
        if (wasPending) {
          setIsAdminView(true);
          setIsAdminAuthenticated(true);
        }
        if (!isAuthorizedAdminUser(result.user)) {
          await signOut(auth);
          const msg = `Gunakan akun Google admin (${ADMIN_EMAIL}) untuk sinkronisasi cloud.`;
          setCloudAuthError(msg);
          showToast(msg);
          return;
        }
        setCloudAuthError(null);
        showToast('Akun Google Admin terhubung ke Cloud');
      })
      .catch((err) => {
        let wasPending = false;
        try {
          wasPending = sessionStorage.getItem(REDIRECT_PENDING_KEY) === '1';
          sessionStorage.removeItem(REDIRECT_PENDING_KEY);
        } catch {
          // Ignore storage errors
        }
        if (!wasPending) return;
        const detail = formatGoogleAuthError(err);
        console.error('Google Redirect Auth error:', err);
        setCloudAuthError(detail);
        showToast('Gagal menghubungkan akun Google Admin');
      });

    return unsubscribe;
  }, []);

  const isCloudAdmin = authReady && isAuthorizedAdminUser(firebaseUser);

  // Public real-time sync: production statuses & public video URL (works on any device & incognito)
  useEffect(() => {
    let active = true;
    const ordersQuery = query(
      collection(db, 'orders'),
      where('no', '>=', 1),
      where('no', '<=', 500),
      limit(100)
    );

    const applyOrdersSnapshot = (snapshot: QuerySnapshot<DocumentData>) => {
      if (!active) return;
      const nextMap: Record<string, PublicStatusOverride> = {};
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (typeof data.status === 'string') {
          const rawPay = data.pembayaran;
          const pembayaran: PaymentStatus | undefined =
            rawPay === 'gratis'
              ? 'cash'
              : rawPay === 'belum' ||
                  rawPay === 'dp' ||
                  rawPay === 'lunas' ||
                  rawPay === 'cash'
                ? rawPay
                : undefined;
          const rawShip = data.pengiriman;
          const pengiriman: ShippingStatus | undefined =
            rawShip === 'belum' || rawShip === 'dikirim'
              ? rawShip
              : undefined;
          nextMap[docSnap.id] = {
            status: data.status as OrderStatus,
            pembayaran,
            pengiriman,
            diperbarui:
              typeof data.diperbarui === 'string'
                ? data.diperbarui
                : undefined,
          };
        }
      });
      setPublicStatusMap(nextMap);
    };

    getDocs(ordersQuery)
      .then(applyOrdersSnapshot)
      .catch((error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      });

    const unsubscribeOrders = onSnapshot(
      ordersQuery,
      applyOrdersSnapshot,
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );

    const publicConfigRef = doc(db, 'app_config', 'public');
    const unsubscribePublicConfig = onSnapshot(
      publicConfigRef,
      (docSnap) => {
        if (!active) return;
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (typeof data.videoUrl === 'string' && data.videoUrl.trim()) {
            setCloudVideoUrl(data.videoUrl);
            return;
          }
        }
        setCloudVideoUrl(DEFAULT_PRODUCT_VIDEO);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'app_config/public');
      }
    );

    return () => {
      active = false;
      unsubscribeOrders();
      unsubscribePublicConfig();
    };
  }, []);

  // Admin-only real-time sync: payment/transfer details & DP Produksi (strictly gated on verified Admin)
  useEffect(() => {
    if (!isCloudAdmin) {
      setAdminPaymentMap({});
      setDpEntries(DEFAULT_DP_ENTRIES);
      return;
    }

    const adminOrdersQuery = query(
      collection(db, 'order_admin'),
      where('no', '>=', 1),
      where('no', '<=', 500),
      limit(100)
    );

    const unsubscribeAdminOrders = onSnapshot(
      adminOrdersQuery,
      (snapshot) => {
        const nextMap: Record<string, AdminPaymentOverride> = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          const rawAdmPay = data.pembayaran;
          nextMap[docSnap.id] = {
            pembayaran:
              rawAdmPay === 'gratis'
                ? 'cash'
                : ((rawAdmPay as PaymentStatus) ?? 'belum'),
            transfer: (data.transfer as TransferMethod) ?? 'belum',
            catatanTransfer:
              typeof data.catatanTransfer === 'string'
                ? data.catatanTransfer
                : '',
          };
        });
        setAdminPaymentMap(nextMap);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'order_admin');
      }
    );

    const financeRef = doc(db, 'app_config', 'finance');
    const unsubscribeFinance = onSnapshot(
      financeRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (Array.isArray(data.dpEntries) && data.dpEntries.length > 0) {
            setDpEntries(data.dpEntries as DpEntry[]);
            return;
          }
        }
        setDpEntries(DEFAULT_DP_ENTRIES);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'app_config/finance');
      }
    );

    return () => {
      unsubscribeAdminOrders();
      unsubscribeFinance();
    };
  }, [isCloudAdmin]);

  // Merge base Batch 1 catalog with live Firestore overrides
  const orders = useMemo<OrderRecord[]>(() => {
    const baseList = getInitialOrders();
    return baseList.map((base) => {
      const pub = publicStatusMap[base.id];
      const adm = adminPaymentMap[base.id];
      return {
        ...base,
        status: pub?.status ?? base.status,
        diperbarui: pub?.diperbarui ?? base.diperbarui,
        pembayaran: pub?.pembayaran ?? adm?.pembayaran ?? base.pembayaran,
        pengiriman: pub?.pengiriman ?? base.pengiriman,
        transfer: adm?.transfer ?? base.transfer,
        catatanTransfer: adm ? adm.catatanTransfer : base.catatanTransfer,
      };
    });
  }, [publicStatusMap, adminPaymentMap]);

  const activeVideoUrl = localBlobVideoUrl ?? cloudVideoUrl;

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = orders.filter((order) => {
      if (q) {
        const matchesName = order.nama.toLowerCase().includes(q);
        const matchesNo = String(order.no).includes(q.replace('#', ''));
        if (!matchesName && !matchesNo) return false;
      }
      if (statusFilter && order.status !== statusFilter) return false;
      if (paymentFilter && order.pembayaran !== paymentFilter) return false;
      if (shippingFilter && order.pengiriman !== shippingFilter) return false;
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
    paymentFilter,
    shippingFilter,
    categoryFilter,
    sleeveFilter,
    sizeFilter,
    sortMode,
  ]);

  const hasActiveFilters = Boolean(
    search ||
      statusFilter ||
      paymentFilter ||
      shippingFilter ||
      categoryFilter ||
      sleeveFilter ||
      sizeFilter
  );

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('');
    setPaymentFilter('');
    setShippingFilter('');
    setCategoryFilter('');
    setSleeveFilter('');
    setSizeFilter('');
  };

  const ensureCloudAdmin = async (): Promise<boolean> => {
    if (isAuthorizedAdminUser(auth.currentUser)) {
      setCloudAuthError(null);
      return true;
    }
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!isAuthorizedAdminUser(cred.user)) {
        await signOut(auth);
        const msg = `Akun Google yang dipilih (${cred.user.email ?? 'tidak diketahui'}) bukan ${ADMIN_EMAIL}. Silakan pilih akun ${ADMIN_EMAIL}.`;
        setCloudAuthError(msg);
        showToast(`Gunakan akun Google admin (${ADMIN_EMAIL})`);
        return false;
      }
      setCloudAuthError(null);
      showToast('Akun Google Admin terhubung ke Cloud');
      return true;
    } catch (err) {
      console.error('Google Popup Auth error:', err);
      const detail = formatGoogleAuthError(err);
      setCloudAuthError(detail);
      showToast(detail);
      return false;
    }
  };

  const handleConnectGoogleRedirect = async () => {
    try {
      sessionStorage.setItem(REDIRECT_PENDING_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (err) {
      console.error('Google Redirect start error:', err);
      const detail = formatGoogleAuthError(err);
      setCloudAuthError(detail);
      showToast(detail);
    }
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
        (merged.pengiriman === undefined ||
          merged.pengiriman === orig.pengiriman) &&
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
          (merged.pengiriman === undefined ||
            merged.pengiriman === orig.pengiriman) &&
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

  const handleSavePending = async () => {
    const changedIds = Object.keys(pendingPatches);
    if (!changedIds.length || isSavingCloud) return;

    const ok = await ensureCloudAdmin();
    if (!ok) return;

    setIsSavingCloud(true);
    try {
      const nowIso = new Date().toISOString();
      const batch = writeBatch(db);
      let writeCount = 0;

      changedIds.forEach((id) => {
        const order = orders.find((o) => o.id === id);
        const patch = pendingPatches[id];
        if (!order || !patch) return;

        const statusChanged =
          patch.status !== undefined && patch.status !== order.status;
        const pembayaranChanged =
          patch.pembayaran !== undefined && patch.pembayaran !== order.pembayaran;
        const pengirimanChanged =
          patch.pengiriman !== undefined &&
          patch.pengiriman !== order.pengiriman;
        const adminChanged =
          pembayaranChanged ||
          (patch.transfer !== undefined &&
            patch.transfer !== order.transfer) ||
          (patch.catatanTransfer !== undefined &&
            patch.catatanTransfer !== (order.catatanTransfer ?? ''));

        if (statusChanged || pembayaranChanged || pengirimanChanged) {
          const nextStatus = patch.status ?? order.status;
          const nextPembayaran = patch.pembayaran ?? order.pembayaran;
          const nextPengiriman = patch.pengiriman ?? order.pengiriman;
          batch.set(doc(db, 'orders', id), {
            no: order.no,
            status: nextStatus,
            pembayaran: nextPembayaran,
            pengiriman: nextPengiriman,
            diperbarui: nowIso,
            updatedAt: serverTimestamp(),
          });
          writeCount += 1;
        }

        if (adminChanged) {
          const nextPembayaran = patch.pembayaran ?? order.pembayaran;
          const nextTransfer = patch.transfer ?? order.transfer;
          const nextCatatan = (
            patch.catatanTransfer !== undefined
              ? patch.catatanTransfer
              : (order.catatanTransfer ?? '')
          )
            .trim()
            .slice(0, 300);

          batch.set(doc(db, 'order_admin', id), {
            no: order.no,
            pembayaran: nextPembayaran,
            transfer: nextTransfer,
            catatanTransfer: nextCatatan,
            updatedAt: serverTimestamp(),
          });
          writeCount += 1;
        }
      });

      if (writeCount > 0) {
        await batch.commit();
      }
      setPendingPatches({});
      showToast(`${changedIds.length} data pesanan tersimpan ke Cloud`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'orders');
    } finally {
      setIsSavingCloud(false);
    }
  };

  const handleSaveDpEntries = async (rawEntries: DpEntry[]) => {
    if (isSavingCloud) return;
    const ok = await ensureCloudAdmin();
    if (!ok) return;

    const sanitized = rawEntries.slice(0, 10).map((item, idx) => ({
      id: (item.id || `dp-${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || `dp-${idx + 1}`,
      label: (item.label || `DP ${idx + 1}`).trim().slice(0, 64) || `DP ${idx + 1}`,
      amount: Math.min(1000000000, Math.max(0, Number(item.amount) || 0)),
    }));

    if (sanitized.length === 0) return;

    setIsSavingCloud(true);
    try {
      await setDoc(doc(db, 'app_config', 'finance'), {
        dpEntries: sanitized,
        updatedAt: serverTimestamp(),
      });
      showToast('DP Produksi tersimpan ke Cloud');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'app_config/finance');
    } finally {
      setIsSavingCloud(false);
    }
  };

  const handleChangeVideoUrl = async (nextUrl: string) => {
    const trimmed = nextUrl.trim();
    if (!trimmed) return;
    if (trimmed.startsWith('blob:')) {
      setLocalBlobVideoUrl(trimmed);
      showToast('Pratinjau MP4 lokal aktif di browser ini saja');
      return;
    }
    if (isSavingCloud) return;
    const ok = await ensureCloudAdmin();
    if (!ok) return;

    setIsSavingCloud(true);
    try {
      setLocalBlobVideoUrl(null);
      await setDoc(doc(db, 'app_config', 'public'), {
        videoUrl: trimmed.slice(0, 500),
        updatedAt: serverTimestamp(),
      });
      showToast('Video produk diperbarui di Cloud');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'app_config/public');
    } finally {
      setIsSavingCloud(false);
    }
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

  const handleResetData = async () => {
    if (isSavingCloud) return;
    const ok = await ensureCloudAdmin();
    if (!ok) return;

    setIsSavingCloud(true);
    try {
      const batch = writeBatch(db);
      const ordersSnap = await getDocs(
        query(
          collection(db, 'orders'),
          where('no', '>=', 1),
          where('no', '<=', 500),
          limit(100)
        )
      );
      ordersSnap.forEach((docSnap) => batch.delete(docSnap.ref));

      const adminSnap = await getDocs(
        query(
          collection(db, 'order_admin'),
          where('no', '>=', 1),
          where('no', '<=', 500),
          limit(100)
        )
      );
      adminSnap.forEach((docSnap) => batch.delete(docSnap.ref));

      await batch.commit();
      setPendingPatches({});
      showToast('Data semua perangkat dikembalikan ke daftar Batch 1 awal');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'orders');
    } finally {
      setIsSavingCloud(false);
    }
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
          isCloudConnected={isCloudAdmin}
          cloudEmail={firebaseUser?.email ?? null}
          cloudAuthError={cloudAuthError}
          isSavingCloud={isSavingCloud}
          onLogin={handleAdminLogin}
          onConnectGoogleAdmin={() => {
            void ensureCloudAdmin();
          }}
          onConnectGoogleRedirect={() => {
            void handleConnectGoogleRedirect();
          }}
          onLogout={handleAdminLogout}
          onBackToPublic={() => setIsAdminView(false)}
          orders={orders}
          pendingPatches={pendingPatches}
          onPatchOrder={handlePatchOrder}
          onBulkPatchOrders={handleBulkPatchOrders}
          onSavePending={() => {
            void handleSavePending();
          }}
          onCancelPending={() => setPendingPatches({})}
          onExportCsv={handleExportCsv}
          onCopyJson={handleCopyJson}
          onResetData={() => {
            void handleResetData();
          }}
          videoUrl={activeVideoUrl}
          onChangeVideoUrl={(nextUrl) => {
            void handleChangeVideoUrl(nextUrl);
          }}
          dpEntries={dpEntries}
          onSaveDpEntries={(entries) => {
            void handleSaveDpEntries(entries);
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
            videoUrl={activeVideoUrl}
            onChangeVideoUrl={() => {}}
          />

          <FilterToolbar
            orders={orders}
            search={search}
            onSearchChange={setSearch}
            sleeve={sleeveFilter}
            onSleeveChange={setSleeveFilter}
            payment={paymentFilter}
            onPaymentChange={setPaymentFilter}
            shipping={shippingFilter}
            onShippingChange={setShippingFilter}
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
