"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { type MediaValue, itemsFromValue, type MediaItem, faviconFor, normalizeUrl } from "./mediaUtils";

/**
 * MediaCard — thumbnail kecil yang saat diklik/tahan menampilkan
 * judul & deskripsi dari MediaItem itu sendiri (bukan dari project/honor).
 *
 * Behaviour:
 *  - kind="image" → klik biasa → popup judul+deskripsi+gambar
 *  - kind="link"  → klik langsung buka URL; TAHAN ≥500ms → popup judul+deskripsi
 */

export interface MediaCardItem {
  kind: "link" | "image";
  url: string;
  title: string;
  description: string;
  thumbnail?: string;
}

interface Props {
  item: MediaCardItem;
  /** Ukuran wrapper */
  className?: string;
  /** Callback ekstra saat popup ditutup */
  onPopupClose?: () => void;
}

const LONG_PRESS_MS = 500;

export default function MediaCard({ item, className = "", onPopupClose }: Props) {
  const [popupOpen, setPopupOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLongRef = useRef(false);

  // Tutup popup saat klik di luar
  useEffect(() => {
    if (!popupOpen) return;
    const handler = (e: MouseEvent) => {
      setPopupOpen(false);
      onPopupClose?.();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [popupOpen, onPopupClose]);

  // Gambar: klik biasa → popup
  const handleImageClick = () => {
    setPopupOpen(true);
  };

  // Link: tahan lama → popup
  const startLongPress = useCallback(() => {
    isLongRef.current = false;
    timerRef.current = setTimeout(() => {
      isLongRef.current = true;
      setPopupOpen(true);
    }, LONG_PRESS_MS);
  }, []);

  const endLongPress = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      // Klik singkat → buka link (hanya jika bukan long press)
      if (!isLongRef.current && item.kind === "link") {
        window.open(item.url, "_blank", "noopener,noreferrer");
      }
    },
    [item.kind, item.url]
  );

  const cancelLongPress = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const imgSrc = item.kind === "image" ? item.url : (item.thumbnail || "");
  const displaySrc = imgSrc;

  return (
    <div className={`relative ${className}`}>
      {item.kind === "image" ? (
        // Gambar — klik langsung buka popup
        <button
          type="button"
          onClick={handleImageClick}
          className="w-full h-full block cursor-pointer"
          aria-label={`Lihat gambar: ${item.title}`}
        >
          <img
            src={displaySrc}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        </button>
      ) : (
        // Link — tahan lama untuk popup, klik singkat buka URL
        <div
          role="button"
          tabIndex={0}
          onMouseDown={startLongPress}
          onMouseUp={endLongPress}
          onMouseLeave={cancelLongPress}
          onTouchStart={startLongPress}
          onTouchEnd={endLongPress}
          onTouchMove={cancelLongPress}
          className="w-full h-full select-none cursor-pointer"
          title="Tahan untuk melihat detail"
          aria-label={`Buka link: ${item.title}`}
        >
          {displaySrc ? (
            <img
              src={displaySrc}
              alt={item.title}
              className="w-full h-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).style.opacity = "0.3"; }}
            />
          ) : (
            // Fallback icon globe untuk link tanpa thumbnail
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
              <svg className="w-8 h-8 text-[#1E3A8A]/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </div>
          )}
        </div>
      )}

      {/* POPUP judul + deskripsi — muncul di atas thumbnail */}
      {popupOpen && (
        <div
          className="absolute z-50 bottom-full left-0 mb-2 w-64 rounded-xl border border-gray-200 bg-white shadow-2xl overflow-hidden"
          onMouseDown={(e) => e.stopPropagation()}
        >
          {/* Thumbnail besar */}
          {displaySrc && (
            <div className="w-full h-32 bg-gradient-to-br from-blue-50 to-indigo-100 overflow-hidden">
              <img
                src={displaySrc}
                alt={item.title}
                className="w-full h-full object-cover"
                onError={(e) => { (e.target as HTMLImageElement).style.opacity = "0.3"; }}
              />
            </div>
          )}
          {/* Judul + deskripsi */}
          <div className="p-3 space-y-1">
            <p className="text-[14px] font-semibold text-gray-900 line-clamp-2">{item.title}</p>
            {item.description && (
              <p className="text-[13px] text-gray-500 line-clamp-3 leading-relaxed">{item.description}</p>
            )}
            {item.kind === "link" && (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 mt-1 text-[12px] text-[#1E3A8A] font-semibold hover:underline"
                onMouseDown={(e) => e.stopPropagation()}
              >
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                  <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/>
                </svg>
                Buka tautan
              </a>
            )}
          </div>
          {/* Tombol tutup */}
          <button
            type="button"
            onClick={() => { setPopupOpen(false); onPopupClose?.(); }}
            className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * MediaItemList — render daftar MediaItem dari MediaValue.items
 * sebagai thumbnail-thumbnail kecil yang bisa diklik untuk melihat
 * judul + deskripsi dari item tersebut.
 *
 * Design thumbnail tidak berubah — hanya ditambah popup behavior.
 */





export function MediaItemList({
  media,
  thumbClassName = "w-full h-28 sm:w-40 sm:h-28",
}: {
  media: MediaValue;
  thumbClassName?: string;
}) {
  const items = itemsFromValue(media);
  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-3 mt-4">
      {items.map((item) => (
        <div
          key={item.id}
          className="relative flex-shrink-0 rounded-xl overflow-hidden border border-gray-200 shadow-xs bg-gray-100"
          style={{ width: "160px", height: "112px" }}
        >
          <MediaCard
            item={item}
            className="w-full h-full"
          />
        </div>
      ))}
    </div>
  );
}

/**
 * HonorMediaThumb — thumbnail media untuk section Penghargaan (Honors).
 *
 * Tampilan: gambar saja, TANPA label/nama di dalam gambar — persis seperti
 * thumbnail pada kartu Proyek (lihat referensi gambar).
 *
 * Judul & deskripsi media hanya muncul saat thumbnail DIKLIK, lewat lightbox
 * pratinjau — dan yang ditampilkan adalah JUDUL + DESKRIPSI dari media
 * (gambar/thumbnail link) itu sendiri, BUKAN judul penghargaan.
 *
 * Komponen ini berdiri sendiri (tidak mengubah bagian lain) dan hanya
 * dipanggil dari daftar penghargaan menggantikan MediaItemList.
 */




interface LightboxState {
  imageUrl: string;
  title: string;
  description?: string;
  linkUrl?: string;
}

export function HonorMediaThumb({ media }: { media: MediaValue }) {
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  // Tutup lightbox dengan tombol Escape
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  const items = itemsFromValue(media);
  if (items.length === 0) return null;

  const openLightbox = (item: MediaItem) => {
    setLightbox({
      imageUrl: item.kind === "image" ? item.url : item.thumbnail || "",
      title: item.title,
      description: item.description,
      linkUrl: item.kind === "link" ? item.url : undefined,
    });
  };

  return (
    <>
      {/* Thumbnail — gambar saja, tanpa nama/label di dalamnya */}
      <div className="flex flex-wrap gap-3 mt-4">
        {items.map((item) => {
          const thumbSrc = item.kind === "image" ? item.url : item.thumbnail || "";
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => openLightbox(item)}
              className="relative group flex-shrink-0 w-full sm:w-[440px] h-32 rounded-xl overflow-hidden border border-blue-200/80 shadow-sm bg-gradient-to-br from-blue-50 to-indigo-100 cursor-pointer"
              title={item.title || "Lihat media"}
              aria-label={`Lihat media: ${item.title}`}
            >
              {thumbSrc ? (
                <>
                  <img
                    src={thumbSrc}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.opacity = "0.3";
                    }}
                  />
                  {/* Efek bagian bawah membaur halus: blur yang di-mask (tanpa garis) + gelap gradient */}
                  <div
                    className="absolute bottom-0 left-0 right-0 h-24 backdrop-blur-[3px] pointer-events-none"
                    style={{
                      WebkitMaskImage:
                        "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 100%)",
                      maskImage:
                        "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 100%)",
                    }}
                  />
                  <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-gray-900/55 via-gray-900/22 to-transparent pointer-events-none" />
                </>
              ) : item.kind === "link" ? (
                <span className="flex w-full h-full items-center justify-center text-[#1E3A8A]">
                  <img
                    src={faviconFor(item.url)}
                    alt="Ikon tautan"
                    className="w-12 h-12 object-contain"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "/img/default-kursus/gambar-kosong.png";
                    }}
                  />
                </span>
              ) : (
                <span className="flex w-full h-full items-center justify-center text-[#1E3A8A]">
                  <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="1.5" />
                    <circle cx="9" cy="9" r="1.6" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M3.5 16l5-5 4 4 3-3 5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* LIGHTBOX: pratinjau media + judul & deskripsi media */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[70] bg-gray-900/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightbox(null);
          }}
        >
          <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col items-center">
            {/* Tombol tutup */}
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="absolute -top-1 right-0 sm:-top-2 sm:-right-2 z-10 w-10 h-10 rounded-full bg-white/95 text-gray-700 hover:bg-white hover:text-gray-900 flex items-center justify-center shadow-lg transition-colors cursor-pointer"
              aria-label="Tutup pratinjau"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>

            {/* Gambar */}
            <div className="relative w-full flex items-center justify-center rounded-2xl overflow-hidden bg-black/20 shadow-2xl">
              {lightbox.imageUrl ? (
                <img
                  src={lightbox.imageUrl}
                  alt={lightbox.title}
                  className="max-w-full max-h-[74vh] object-contain"
                />
              ) : lightbox.linkUrl ? (
                <div className="w-full h-64 sm:h-96 flex flex-col items-center justify-center gap-4">
                  <img
                    src={faviconFor(lightbox.linkUrl)}
                    alt="Ikon tautan"
                    className="w-20 h-20 object-contain rounded-2xl bg-white p-3 shadow-lg"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "/img/default-kursus/gambar-kosong.png";
                    }}
                  />
                  <p className="text-[15px] font-medium text-white/80">Pratinjau tautan</p>
                </div>
              ) : (
                <div className="w-full h-64 sm:h-96 flex flex-col items-center justify-center text-white/70 gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="1.5" />
                    <circle cx="9" cy="9" r="1.6" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M3.5 16l5-5 4 4 3-3 5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <p className="text-[15px] font-medium">Gambar belum tersedia</p>
                </div>
              )}

              {/* Badge panah tautan — klik langsung menuju URL */}
              {lightbox.linkUrl && (
                <a
                  href={normalizeUrl(lightbox.linkUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute bottom-3 right-3 w-11 h-11 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white flex items-center justify-center shadow-lg ring-2 ring-white/90 transition-colors cursor-pointer"
                  title="Buka tautan"
                  aria-label="Buka tautan"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M7 17L17 7M9 7h8v8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              )}
            </div>

            {/* Baris bawah: judul + deskripsi media + tombol tautan */}
            <div className="w-full mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl shadow-lg px-5 py-4">
              <div className="min-w-0">
                <h4 className="text-[17px] font-bold text-gray-900 leading-snug truncate">
                  {lightbox.title}
                </h4>
                <p className="text-[13px] text-gray-500 mt-0.5">
                  {lightbox.description || "Pratinjau media"}
                </p>
              </div>

              {lightbox.linkUrl && (
                <a
                  href={normalizeUrl(lightbox.linkUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0 inline-flex items-center gap-2 px-6 h-12 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-[15px] font-semibold transition-colors shadow-sm cursor-pointer"
                >
                  <span>Buka Tautan</span>
                  <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M7 17L17 7M9 7h8v8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
