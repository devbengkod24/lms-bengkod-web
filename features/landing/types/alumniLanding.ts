export interface PublicShowcaseItem {
  post_id: number;
  nama: string;
  tagline: string;
  stage: string;
  link: string;
  kategori_industri: string;
  kategori_industri_label: string;
  logo_url: string | null;
  banner_url: string | null;
  stack: string[];
  is_spotlight: boolean;
  author_name: string;
  author_tahun_lulus: number | null;
}

export interface PublicAlumniItem {
  id: number;
  name: string;
  foto_url: string | null;
  headline: string | null;
  tahun_lulus: number;
  domisili: string | null;
  status_karir: string;
  status_karir_label: string;
  nama_job: string | null;
  jabatan_job: string | null;
  keahlian: string[];
}

export type AlumniFetchError = "configuration" | "connection" | "timeout" | "upstream" | "invalid_response";

export interface AlumniSectionState {
  status: "ready" | "empty" | "error";
  error?: AlumniFetchError;
}

export interface AlumniLandingPayload {
  spotlight: PublicShowcaseItem[];
  alumni: PublicAlumniItem[];
  total_alumni_terdaftar: number;
  total_karya_live: number;
  degraded: boolean;
  sections: { spotlight: AlumniSectionState; alumni: AlumniSectionState };
}

export const DEFAULT_ALUMNI_PORTAL_URL = "https://alumni-bengkelkoding.dinus.id";

export function getAlumniPortalUrl(): string {
  const configured = (process.env.NEXT_PUBLIC_ALUMNI_PORTAL_URL || "").trim().replace(/\/+$/, "");
  return configured || DEFAULT_ALUMNI_PORTAL_URL;
}

export function safeExternalHref(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AL";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function formatJobTitle(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .replace(/_/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}
