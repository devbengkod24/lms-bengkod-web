// ============================================================
// MEDIA HELPERS (satu sumber kebenaran)
// Dipakai oleh MediaPicker, EditProjectModal, AddProjectModal,
// dan kartu proyek di page.tsx, supaya perilaku "thumbnail
// mengikuti tautan / gambar" konsisten di semua tempat.
// ============================================================

// ------------------------------------------------------------
// TIPE DATA
// ------------------------------------------------------------
export type MediaKind = "link" | "image";

/** Satu media proyek (tautan atau gambar) lengkap dengan judul & deskripsi. */
export interface MediaItem {
  id: string;
  kind: MediaKind;
  /** link: URL yang sudah dinormalisasi. image: data URL / path gambar. */
  url: string;
  title: string;
  description: string;
  /**
   * link : gambar thumbnail kustom (data URL) bila pengguna mengunggah sendiri.
   * image: sama dengan url.
   */
  thumbnail?: string;
}

/**
 * Nilai yang dipertukarkan antara MediaPicker dan modal proyek.
 * linkUrl & imageUrl diturunkan otomatis dari `items` agar kartu proyek
 * di page.tsx (yang memakai linkUrl/imageUrl) tetap bekerja tanpa perubahan.
 * `items` bersifat opsional supaya kode lama ({ linkUrl, imageUrl }) tetap valid.
 */
export interface MediaValue {
  linkUrl: string;
  imageUrl: string;
  items?: MediaItem[];
}

export const MAX_MEDIA_ITEMS = 10;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

// ------------------------------------------------------------
// URL
// ------------------------------------------------------------

/**
 * Normalisasi tautan yang diketik user.
 * Menambahkan "https://" bila user menempel tanpa protokol
 * (mis. "github.com/user/repo" → "https://github.com/user/repo").
 * Mengembalikan "" bila tidak bisa diparsing.
 */
export function normalizeUrl(raw: string): string {
  const s = (raw || "").trim();
  if (!s) return "";
  const withProto = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(s) ? s : `https://${s}`;
  try {
    const u = new URL(withProto);
    if (!u.hostname.includes(".")) return "";
    return u.toString();
  } catch {
    return "";
  }
}

/** URL favicon (ikon) dari sebuah tautan. */
export function faviconFor(link: string): string {
  const norm = normalizeUrl(link);
  if (!norm) return "";
  try {
    const host = new URL(norm).hostname;
    return `https://www.google.com/s2/favicons?domain=${host}&sz=64`;
  } catch {
    return "";
  }
}

/** Nama host yang rapi untuk ditampilkan (tanpa www). */
export function hostFor(link: string): string {
  const norm = normalizeUrl(link);
  if (!norm) return "";
  try {
    return new URL(norm).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

const safeDecode = (s: string): string => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/**
 * Saran judul dari sebuah tautan.
 *   github.com/aishaadr/Smart-Restroom  →  "aishaadr/Smart-Restroom"
 *   youtube.com/watch?v=abc              →  "youtube.com/watch"
 */
export function suggestTitleFromUrl(link: string): string {
  const norm = normalizeUrl(link);
  if (!norm) return "";
  try {
    const u = new URL(norm);
    const host = u.hostname.replace(/^www\./, "");
    const segs = u.pathname.split("/").filter(Boolean).map(safeDecode);

    if ((host === "github.com" || host === "gitlab.com") && segs.length >= 2) {
      return `${segs[0]}/${segs[1].replace(/\.git$/i, "")}`;
    }

    const full = `${host}${segs.length ? `/${segs.join("/")}` : ""}`;
    return full.length > 80 ? `${full.slice(0, 77)}...` : full;
  } catch {
    return "";
  }
}

/**
 * Gambar pratinjau (social preview) untuk tautan yang mendukungnya.
 * Saat ini: repositori GitHub (github.com/pemilik/repo).
 * Mengembalikan "" bila tidak ada; pemanggil jatuh ke favicon.
 */
export function previewImageFor(link: string): string {
  const norm = normalizeUrl(link);
  if (!norm) return "";
  try {
    const u = new URL(norm);
    if (u.hostname.replace(/^www\./, "") !== "github.com") return "";
    const segs = u.pathname.split("/").filter(Boolean);
    if (segs.length < 2) return "";
    return `https://opengraph.githubassets.com/1/${segs[0]}/${segs[1].replace(/\.git$/i, "")}`;
  } catch {
    return "";
  }
}

// ------------------------------------------------------------
// BERKAS GAMBAR
// ------------------------------------------------------------

/** "Smart-Restroom_v2.png" → "Smart Restroom v2" */
export function titleFromFileName(name: string): string {
  return (name || "")
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Mengembalikan pesan error, atau "" bila berkas valid. */
export function validateImageFile(file: File): string {
  if (!file.type.startsWith("image/")) return "Berkas harus berupa gambar (PNG, JPG, atau WEBP).";
  if (file.size > MAX_IMAGE_BYTES) return "Ukuran gambar maksimal 5 MB.";
  return "";
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Format berkas tidak didukung."));
    };
    reader.onerror = () => reject(reader.error ?? new Error("Gagal membaca berkas."));
    reader.readAsDataURL(file);
  });
}

/** ID unik untuk media baru. Panggil hanya di event handler (bukan saat render). */
export function newMediaId(): string {
  return `media-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// ------------------------------------------------------------
// KONVERSI  MediaValue  ⇄  daftar MediaItem  ⇄  ProjectItem
// ------------------------------------------------------------

/**
 * Ambil daftar media dari sebuah nilai.
 * Data lama (hanya linkUrl / imageUrl) otomatis dikonversi menjadi item.
 */
export function itemsFromValue(value: MediaValue): MediaItem[] {
  if (value.items) return value.items;

  const items: MediaItem[] = [];
  const link = normalizeUrl(value.linkUrl);
  if (link) {
    items.push({
      id: "legacy-link",
      kind: "link",
      url: link,
      title: suggestTitleFromUrl(link) || "Tautan proyek",
      description: "",
    });
  }
  if (value.imageUrl) {
    items.push({
      id: "legacy-image",
      kind: "image",
      url: value.imageUrl,
      title: "Gambar proyek",
      description: "",
      thumbnail: value.imageUrl,
    });
  }
  return items;
}

/**
 * Susun MediaValue dari daftar item.
 *  - linkUrl  : tautan dari media link pertama
 *  - imageUrl : gambar dari media pertama yang punya gambar
 *               (gambar unggahan, atau thumbnail kustom dari link)
 */
export function valueFromItems(items: MediaItem[]): MediaValue {
  const firstLink = items.find((i) => i.kind === "link");

  let imageUrl = "";
  for (const i of items) {
    if (i.kind === "image" && i.url) {
      imageUrl = i.url;
      break;
    }
    if (i.kind === "link" && i.thumbnail) {
      imageUrl = i.thumbnail;
      break;
    }
  }

  return { linkUrl: firstLink?.url || "", imageUrl, items };
}

/** Dari proyek tersimpan (baru: ada `media`, lama: linkUrl/imageUrl) ke nilai MediaPicker. */
export function projectToMediaValue(p: {
  linkUrl?: string;
  imageUrl?: string;
  media?: MediaItem[];
}): MediaValue {
  const items =
    p.media && p.media.length > 0
      ? p.media
      : itemsFromValue({ linkUrl: p.linkUrl || "", imageUrl: p.imageUrl || "" });
  return valueFromItems(items);
}

/** Dari nilai MediaPicker ke field proyek: { linkUrl, imageUrl, media }. */
export function mediaToProjectFields(value: MediaValue): {
  linkUrl: string;
  imageUrl: string;
  media: MediaItem[];
} {
  const items = itemsFromValue(value);
  const v = valueFromItems(items);
  return { linkUrl: v.linkUrl, imageUrl: v.imageUrl, media: items };
}