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

const JOB_TITLE_LABELS = {
  founder: "Founder",
  co_founder: "Co-Founder",
  staff: "Staff",
  freelance: "Freelance",
};

type AlumniJobTitle = keyof typeof JOB_TITLE_LABELS;

export interface ApiAlumniItem {
  id: number;
  name: string;
  foto: string | null;
  headline: string | null;
  tahun_lulus: number;
  domisili: string | null;
  nama_job: string | null;
  jabatan_job: AlumniJobTitle | null;
  keahlian: string[];
}

export type PublicAlumniItem = Omit<ApiAlumniItem, "foto"> & { foto_url: string | null };

export const ALUMNI_SPOTLIGHT_EMPTY_MESSAGE = "Belum ada alumni yang ditampilkan di Spotlight.";

export type AlumniFetchError = "configuration" | "connection" | "timeout" | "upstream" | "invalid_response" | "rate_limited";

export interface AlumniSectionState {
  status: "ready" | "empty" | "error";
  error?: AlumniFetchError;
}

export interface AlumniLandingPayload {
  spotlight: PublicShowcaseItem[];
  alumni: PublicAlumniItem[];
  total_alumni_terdaftar: number | null;
  total_karya_live: number | null;
  retryAt?: number;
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

export function isAlumniJobTitle(value: unknown): value is AlumniJobTitle {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(JOB_TITLE_LABELS, value);
}

export function formatJobTitle(value: AlumniJobTitle | null): string | null {
  return value === null ? null : JOB_TITLE_LABELS[value];
}
