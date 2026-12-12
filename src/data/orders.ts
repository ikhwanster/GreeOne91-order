export type OrderStatus =
  | 'diperiksa'
  | 'produksi'
  | 'selesai'
  | 'kirim'
  | 'diterima';

export type PaymentStatus = 'belum' | 'dp' | 'lunas' | 'cash';

export type ShippingStatus = 'belum' | 'dikirim';

export type TransferMethod =
  | 'belum'
  | 'transfer'
  | 'bca'
  | 'mandiri'
  | 'bri'
  | 'bni'
  | 'qris'
  | 'tunai'
  | 'lainnya';

export const PRICE_PENDEK = 125000;
export const PRICE_PANJANG = 135000;

export interface DpEntry {
  id: string;
  label: string;
  amount: number;
}

export const DEFAULT_DP_ENTRIES: DpEntry[] = [
  { id: 'dp1', label: 'DP 1', amount: 1800000 },
  { id: 'dp2', label: 'DP 2', amount: 3500000 },
];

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
  pembayaran: PaymentStatus;
  pengiriman: ShippingStatus;
  transfer: TransferMethod;
  catatanTransfer?: string;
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
  image: string;
  imageAlt: string;
}

export interface ProductPhoto {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  filterCategory?: OrderCategory;
  filterSleeve?: SleeveType;
}

export const DEFAULT_PRODUCT_VIDEO =
  '/assets/aistudio/iklan_greeone9135th_436fdc53.mp4';
export const DEFAULT_VIDEO_POSTER =
  '/assets/aistudio/cover_video_71e32995.png';

export const PRODUCT_GALLERY: ProductPhoto[] = [
  {
    id: 'front',
    title: 'Tampak Depan',
    subtitle: 'GreeOne91 · Military Green',
    image: '/assets/aistudio/military_green_front_eb0c5b45.png',
    imageAlt: 'Kaos GreeOne91 edisi 35 tahun warna military green tampak depan',
    filterCategory: 'front',
  },
  {
    id: 'teu-jadian',
    title: 'Teu Jadian',
    subtitle: '35th Bareng Tapi Teu Jadian',
    image: '/assets/aistudio/military_green_back_a58d1951.png',
    imageAlt: 'Kaos GreeOne91 tampak belakang desain 35th Bareng Tapi Teu Jadian',
    filterCategory: 'teu',
  },
  {
    id: 'jodoh-pendek',
    title: 'Jodoh Pendek',
    subtitle: '35th Bareng Teh Pek Jodoh',
    image: '/assets/aistudio/short_back_b3b732bc.png',
    imageAlt: 'Kaos GreeOne91 lengan pendek tampak belakang desain Pek Jodoh',
    filterCategory: 'jodoh',
    filterSleeve: 'Pendek',
  },
  {
    id: 'jodoh-panjang',
    title: 'Jodoh Panjang',
    subtitle: '35th Bareng Teh Pek Jodoh',
    image: '/assets/aistudio/Jodoh_back_688519ba.png',
    imageAlt: 'Kaos GreeOne91 lengan panjang tampak belakang desain Pek Jodoh',
    filterCategory: 'jodoh',
    filterSleeve: 'Panjang',
  },
];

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

export interface PaymentMeta {
  key: PaymentStatus;
  label: string;
  textClass: string;
  surfaceClass: string;
  borderClass: string;
}

export const PAYMENT_STATUSES: PaymentMeta[] = [
  {
    key: 'belum',
    label: 'Belum Bayar',
    textClass: 'text-rose-800 dark:text-rose-300',
    surfaceClass: 'bg-rose-50 dark:bg-rose-950/60',
    borderClass: 'border-rose-200 dark:border-rose-800/60',
  },
  {
    key: 'dp',
    label: 'DP / Sebagian',
    textClass: 'text-amber-800 dark:text-amber-300',
    surfaceClass: 'bg-amber-50 dark:bg-amber-950/60',
    borderClass: 'border-amber-200 dark:border-amber-800/60',
  },
  {
    key: 'lunas',
    label: 'Lunas',
    textClass: 'text-emerald-800 dark:text-emerald-300',
    surfaceClass: 'bg-emerald-50 dark:bg-emerald-950/60',
    borderClass: 'border-emerald-200 dark:border-emerald-800/60',
  },
  {
    key: 'cash',
    label: 'Cash',
    textClass: 'text-sky-800 dark:text-sky-300',
    surfaceClass: 'bg-sky-50 dark:bg-sky-950/60',
    borderClass: 'border-sky-200 dark:border-sky-800/60',
  },
];

export interface ShippingMeta {
  key: ShippingStatus;
  label: string;
  mobileLabel: string;
  textClass: string;
  surfaceClass: string;
  borderClass: string;
}

export const SHIPPING_STATUSES: ShippingMeta[] = [
  {
    key: 'belum',
    label: 'Belum',
    mobileLabel: 'Belum Dikirim',
    textClass: 'text-slate-700 dark:text-slate-300',
    surfaceClass: 'bg-slate-100 dark:bg-slate-800/80',
    borderClass: 'border-slate-200 dark:border-slate-700',
  },
  {
    key: 'dikirim',
    label: 'Dikirim',
    mobileLabel: 'Dikirim',
    textClass: 'text-blue-800 dark:text-blue-300',
    surfaceClass: 'bg-blue-50 dark:bg-blue-950/60',
    borderClass: 'border-blue-200 dark:border-blue-800/60',
  },
];

export interface TransferMeta {
  key: TransferMethod;
  label: string;
}

export const TRANSFER_METHODS: TransferMeta[] = [
  { key: 'belum', label: 'Belum Transfer' },
  { key: 'transfer', label: 'Sudah Transfer' },
  { key: 'bca', label: 'Transfer BCA' },
  { key: 'mandiri', label: 'Transfer Mandiri' },
  { key: 'bri', label: 'Transfer BRI' },
  { key: 'bni', label: 'Transfer BNI' },
  { key: 'qris', label: 'QRIS' },
  { key: 'tunai', label: 'Tunai' },
  { key: 'lainnya', label: 'Bank Lainnya' },
];

export const CATEGORIES: CategoryMeta[] = [
  {
    key: 'teu',
    label: 'Teu Jadian',
    description: 'Sablon depan dan belakang',
    image: '/assets/aistudio/military_green_back_a58d1951.png',
    imageAlt: 'Kaos GreeOne91 edisi 35 tahun varian Teu Jadian tampak belakang',
  },
  {
    key: 'jodoh',
    label: 'Jodoh',
    description: 'Sablon depan dan belakang',
    image: '/assets/aistudio/Jodoh_back_688519ba.png',
    imageAlt: 'Kaos GreeOne91 edisi 35 tahun varian Jodoh tampak belakang',
  },
  {
    key: 'front',
    label: 'FRONT',
    description: 'Sablon depan saja',
    image: '/assets/aistudio/military_green_front_eb0c5b45.png',
    imageAlt: 'Kaos GreeOne91 edisi 35 tahun sablon depan saja',
  },
  {
    key: 'go91',
    label: 'GO91',
    description: 'Sablon belakang GO91',
    image: '/assets/aistudio/military_green_front_eb0c5b45.png',
    imageAlt: 'Kaos GreeOne91 edisi 35 tahun varian GO91',
  },
];

export function getOrderProductImage(order: OrderRecord): {
  src: string;
  alt: string;
} {
  if (order.kategori === 'teu') {
    return {
      src: '/assets/aistudio/military_green_back_a58d1951.png',
      alt: 'Kaos GreeOne91 edisi 35 tahun varian Teu Jadian tampak belakang',
    };
  }
  if (order.kategori === 'jodoh') {
    if (order.lengan === 'Pendek') {
      return {
        src: '/assets/aistudio/short_back_b3b732bc.png',
        alt: 'Kaos GreeOne91 lengan pendek varian Jodoh tampak belakang',
      };
    }
    return {
      src: '/assets/aistudio/Jodoh_back_688519ba.png',
      alt: 'Kaos GreeOne91 lengan panjang varian Jodoh tampak belakang',
    };
  }
  return {
    src: '/assets/aistudio/military_green_front_eb0c5b45.png',
    alt: 'Kaos GreeOne91 edisi 35 tahun tampak depan',
  };
}

export const SHIRT_SIZES: ShirtSize[] = ['S', 'M', 'L', 'XL', '2XL', '3XL'];

export const BATCH_LABEL = 'Batch 1 · 6 Desember 2026';
export const INITIAL_UPDATED = '7 Des 2026, 15.20 WIB';

type RawSeedOrder = Omit<
  OrderRecord,
  'id' | 'pembayaran' | 'pengiriman' | 'transfer' | 'catatanTransfer'
> & {
  pembayaran?: PaymentStatus;
  pengiriman?: ShippingStatus;
  transfer?: TransferMethod;
  catatanTransfer?: string;
};

const RAW_ORDERS: RawSeedOrder[] = [
  { no: 1, nama: 'Uniek', lengan: 'Pendek', ukuran: 'L', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 2, nama: 'Day', lengan: 'Panjang', ukuran: 'L', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 3, nama: 'Tenti', lengan: 'Panjang', ukuran: 'XL', kategori: 'jodoh', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 4, nama: 'Tenti', lengan: 'Pendek', ukuran: 'XL', kategori: 'jodoh', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 5, nama: 'Ruri', lengan: 'Panjang', ukuran: 'L', kategori: 'jodoh', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 6, nama: 'Ruri', lengan: 'Pendek', ukuran: '2XL', kategori: 'jodoh', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 7, nama: 'Reen', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa', pembayaran: 'cash', transfer: 'belum' },
  { no: 8, nama: 'Juber', lengan: 'Panjang', ukuran: '2XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 9, nama: 'Andy Noviadi', lengan: 'Panjang', ukuran: 'XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 10, nama: 'Sherly', lengan: 'Pendek', ukuran: 'XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 11, nama: 'Ayi Tata', lengan: 'Panjang', ukuran: 'L', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 12, nama: 'Tris', lengan: 'Panjang', ukuran: '3XL', kategori: 'go91', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 13, nama: 'Fifi Natifa', lengan: 'Panjang', ukuran: '2XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 14, nama: 'Mang Ucup', lengan: 'Pendek', ukuran: 'XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 15, nama: 'Agus Sandi', lengan: 'Panjang', ukuran: '3XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 16, nama: 'Tety Mulyati', lengan: 'Panjang', ukuran: 'XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'belum', transfer: 'belum' },
  { no: 17, nama: 'Mylan', lengan: 'Pendek', ukuran: 'M', kategori: 'teu', status: 'diperiksa', pembayaran: 'belum', transfer: 'belum' },
  { no: 18, nama: "Wid's", lengan: 'Pendek', ukuran: '3XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 19, nama: 'MD', lengan: 'Pendek', ukuran: '2XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 20, nama: 'Sobrih', lengan: 'Pendek', ukuran: 'S', kategori: 'go91', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 21, nama: 'Aos', lengan: 'Panjang', ukuran: '2XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 22, nama: 'Angki', lengan: 'Panjang', ukuran: 'L', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 23, nama: 'Budiman', lengan: 'Pendek', ukuran: 'M', kategori: 'teu', status: 'diperiksa', pembayaran: 'belum', transfer: 'belum' },
  { no: 24, nama: 'Indra Setiawan', lengan: 'Pendek', ukuran: 'XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 25, nama: 'Slamet Riyadi', lengan: 'Pendek', ukuran: 'L', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 26, nama: 'Soni', lengan: 'Panjang', ukuran: 'XL', kategori: 'go91', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 27, nama: 'Tatang', lengan: 'Pendek', ukuran: 'XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 28, nama: 'Windy', lengan: 'Panjang', ukuran: 'XL', kategori: 'go91', status: 'diperiksa', pembayaran: 'cash', transfer: 'belum' },
  { no: 29, nama: 'Yeti', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa', pembayaran: 'belum', transfer: 'belum' },
  { no: 30, nama: 'Neneng Zaenar', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 31, nama: 'Neneng Sulis', lengan: 'Panjang', ukuran: 'XL', kategori: 'go91', status: 'diperiksa', pembayaran: 'belum', transfer: 'belum' },
  { no: 32, nama: 'Santi R', lengan: 'Pendek', ukuran: '2XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 33, nama: 'Triset', lengan: 'Pendek', ukuran: '3XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 34, nama: 'Rustiasari', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 35, nama: 'M. Ihsan', lengan: 'Pendek', ukuran: 'L', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 36, nama: 'Rieny Manan', lengan: 'Panjang', ukuran: '3XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 37, nama: 'Denram', lengan: 'Pendek', ukuran: 'M', kategori: 'front', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 38, nama: 'Dody', lengan: 'Pendek', ukuran: 'XL', kategori: 'jodoh', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 39, nama: 'Dody', lengan: 'Panjang', ukuran: 'L', kategori: 'jodoh', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 40, nama: 'Pipit', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa', pembayaran: 'belum', transfer: 'belum' },
  { no: 41, nama: 'Imas Hasanah', lengan: 'Panjang', ukuran: '2XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 42, nama: 'Taopik', lengan: 'Pendek', ukuran: '2XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 43, nama: 'Acoel', lengan: 'Pendek', ukuran: 'L', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 44, nama: 'Agus Rahmawan', lengan: 'Pendek', ukuran: 'L', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 45, nama: 'Hanny', lengan: 'Panjang', ukuran: 'S', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 46, nama: 'Alin', lengan: 'Pendek', ukuran: '3XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'belum', transfer: 'belum' },
  { no: 47, nama: 'Alin', lengan: 'Panjang', ukuran: '3XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'belum', transfer: 'belum' },
  { no: 48, nama: 'Heri W', lengan: 'Pendek', ukuran: '2XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 49, nama: 'M. Iksan', lengan: 'Pendek', ukuran: 'M', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 50, nama: 'M. Iksan', lengan: 'Pendek', ukuran: 'L', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 51, nama: 'Iwan Fox', lengan: 'Panjang', ukuran: 'XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 52, nama: 'Eki', lengan: 'Panjang', ukuran: '3XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'belum', transfer: 'belum' },
  { no: 53, nama: 'Samsul Buchori', lengan: 'Pendek', ukuran: '3XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 54, nama: 'Norma', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 55, nama: 'Yanti Un', lengan: 'Panjang', ukuran: 'XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'belum', transfer: 'belum' },
  { no: 56, nama: 'Joy', lengan: 'Pendek', ukuran: 'M', kategori: 'teu', status: 'diperiksa', pembayaran: 'cash', transfer: 'belum' },
  { no: 57, nama: 'Cahyo', lengan: 'Pendek', ukuran: 'L', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 58, nama: 'TengPram', lengan: 'Panjang', ukuran: 'L', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 59, nama: 'Ahmad Jae', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 60, nama: 'Grace', lengan: 'Panjang', ukuran: '2XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 61, nama: 'Yulia Dewi', lengan: 'Panjang', ukuran: 'XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 62, nama: 'Ida Widaningsih', lengan: 'Panjang', ukuran: '3XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 63, nama: 'Endang Saraswati', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 64, nama: 'John Lemon', lengan: 'Panjang', ukuran: 'L', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 65, nama: 'Diah Peni', lengan: 'Pendek', ukuran: 'M', kategori: 'teu', status: 'diperiksa', pembayaran: 'belum', transfer: 'belum' },
  { no: 66, nama: 'Haris Utomo', lengan: 'Pendek', ukuran: 'L', kategori: 'go91', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 67, nama: 'Dikdik', lengan: 'Pendek', ukuran: 'L', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 68, nama: 'Yani', lengan: 'Pendek', ukuran: 'XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 69, nama: 'Titik', lengan: 'Panjang', ukuran: '2XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'belum', transfer: 'belum' },
  { no: 70, nama: 'Ntiw', lengan: 'Panjang', ukuran: 'XL', kategori: 'teu', status: 'diperiksa', pembayaran: 'lunas', transfer: 'transfer' },
  { no: 71, nama: 'Lia', lengan: 'Pendek', ukuran: 'L', kategori: 'teu', status: 'diperiksa', pembayaran: 'belum', transfer: 'belum' },
  { no: 72, nama: 'Manik', lengan: 'Panjang', ukuran: 'M', kategori: 'teu', status: 'diperiksa', pembayaran: 'belum', transfer: 'belum' },
];

export function getInitialOrders(): OrderRecord[] {
  return RAW_ORDERS.map((order) => ({
    ...order,
    id: `o${order.no}`,
    pembayaran: order.pembayaran ?? 'belum',
    pengiriman: order.pengiriman ?? 'belum',
    transfer: order.transfer ?? 'belum',
    catatanTransfer: order.catatanTransfer ?? '',
  }));
}

export function getStatusMeta(key: OrderStatus): StatusMeta {
  return STATUSES.find((s) => s.key === key) ?? STATUSES[0];
}

export function getPaymentMeta(key: PaymentStatus): PaymentMeta {
  return PAYMENT_STATUSES.find((p) => p.key === key) ?? PAYMENT_STATUSES[0];
}

export function getShippingMeta(key: ShippingStatus): ShippingMeta {
  return SHIPPING_STATUSES.find((s) => s.key === key) ?? SHIPPING_STATUSES[0];
}

export function getTransferMeta(key: TransferMethod): TransferMeta {
  return TRANSFER_METHODS.find((t) => t.key === key) ?? TRANSFER_METHODS[0];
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

export function getOrderPrice(
  order: Pick<OrderRecord, 'lengan' | 'pembayaran'>
): number {
  if (order.pembayaran === 'cash') return 0;
  return order.lengan === 'Panjang' ? PRICE_PANJANG : PRICE_PENDEK;
}

export function formatRupiah(amount: number): string {
  return 'Rp ' + amount.toLocaleString('id-ID');
}

export function ordersToCsv(
  orders: OrderRecord[],
  includeAdminFields = false
): string {
  const header = includeAdminFields
    ? [
        'No',
        'Nama',
        'Kategori',
        'Lengan',
        'Ukuran',
        'Harga',
        'Status Produksi',
        'Pembayaran',
        'Pengiriman',
        'Transfer',
        'Catatan Transfer',
        'Diperbarui',
      ]
    : ['No', 'Nama', 'Kategori', 'Lengan', 'Ukuran', 'Status', 'Pengiriman', 'Diperbarui'];
  const escapeCell = (val: string | number) => {
    const str = String(val);
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const rows = orders.map((o) =>
    includeAdminFields
      ? [
          o.no,
          o.nama,
          getCategoryMeta(o.kategori).label,
          o.lengan,
          o.ukuran,
          getOrderPrice(o),
          getStatusMeta(o.status).label,
          getPaymentMeta(o.pembayaran).label,
          getShippingMeta(o.pengiriman).label,
          getTransferMeta(o.transfer).label,
          o.catatanTransfer ?? '',
          o.diperbarui ? formatWibTime(o.diperbarui) : '',
        ]
      : [
          o.no,
          o.nama,
          getCategoryMeta(o.kategori).label,
          o.lengan,
          o.ukuran,
          getStatusMeta(o.status).label,
          getShippingMeta(o.pengiriman).label,
          o.diperbarui ? formatWibTime(o.diperbarui) : '',
        ]
  );
  return [header, ...rows].map((r) => r.map(escapeCell).join(',')).join('\n');
}
