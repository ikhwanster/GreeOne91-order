export type OrderStatus =
  | 'diperiksa'
  | 'produksi'
  | 'selesai'
  | 'kirim'
  | 'diterima';

export type OrderCategory = 'teu' | 'jodoh' | 'front' | 'go91';
export type SleeveType = 'Pendek' | 'Panjang';
export type ShirtSize = 'S' | 'M' | 'L' | 'XL' | '2XL' | '3XL';
export type SortMode = 'nama-asc' | 'no-asc' | 'ukuran';

export interface OrderRecord {
  id: string;
  no: number;
  nama: string;
  lengan: SleeveType;
  ukuran: ShirtSize;
  kategori: OrderCategory;
  status: OrderStatus;
  diperbarui?: string;
}

export interface StatusMeta {
  key: OrderStatus;
  label: string;
  description: string;
  dotClass: string;
  barClass: string;
  textClass: string;
  surfaceClass: string;
  borderClass: string;
}

export interface CategoryMeta {
  key: OrderCategory;
  label: string;
  description: string;
}

export const STATUSES: StatusMeta[] = [
  {
    key: 'diperiksa',
    label: 'Diperiksa',
    description: 'Data ukuran, lengan, dan jenis sablon sedang diverifikasi.',
    dotClass: 'bg-slate-500 dark:bg-slate-400',
    barClass: 'bg-slate-500 dark:bg-slate-400',
    textClass: 'text-slate-700 dark:text-slate-200',
    surfaceClass: 'bg-slate-100 dark:bg-slate-800/80',
    borderClass: 'border-slate-200 dark:border-slate-700',
  },
  {
    key: 'produksi',
    label: 'Produksi',
    description: 'Kaos sedang dalam proses jahit dan sablon di vendor.',
    dotClass: 'bg-amber-600 dark:bg-amber-400',
    barClass: 'bg-amber-600 dark:bg-amber-400',
    textClass: 'text-amber-800 dark:text-amber-300',
    surfaceClass: 'bg-amber-50 dark:bg-amber-950/60',
    borderClass: 'border-amber-200 dark:border-amber-800/60',
  },
  {
    key: 'selesai',
    label: 'Selesai',
    description: 'Produksi tuntas dan sudah lolos pengecekan kualitas.',
    dotClass: 'bg-teal-600 dark:bg-teal-400',
    barClass: 'bg-teal-600 dark:bg-teal-400',
    textClass: 'text-teal-800 dark:text-teal-300',
    surfaceClass: 'bg-teal-50 dark:bg-teal-950/60',
    borderClass: 'border-teal-200 dark:border-teal-800/60',
  },
  {
    key: 'kirim',
    label: 'Kirim',
    description: 'Paket pesanan dalam perjalanan atau siap diambil.',
    dotClass: 'bg-blue-700 dark:bg-blue-400',
    barClass: 'bg-blue-700 dark:bg-blue-400',
    textClass: 'text-blue-800 dark:text-blue-300',
    surfaceClass: 'bg-blue-50 dark:bg-blue-950/60',
    borderClass: 'border-blue-200 dark:border-blue-800/60',
  },
  {
    key: 'diterima',
    label: 'Diterima',
    description: 'Kaos sudah diterima oleh pemesan.',
    dotClass: 'bg-emerald-700 dark:bg-emerald-400',
    barClass: 'bg-emerald-700 dark:bg-emerald-400',
    textClass: 'text-emerald-800 dark:text-emerald-300',
    surfaceClass: 'bg-emerald-50 dark:bg-emerald-950/60',
    borderClass: 'border-emerald-200 dark:border-emerald-800/60',
  },
];

export const CATEGORIES: CategoryMeta[] = [
  { key: 'teu', label: 'Teu Jadian', description: 'Sablon depan dan belakang' },
  { key: 'jodoh', label: 'Jodoh', description: 'Sablon depan dan belakang' },
  { key: 'front', label: 'FRONT', description: 'Sablon depan saja' },
  { key: 'go91', label: 'GO91', description: 'Sablon belakang GO91' },
];

export const SHIRT_SIZES: ShirtSize[] = ['S', 'M', 'L', 'XL', '2XL', '3XL'];

export const BATCH_LABEL = 'Batch 1 · 6 Desember 2026';
export const INITIAL_UPDATED = '7 Des 2026, 15.20 WIB';

const RAW_ORDERS: Omit<OrderRecord, 'id'>[] = [
  { no: 1, nama: 'Uniek', lengan: 'Pendek', ukuran: 'L', kategori: 'teu', status: 'diperiksa' },
  { no: 2, nama: 'Day', lengan: 'Panjang', ukuran: 'L', kategori: 'teu', status: 'diperiksa' },
  { no: 3, nama: 'Tenti', lengan: 'Panjang', ukuran: 'XL', kategori: 'jodoh', status: 'diperiksa' },
  { no: 4, nama: 'Tenti', lengan: 'Pendek', ukuran: 'XL', kategori: 'jodoh', status: 'diperiksa' },
  { no: 5, nama: 'Ruri', lengan: 'Panjang', ukuran: 'L', kategori: 'jodoh', status: 'diperiksa' },
  { no: 6, nama: 'Ruri', lengan: 'Pendek', ukuran: '2XL', kategori: 'jodoh', status: 'diperiksa' },
  { no: 7, nama: 'Reen', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa' },
  { no: 8, nama: 'Juber', lengan: 'Panjang', ukuran: '2XL', kategori: 'teu', status: 'diperiksa' },
  { no: 9, nama: 'Andy Noviadi', lengan: 'Panjang', ukuran: 'XL', kategori: 'teu', status: 'diperiksa' },
  { no: 10, nama: 'Sherly', lengan: 'Pendek', ukuran: 'XL', kategori: 'teu', status: 'diperiksa' },
  { no: 11, nama: 'Ayi Tata', lengan: 'Panjang', ukuran: 'L', kategori: 'teu', status: 'diperiksa' },
  { no: 12, nama: 'Tris', lengan: 'Panjang', ukuran: '3XL', kategori: 'go91', status: 'diperiksa' },
  { no: 13, nama: 'Fifi Natifa', lengan: 'Panjang', ukuran: '2XL', kategori: 'teu', status: 'diperiksa' },
  { no: 14, nama: 'Mang Ucup', lengan: 'Pendek', ukuran: 'XL', kategori: 'teu', status: 'diperiksa' },
  { no: 15, nama: 'Agus Sandi', lengan: 'Panjang', ukuran: '3XL', kategori: 'teu', status: 'diperiksa' },
  { no: 16, nama: 'Tety Mulyati', lengan: 'Panjang', ukuran: 'XL', kategori: 'teu', status: 'diperiksa' },
  { no: 17, nama: 'Mylan', lengan: 'Pendek', ukuran: 'M', kategori: 'teu', status: 'diperiksa' },
  { no: 18, nama: "Wid's", lengan: 'Pendek', ukuran: '3XL', kategori: 'teu', status: 'diperiksa' },
  { no: 19, nama: 'MD', lengan: 'Pendek', ukuran: '2XL', kategori: 'teu', status: 'diperiksa' },
  { no: 20, nama: 'Sobrih', lengan: 'Pendek', ukuran: 'S', kategori: 'teu', status: 'diperiksa' },
  { no: 21, nama: 'Aos', lengan: 'Panjang', ukuran: '2XL', kategori: 'teu', status: 'diperiksa' },
  { no: 22, nama: 'Angki', lengan: 'Panjang', ukuran: 'L', kategori: 'teu', status: 'diperiksa' },
  { no: 23, nama: 'Budiman', lengan: 'Pendek', ukuran: 'M', kategori: 'teu', status: 'diperiksa' },
  { no: 24, nama: 'Indra Setiawan', lengan: 'Pendek', ukuran: 'XL', kategori: 'teu', status: 'diperiksa' },
  { no: 25, nama: 'Slamet Riyadi', lengan: 'Pendek', ukuran: 'L', kategori: 'teu', status: 'diperiksa' },
  { no: 26, nama: 'Soni', lengan: 'Panjang', ukuran: 'XL', kategori: 'go91', status: 'diperiksa' },
  { no: 27, nama: 'Tatang', lengan: 'Pendek', ukuran: 'XL', kategori: 'teu', status: 'diperiksa' },
  { no: 28, nama: 'Windy', lengan: 'Panjang', ukuran: 'XL', kategori: 'go91', status: 'diperiksa' },
  { no: 29, nama: 'Yeti', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa' },
  { no: 30, nama: 'Neneng Zaenar', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa' },
  { no: 31, nama: 'Neneng Sulis', lengan: 'Panjang', ukuran: 'XL', kategori: 'go91', status: 'diperiksa' },
  { no: 32, nama: 'Santi R', lengan: 'Pendek', ukuran: '2XL', kategori: 'teu', status: 'diperiksa' },
  { no: 33, nama: 'Triset', lengan: 'Pendek', ukuran: '3XL', kategori: 'teu', status: 'diperiksa' },
  { no: 34, nama: 'Rustiasari', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa' },
  { no: 35, nama: 'M. Ihsan', lengan: 'Pendek', ukuran: 'L', kategori: 'teu', status: 'diperiksa' },
  { no: 36, nama: 'Rieny Manan', lengan: 'Panjang', ukuran: '3XL', kategori: 'teu', status: 'diperiksa' },
  { no: 37, nama: 'Denram', lengan: 'Pendek', ukuran: 'M', kategori: 'front', status: 'diperiksa' },
  { no: 38, nama: 'Dody', lengan: 'Pendek', ukuran: 'XL', kategori: 'jodoh', status: 'diperiksa' },
  { no: 39, nama: 'Dody', lengan: 'Panjang', ukuran: 'L', kategori: 'jodoh', status: 'diperiksa' },
  { no: 40, nama: 'Pipit', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa' },
  { no: 41, nama: 'Imas Hasanah', lengan: 'Panjang', ukuran: '2XL', kategori: 'teu', status: 'diperiksa' },
  { no: 42, nama: 'Taopik', lengan: 'Pendek', ukuran: '2XL', kategori: 'teu', status: 'diperiksa' },
  {
    no: 43,
    nama: 'Acoel',
    lengan: 'Pendek',
    ukuran: 'L',
    kategori: 'teu',
    status: 'diperiksa',
    diperbarui: '2026-12-07T08:12:41.061Z',
  },
  { no: 44, nama: 'Agus Rahmawan', lengan: 'Pendek', ukuran: 'L', kategori: 'teu', status: 'diperiksa' },
  { no: 45, nama: 'Hanny', lengan: 'Panjang', ukuran: 'S', kategori: 'teu', status: 'diperiksa' },
  { no: 46, nama: 'Alin', lengan: 'Pendek', ukuran: '3XL', kategori: 'teu', status: 'diperiksa' },
  { no: 47, nama: 'Alin', lengan: 'Panjang', ukuran: '3XL', kategori: 'teu', status: 'diperiksa' },
  { no: 48, nama: 'Heri W', lengan: 'Pendek', ukuran: '2XL', kategori: 'teu', status: 'diperiksa' },
  { no: 49, nama: 'M. Iksan', lengan: 'Pendek', ukuran: 'M', kategori: 'teu', status: 'diperiksa' },
  { no: 50, nama: 'M. Iksan', lengan: 'Pendek', ukuran: 'L', kategori: 'teu', status: 'diperiksa' },
  { no: 51, nama: 'Iwan Fox', lengan: 'Panjang', ukuran: 'XL', kategori: 'teu', status: 'diperiksa' },
  { no: 52, nama: 'Eki', lengan: 'Panjang', ukuran: '3XL', kategori: 'teu', status: 'diperiksa' },
  { no: 53, nama: 'Samsul Buchori', lengan: 'Pendek', ukuran: '3XL', kategori: 'teu', status: 'diperiksa' },
  { no: 54, nama: 'Norma', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa' },
  { no: 55, nama: 'Yanti Un', lengan: 'Panjang', ukuran: 'XL', kategori: 'teu', status: 'diperiksa' },
  { no: 56, nama: 'Joy', lengan: 'Pendek', ukuran: 'M', kategori: 'teu', status: 'diperiksa' },
  { no: 57, nama: 'Cahyo', lengan: 'Pendek', ukuran: 'L', kategori: 'teu', status: 'diperiksa' },
  { no: 58, nama: 'TengPram', lengan: 'Panjang', ukuran: 'L', kategori: 'teu', status: 'diperiksa' },
  { no: 59, nama: 'Ahmad Jae', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa' },
  { no: 60, nama: 'Grace', lengan: 'Panjang', ukuran: '2XL', kategori: 'teu', status: 'diperiksa' },
  { no: 61, nama: 'Yulia Dewi', lengan: 'Panjang', ukuran: 'XL', kategori: 'teu', status: 'diperiksa' },
  { no: 62, nama: 'Ida Widaningsih', lengan: 'Panjang', ukuran: '3XL', kategori: 'teu', status: 'diperiksa' },
  { no: 63, nama: 'Endang Saraswati', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa' },
  { no: 64, nama: 'John Lemon', lengan: 'Panjang', ukuran: 'L', kategori: 'teu', status: 'diperiksa' },
  { no: 65, nama: 'Diah Peni', lengan: 'Pendek', ukuran: 'M', kategori: 'teu', status: 'diperiksa' },
  { no: 66, nama: 'Haris Utomo', lengan: 'Pendek', ukuran: 'L', kategori: 'go91', status: 'diperiksa' },
  { no: 67, nama: 'Dikdik', lengan: 'Pendek', ukuran: 'L', kategori: 'teu', status: 'diperiksa' },
  { no: 68, nama: 'Yani', lengan: 'Pendek', ukuran: 'XL', kategori: 'teu', status: 'diperiksa' },
  { no: 69, nama: 'Titik', lengan: 'Panjang', ukuran: '2XL', kategori: 'teu', status: 'diperiksa' },
  { no: 70, nama: 'Ntiw', lengan: 'Panjang', ukuran: 'XL', kategori: 'teu', status: 'diperiksa' },
  { no: 71, nama: 'Lia', lengan: 'Pendek', ukuran: 'L', kategori: 'teu', status: 'diperiksa' },
  { no: 72, nama: 'Manik', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa' },
  { no: 73, nama: 'Birin', lengan: 'Pendek', ukuran: 'S', kategori: 'go91', status: 'diperiksa' },
];

export function getInitialOrders(): OrderRecord[] {
  return RAW_ORDERS.map((order) => ({
    ...order,
    id: `o${order.no}`,
  }));
}

export function getStatusMeta(key: OrderStatus): StatusMeta {
  return STATUSES.find((s) => s.key === key) ?? STATUSES[0];
}

export function getCategoryMeta(key: OrderCategory): CategoryMeta {
  return CATEGORIES.find((c) => c.key === key) ?? CATEGORIES[0];
}

export function formatWibTime(iso?: string): string {
  if (!iso) return '';
  try {
    return (
      new Date(iso).toLocaleString('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }) + ' WIB'
    );
  } catch {
    return '';
  }
}

export function sortOrders(orders: OrderRecord[], mode: SortMode): OrderRecord[] {
  const copy = [...orders];
  const sizeRank: Record<ShirtSize, number> = {
    S: 1,
    M: 2,
    L: 3,
    XL: 4,
    '2XL': 5,
    '3XL': 6,
  };

  if (mode === 'no-asc') {
    return copy.sort((a, b) => a.no - b.no);
  }
  if (mode === 'ukuran') {
    return copy.sort(
      (a, b) =>
        sizeRank[a.ukuran] - sizeRank[b.ukuran] ||
        a.nama.localeCompare(b.nama, 'id') ||
        a.no - b.no
    );
  }
  return copy.sort(
    (a, b) =>
      a.nama.localeCompare(b.nama, 'id') ||
      a.lengan.localeCompare(b.lengan, 'id') ||
      a.no - b.no
  );
}

export function ordersToCsv(orders: OrderRecord[]): string {
  const header = ['No', 'Nama', 'Kategori', 'Lengan', 'Ukuran', 'Status', 'Diperbarui'];
  const escapeCell = (val: string | number) => {
    const str = String(val);
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const rows = orders.map((o) => [
    o.no,
    o.nama,
    getCategoryMeta(o.kategori).label,
    o.lengan,
    o.ukuran,
    getStatusMeta(o.status).label,
    o.diperbarui ? formatWibTime(o.diperbarui) : '',
  ]);
  return [header, ...rows].map((r) => r.map(escapeCell).join(',')).join('\n');
}
