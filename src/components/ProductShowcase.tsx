import React, { useEffect, useState } from 'react';
import { Expand, Film, Image as ImageIcon, RotateCcw, Upload, X } from 'lucide-react';
import {
  DEFAULT_PRODUCT_VIDEO,
  DEFAULT_VIDEO_POSTER,
  OrderCategory,
  OrderRecord,
  PRODUCT_GALLERY,
  ProductPhoto,
  SleeveType,
} from '../data/orders';

interface ProductShowcaseProps {
  orders: OrderRecord[];
  activeCategory: OrderCategory | '';
  activeSleeve: SleeveType | '';
  onSelectFilter: (category: OrderCategory | '', sleeve?: SleeveType | '') => void;
  canEdit: boolean;
  videoUrl: string;
  onChangeVideoUrl: (url: string) => void;
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (
      parsed.hostname.includes('youtube.com') &&
      parsed.searchParams.get('v')
    ) {
      return `https://www.youtube.com/embed/${parsed.searchParams.get('v')}?rel=0`;
    }
    if (parsed.hostname === 'youtu.be' && parsed.pathname.slice(1)) {
      return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}?rel=0`;
    }
  } catch {
    return null;
  }
  return null;
}

export const ProductShowcase: React.FC<ProductShowcaseProps> = ({
  orders,
  activeCategory,
  activeSleeve,
  onSelectFilter,
  canEdit,
  videoUrl,
  onChangeVideoUrl,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [previewPhoto, setPreviewPhoto] = useState<ProductPhoto | null>(null);
  const [showVideoInput, setShowVideoInput] = useState(false);
  const [draftUrl, setDraftUrl] = useState(videoUrl);

  useEffect(() => {
    setDraftUrl(videoUrl);
  }, [videoUrl]);

  useEffect(() => {
    if (!previewPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewPhoto(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewPhoto]);

  const youtubeEmbed = getYouTubeEmbedUrl(videoUrl);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    onChangeVideoUrl(objectUrl);
    setShowVideoInput(false);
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

  const handleSaveVideoUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftUrl.trim();
    if (!trimmed || !isSafeVideoUrl(trimmed)) return;
    onChangeVideoUrl(trimmed);
    setShowVideoInput(false);
  };

  const countMatching = (photo: ProductPhoto) =>
    orders.filter((o) => {
      if (photo.filterCategory && o.kategori !== photo.filterCategory) {
        return false;
      }
      if (photo.filterSleeve && o.lengan !== photo.filterSleeve) {
        return false;
      }
      return true;
    }).length;

  return (
    <section
      id="katalog"
      aria-label="Video dan galeri produk kaos 35 tahun GreeOne91"
      className="mt-6 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg">
            Video & Galeri Produk Edisi 35 Tahun
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Video pratinjau resmi dan foto desain kaos Military Green Batch 1.
          </p>
        </div>

        {canEdit && (
          <div className="flex items-center gap-2">
            {videoUrl !== DEFAULT_PRODUCT_VIDEO && (
              <button
                type="button"
                onClick={() => {
                  onChangeVideoUrl(DEFAULT_PRODUCT_VIDEO);
                  setShowVideoInput(false);
                }}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Video bawaan
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowVideoInput((prev) => !prev)}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Film className="h-3.5 w-3.5" />
              {showVideoInput ? 'Tutup editor video' : 'Ganti video'}
            </button>
          </div>
        )}
      </div>

      {canEdit && showVideoInput && (
        <form
          onSubmit={handleSaveVideoUrl}
          className="mb-4 flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50 sm:flex-row sm:items-center"
        >
          <input
            type="url"
            value={draftUrl}
            onChange={(e) => setDraftUrl(e.target.value)}
            placeholder="Tempel URL video MP4 atau tautan YouTube…"
            aria-label="URL video produk"
            className="min-h-[42px] min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:text-sm"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className="min-h-[42px] cursor-pointer rounded-lg bg-blue-700 px-3.5 text-xs font-semibold text-white hover:bg-blue-800 dark:bg-blue-500 dark:text-slate-950"
            >
              Terapkan URL
            </button>
            <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
              <Upload className="h-3.5 w-3.5" />
              <span>Unggah MP4</span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        {/* Vertical 9:16 Product Video Player */}
        <div className="flex flex-col items-center lg:col-span-4">
          <div className="relative aspect-[9/16] max-h-[460px] w-full max-w-[280px] overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-800">
            {youtubeEmbed ? (
              <iframe
                src={youtubeEmbed}
                title="Video iklan kaos 35 tahun GreeOne91"
                className="h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                key={videoUrl}
                src={videoUrl}
                poster={DEFAULT_VIDEO_POSTER}
                controls
                playsInline
                preload="metadata"
                className="h-full w-full object-cover"
              >
                Peramban Anda tidak mendukung pemutar video HTML5.
              </video>
            )}
          </div>
          <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
            Video Iklan Kaos 35 Tahun GreeOne91
          </p>
        </div>

        {/* 4 Uploaded Product Photos */}
        <div className="grid grid-cols-2 gap-3 lg:col-span-8">
          {PRODUCT_GALLERY.map((photo) => {
            const count = countMatching(photo);
            const isActive =
              Boolean(photo.filterCategory) &&
              activeCategory === photo.filterCategory &&
              (photo.filterSleeve ? activeSleeve === photo.filterSleeve : true);
            const hasFailed = Boolean(failedImages[photo.id]);

            return (
              <div
                key={photo.id}
                className={`group flex flex-col overflow-hidden rounded-xl border transition-colors ${
                  isActive
                    ? 'border-blue-700 bg-blue-50/40 dark:border-blue-400 dark:bg-blue-950/20'
                    : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/30'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setPreviewPhoto(photo)}
                  aria-label={`Perbesar foto ${photo.title}`}
                  className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-white p-2 sm:aspect-square"
                >
                  {hasFailed ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-lg bg-white p-3 text-slate-500">
                      <ImageIcon className="h-5 w-5" />
                      <span className="text-xs font-semibold">{photo.title}</span>
                    </div>
                  ) : (
                    <img
                      src={photo.image}
                      alt={photo.imageAlt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [photo.id]: true,
                        }))
                      }
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950/65 text-white opacity-90 backdrop-blur-xs transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <Expand className="h-3.5 w-3.5" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!photo.filterCategory) return;
                    if (isActive) {
                      onSelectFilter('', '');
                    } else {
                      onSelectFilter(photo.filterCategory, photo.filterSleeve || '');
                    }
                  }}
                  aria-pressed={isActive}
                  className="flex min-h-[56px] w-full cursor-pointer flex-col justify-center border-t border-slate-200 px-3 py-2.5 text-left transition-colors hover:bg-slate-100/80 dark:border-slate-800 dark:hover:bg-slate-800/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100 sm:text-sm">
                      {photo.title}
                    </span>
                    <span className="font-mono-tabular shrink-0 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {count} pcs
                    </span>
                  </div>
                  <span className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {photo.subtitle}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Product Photo Lightbox Modal */}
      {previewPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-product-title"
          onClick={() => setPreviewPhoto(null)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 backdrop-blur-[2px] sm:items-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="pb-safe w-full overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:max-w-lg sm:rounded-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800 sm:px-5">
              <div>
                <h3
                  id="preview-product-title"
                  className="font-display text-base font-bold text-slate-900 dark:text-slate-100"
                >
                  {previewPhoto.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {previewPhoto.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                aria-label="Tutup pratinjau gambar"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="aspect-square max-h-[60vh] w-full bg-white p-4">
              <img
                src={previewPhoto.image}
                alt={previewPhoto.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-3.5 dark:border-slate-800 sm:px-5">
              <span className="tabular-nums text-xs text-slate-600 dark:text-slate-400">
                {countMatching(previewPhoto)} pesanan terkait desain ini
              </span>
              {previewPhoto.filterCategory && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectFilter(
                      previewPhoto.filterCategory!,
                      previewPhoto.filterSleeve || ''
                    );
                    setPreviewPhoto(null);
                    document
                      .getElementById('daftar-pesanan')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="min-h-[42px] cursor-pointer rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
                >
                  Lihat daftar pemesan
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
