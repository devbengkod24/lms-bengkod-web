"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  MAX_MEDIA_ITEMS,
  faviconFor,
  hostFor,
  itemsFromValue,
  newMediaId,
  normalizeUrl,
  previewImageFor,
  readFileAsDataUrl,
  suggestTitleFromUrl,
  titleFromFileName,
  validateImageFile,
  valueFromItems,
} from "./mediaUtils";
import type { MediaItem, MediaKind, MediaValue } from "./mediaUtils";

// Tipe tetap bisa diimpor dari "./MediaPicker" (kompatibel dengan kode lama).
export type { MediaItem, MediaKind, MediaValue } from "./mediaUtils";

// ============================================================
// ICONS
// ============================================================
function Svg({
  className = "w-4 h-4",
  strokeWidth = 2,
  children,
}: {
  className?: string;
  strokeWidth?: number;
  children: React.ReactNode;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const CloseIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <Svg className={className}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </Svg>
);

const TrashIcon = ({ className }: { className?: string }) => (
  <Svg className={className}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </Svg>
);

const PencilIcon = ({ className }: { className?: string }) => (
  <Svg className={className}>
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </Svg>
);

const LinkIcon = ({ className }: { className?: string }) => (
  <Svg className={className}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </Svg>
);

const ImageIcon = ({ className, strokeWidth }: { className?: string; strokeWidth?: number }) => (
  <Svg className={className} strokeWidth={strokeWidth}>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <path d="M21 15l-5-5L5 21" />
  </Svg>
);

const PlusIcon = ({ className }: { className?: string }) => (
  <Svg className={className}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </Svg>
);

// ============================================================
// THUMBNAIL — mencoba beberapa sumber berurutan, lalu ikon umum.
//   gambar : gambar itu sendiri
//   link   : thumbnail kustom → pratinjau GitHub → favicon situs
// ============================================================
function MediaThumb({
  kind,
  url,
  thumbnail,
  large = false,
}: {
  kind: MediaKind;
  url: string;
  thumbnail?: string;
  large?: boolean;
}) {
  const sources = useMemo(() => {
    const list: { src: string; icon: boolean }[] = [];
    if (kind === "image") {
      if (url) list.push({ src: url, icon: false });
    } else {
      if (thumbnail) list.push({ src: thumbnail, icon: false });
      const og = previewImageFor(url);
      if (og) list.push({ src: og, icon: false });
      const fav = faviconFor(url);
      if (fav) list.push({ src: fav, icon: true });
    }
    return list;
  }, [kind, url, thumbnail]);

  const [idx, setIdx] = useState(0);
  useEffect(() => {
    setIdx(0);
  }, [sources]);

  const current = sources[idx];

  if (!current) {
    return <ImageIcon className={large ? "w-12 h-12 text-[#1E3A8A]/60" : "w-7 h-7 text-[#1E3A8A]/60"} strokeWidth={1.6} />;
  }

  return (
    <img
      key={current.src}
      src={current.src}
      alt=""
      onError={() => setIdx((i) => i + 1)}
      className={
        current.icon
          ? large
            ? "w-14 h-14 object-contain"
            : "w-9 h-9 object-contain"
          : "w-full h-full object-cover"
      }
    />
  );
}

// ============================================================
// DIALOG "TAMBAHKAN MEDIA"
//   Link   : tempel tautan → Tambahkan → judul, deskripsi, thumbnail
//   Gambar : pilih berkas  →            judul, deskripsi, thumbnail
// Dirender lewat portal agar tidak berada di dalam <form> modal proyek.
// ============================================================
const FIELD_BASE =
  "w-full rounded-md border bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all";
const FIELD_OK =
  "border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A]";
const FIELD_ERR = "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500";
const PILL_OUTLINE =
  "px-5 py-2 rounded-full border border-gray-300 text-[14px] font-semibold text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer";

const DESC_MAX = 500;

type DialogState = {
  kind: MediaKind;
  editing: MediaItem | null;
  pendingImage: { dataUrl: string; name: string } | null;
};

function MediaDialog({
  kind,
  editing,
  pendingImage,
  onSave,
  onClose,
}: DialogState & {
  onSave: (item: MediaItem) => void;
  onClose: () => void;
}) {
  const isLink = kind === "link";

  const [url, setUrl] = useState(isLink && editing ? editing.url : "");
  const [stage, setStage] = useState<"paste" | "details">(isLink && !editing ? "paste" : "details");
  const [urlError, setUrlError] = useState("");

  const [title, setTitle] = useState(
    editing ? editing.title : pendingImage ? titleFromFileName(pendingImage.name) : ""
  );
  const [titleTouched, setTitleTouched] = useState(Boolean(editing));
  const [titleVisited, setTitleVisited] = useState(false);
  const [description, setDescription] = useState(editing?.description ?? "");

  // link : thumbnail kustom (opsional).  gambar : gambar itu sendiri.
  const [thumbnail, setThumbnail] = useState(
    isLink ? editing?.thumbnail ?? "" : editing?.url ?? pendingImage?.dataUrl ?? ""
  );
  const [fileError, setFileError] = useState("");
  const thumbRef = useRef<HTMLInputElement | null>(null);

  const normalized = normalizeUrl(url);

  // Esc hanya menutup dialog ini, bukan modal proyek di belakangnya.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  const addLink = () => {
    if (!normalized) {
      setUrlError("Tautan tidak valid. Contoh: github.com/username/repo");
      return;
    }
    setUrlError("");
    if (!titleTouched) setTitle(suggestTitleFromUrl(normalized));
    setStage("details");
  };

  const onThumbFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const err = validateImageFile(file);
    if (err) {
      setFileError(err);
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setFileError("");
      setThumbnail(dataUrl);
      if (!isLink && !titleTouched) setTitle(titleFromFileName(file.name));
    } catch {
      setFileError("Gagal membaca berkas. Coba lagi.");
    }
  };

  const canSave =
    stage === "details" && title.trim().length > 0 && (isLink ? Boolean(normalized) : Boolean(thumbnail));

  const save = () => {
    if (!canSave) return;
    onSave({
      id: editing?.id ?? newMediaId(),
      kind,
      url: isLink ? normalized : thumbnail,
      title: title.trim(),
      description: description.trim(),
      thumbnail: isLink ? thumbnail || undefined : thumbnail,
    });
  };

  const titleError = titleVisited && !title.trim() ? "Judul wajib diisi." : "";
  const hasOgPreview = Boolean(previewImageFor(normalized));

  return (
    <div
      className="fixed inset-0 z-[100] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="media-dialog-title"
        className="bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        style={{ width: "min(560px, calc(100vw - 32px))", maxHeight: "min(92vh, 720px)" }}
      >
        {/* HEADER */}
        <div className="px-6 py-5 border-b border-gray-200 flex items-center justify-between">
          <h3 id="media-dialog-title" className="text-[20px] font-bold text-gray-900 tracking-tight">
            {editing ? "Edit media" : "Tambahkan media"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {/* LINK: tempel tautan */}
          {isLink && (
            <div className="space-y-1.5">
              <label htmlFor="media-url" className="block text-[14px] font-medium text-gray-700">
                Tautan
              </label>
              <p className="text-[13px] text-gray-500">
                Tempel atau ketik tautan repositori, demo, artikel, file, atau video.
              </p>
              <div className="flex items-start gap-2">
                <input
                  id="media-url"
                  type="text"
                  inputMode="url"
                  autoComplete="off"
                  autoFocus={stage === "paste"}
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (urlError) setUrlError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addLink();
                    }
                  }}
                  placeholder="https://github.com/username/repo"
                  className={`${FIELD_BASE} ${urlError ? FIELD_ERR : FIELD_OK}`}
                />
                <button
                  type="button"
                  onClick={addLink}
                  disabled={!url.trim()}
                  className="h-[46px] px-4 rounded-full text-[14px] font-semibold text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer disabled:text-gray-400 disabled:hover:bg-transparent disabled:cursor-not-allowed flex-shrink-0"
                >
                  {stage === "paste" ? "Tambahkan" : "Perbarui"}
                </button>
              </div>
              {urlError && <p className="text-[12px] text-red-600 font-medium">{urlError}</p>}
            </div>
          )}

          {/* DETAIL: judul, deskripsi, thumbnail */}
          {stage === "details" && (
            <>
              {/* Layout side-by-side: thumbnail kiri, judul+deskripsi kanan */}
              <div className="flex items-start gap-4">
                {/* Thumbnail — kiri */}
                <div className="flex-shrink-0 space-y-2">
                  <div className="relative w-32 h-24 rounded-xl overflow-hidden border border-blue-200/80 bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center text-[#1E3A8A]">
                    <MediaThumb
                      kind={kind}
                      url={isLink ? normalized : thumbnail}
                      thumbnail={isLink ? thumbnail : undefined}
                    />
                  </div>
                  <button type="button" onClick={() => thumbRef.current?.click()}
                    className="w-full text-center text-[12px] font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
                  >
                    {!isLink ? "Ganti gambar" : thumbnail ? "Ganti" : "Unggah thumbnail"}
                  </button>
                  {isLink && thumbnail && (
                    <button type="button" onClick={() => setThumbnail("")}
                      className="w-full text-center text-[12px] font-semibold text-red-500 hover:underline cursor-pointer"
                    >
                      Hapus thumbnail
                    </button>
                  )}
                </div>

                {/* Judul + Deskripsi — kanan */}
                <div className="flex-1 min-w-0 space-y-3">
                  <div className="space-y-1">
                    <label htmlFor="media-title" className="block text-[14px] font-medium text-gray-700">
                      Judul <span className="text-red-500 font-bold">*</span>
                    </label>
                    <input
                      id="media-title"
                      type="text"
                      autoComplete="off"
                      autoFocus={!isLink}
                      maxLength={120}
                      value={title}
                      onChange={(e) => { setTitle(e.target.value); setTitleTouched(true); }}
                      onBlur={() => setTitleVisited(true)}
                      onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}
                      placeholder={isLink ? "Judul tautan" : "Judul gambar"}
                      className={`${FIELD_BASE} ${titleError ? FIELD_ERR : FIELD_OK}`}
                    />
                    {titleError && <p className="text-[12px] text-red-600 font-medium">{titleError}</p>}
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="media-desc" className="block text-[14px] font-medium text-gray-700">
                      Deskripsi
                    </label>
                    <textarea
                      id="media-desc"
                      rows={3}
                      maxLength={DESC_MAX}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Jelaskan singkat isi media ini (opsional)"
                      style={{ resize: "none" }}
                      className={`${FIELD_BASE} ${FIELD_OK} leading-relaxed`}
                    />
                    <div className="flex justify-end">
                      <span className="text-[12px] text-gray-400 tabular-nums">
                        {description.length}/{DESC_MAX}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {fileError && <p className="text-[12px] text-red-600 font-medium">{fileError}</p>}
              <p className="text-[12px] text-gray-500">
                {!isLink
                  ? "PNG, JPG, atau WEBP, maksimal 5 MB."
                  : thumbnail
                  ? "Thumbnail kustom akan dipakai untuk media ini."
                  : hasOgPreview
                  ? "Pratinjau diambil otomatis dari repositori GitHub. Unggah gambar sendiri bila ingin menggantinya."
                  : "Pratinjau memakai ikon situs. Unggah gambar sendiri untuk thumbnail yang lebih menarik."}
              </p>

              <input
                ref={thumbRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onThumbFile}
              />
            </>
          )}
        </div>

        {/* FOOTER */}
        <div className="border-t border-gray-200 px-6 py-3.5 bg-gray-50/50 flex items-center justify-end gap-3">
          <button type="button" onClick={onClose} className={PILL_OUTLINE}>
            Kembali
          </button>
          <button
            type="button"
            onClick={save}
            disabled={!canSave}
            className="px-6 py-2 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none disabled:cursor-not-allowed"
          >
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MEDIA PICKER
// Tombol "Tambahkan media" → pilih Link atau Gambar → dialog detail
// → media muncul sebagai daftar (thumbnail, judul, deskripsi).
// ============================================================
export default function MediaPicker({
  value,
  onChange,
  label = "Media",
  max = MAX_MEDIA_ITEMS,
}: {
  value: MediaValue;
  onChange: (next: MediaValue) => void;
  label?: string;
  max?: number;
}) {
  const items = useMemo(() => itemsFromValue(value), [value]);
  const atLimit = items.length >= max;

  const [menuOpen, setMenuOpen] = useState(false);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [pickError, setPickError] = useState("");
  const menuRef = useRef<HTMLDivElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Tutup menu saat klik di luar
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen]);

  const commit = (next: MediaItem[]) => onChange(valueFromItems(next));

  // Membuka dialog berkas HARUS langsung di dalam event klik pengguna.
  const chooseImage = () => {
    setMenuOpen(false);
    setPickError("");
    fileRef.current?.click();
  };

  const onPickImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const err = validateImageFile(file);
    if (err) {
      setPickError(err);
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setPickError("");
      setDialog({ kind: "image", editing: null, pendingImage: { dataUrl, name: file.name } });
    } catch {
      setPickError("Gagal membaca berkas. Coba lagi.");
    }
  };

  const handleSave = (item: MediaItem) => {
    const exists = items.some((i) => i.id === item.id);
    commit(exists ? items.map((i) => (i.id === item.id ? item : i)) : [...items, item]);
    setDialog(null);
  };

  const remove = (id: string) => commit(items.filter((i) => i.id !== id));

  // Pindahkan ke posisi pertama di antara media sejenis (dipakai di kartu proyek).
  const makePrimary = (id: string) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const rest = items.filter((i) => i.id !== id);
    const firstSame = rest.findIndex((i) => i.kind === target.kind);
    const next = [...rest];
    next.splice(firstSame < 0 ? 0 : firstSame, 0, target);
    commit(next);
  };

  const closeDialog = () => setDialog(null);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="block text-[14px] font-medium text-gray-700">{label}</span>
        <span className="text-[12px] text-gray-400 tabular-nums">
          {items.length}/{max}
        </span>
      </div>

      {/* Tombol + pilihan jenis media */}
      <div ref={menuRef} className="relative inline-block">
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          disabled={atLimit}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          className="inline-flex items-center gap-2 h-11 px-5 rounded-full border border-[#1E3A8A]/40 text-[14px] font-semibold text-[#1E3A8A] hover:bg-blue-50 hover:border-[#1E3A8A] transition-colors cursor-pointer disabled:text-gray-400 disabled:border-gray-200 disabled:hover:bg-transparent disabled:cursor-not-allowed"
        >
          <PlusIcon className="w-4 h-4" />
          Tambahkan media
        </button>

        {menuOpen && (
          <div
            role="menu"
            className="absolute z-30 left-0 mt-2 w-72 rounded-xl border border-gray-200 bg-white shadow-lg p-1.5"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                setDialog({ kind: "link", editing: null, pendingImage: null });
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-blue-50 transition-colors cursor-pointer"
            >
              <span className="w-9 h-9 rounded-full bg-blue-50 border border-blue-100 text-[#1E3A8A] flex items-center justify-center flex-shrink-0">
                <LinkIcon className="w-4 h-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[14px] font-semibold text-gray-900">Link</span>
                <span className="block text-[12px] text-gray-500">Repositori, demo, artikel, atau video</span>
              </span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={chooseImage}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-blue-50 transition-colors cursor-pointer"
            >
              <span className="w-9 h-9 rounded-full bg-blue-50 border border-blue-100 text-[#1E3A8A] flex items-center justify-center flex-shrink-0">
                <ImageIcon className="w-4 h-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[14px] font-semibold text-gray-900">Gambar</span>
                <span className="block text-[12px] text-gray-500">Unggah dari komputer</span>
              </span>
            </button>
          </div>
        )}
      </div>

      {atLimit && (
        <p className="text-[12px] text-gray-500">Batas {max} media tercapai. Hapus salah satu untuk menambah yang baru.</p>
      )}
      {pickError && <p className="text-[12px] text-red-600 font-medium">{pickError}</p>}

      {/* Daftar media */}
      {items.length === 0 ? (
        <p className="text-[12px] text-gray-500">
          Belum ada media. Tambahkan tautan proyek (GitHub, demo, video) atau gambar.
        </p>
      ) : (
        <ul className="space-y-2.5 pt-1">
          {items.map((item, idx) => {
            const sameKind = items.filter((i) => i.kind === item.kind);
            const multi = sameKind.length > 1;
            const isPrimary = items.findIndex((i) => i.kind === item.kind) === idx;

            return (
              <li
                key={item.id}
                className="flex items-start gap-4 p-3.5 rounded-2xl border border-gray-200 bg-white hover:border-blue-200 transition-colors"
              >
                <div className="w-24 h-[72px] rounded-xl overflow-hidden border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center text-[#1E3A8A] flex-shrink-0">
                  <MediaThumb kind={item.kind} url={item.url} thumbnail={item.thumbnail} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold text-gray-900 truncate" title={item.title}>
                    {item.title}
                  </p>
                  {item.description && (
                    <p className="text-[14px] text-gray-500 mt-0.5 line-clamp-2">{item.description}</p>
                  )}
                  <p className="text-[13px] text-gray-400 mt-1 truncate">
                    {item.kind === "link" ? hostFor(item.url) || "Tautan" : "Gambar"}
                  </p>
                  {multi &&
                    (isPrimary ? (
                      <p className="text-[13px] font-semibold text-[#1E3A8A] mt-1">Dipakai di kartu proyek</p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => makePrimary(item.id)}
                        className="text-[13px] font-semibold text-[#1E3A8A] hover:underline mt-1 cursor-pointer"
                      >
                        Jadikan utama
                      </button>
                    ))}
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setDialog({ kind: item.kind, editing: item, pendingImage: null })}
                    className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer"
                    title="Edit media"
                    aria-label={`Edit media ${item.title}`}
                  >
                    <PencilIcon className="w-[18px] h-[18px]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    title="Hapus media"
                    aria-label={`Hapus media ${item.title}`}
                  >
                    <TrashIcon className="w-[18px] h-[18px]" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Input berkas selalu ter-mount agar bisa dipicu langsung dari klik */}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPickImage} />

      {dialog &&
        createPortal(
          <MediaDialog
            kind={dialog.kind}
            editing={dialog.editing}
            pendingImage={dialog.pendingImage}
            onSave={handleSave}
            onClose={closeDialog}
          />,
          document.body
        )}
    </div>
  );
}