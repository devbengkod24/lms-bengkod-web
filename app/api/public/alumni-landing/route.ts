import { NextResponse } from "next/server";
import { ALUMNI_DIRECTORY } from "@/app/(dashboard)/dashboard/alumni/_components/alumniDirectory";
import { isAlumniJobTitle } from "@/features/landing/types/alumniLanding";
import type {
  AlumniLandingPayload,
  ApiAlumniItem,
  PublicAlumniItem,
  PublicShowcaseItem,
  AlumniFetchError,
  AlumniSectionState,
} from "@/features/landing/types/alumniLanding";

function resolvePublicMediaUrl(raw: unknown, base: string): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  try {
    const url = new URL(raw, `${base}/`);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

type ApiShowcaseItem = PublicShowcaseItem & { banner?: string | null };

function extractSkillsFromHeadline(headline: string, industry?: string): string[] {
  const afterPipe = headline.split("|")[1]?.trim();
  if (afterPipe) {
    const parts = afterPipe
      .split(/[,&]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s.length <= 24);
    if (parts.length > 0) return parts.slice(0, 3);
  }
  return industry ? [industry] : ["Bengkel Koding"];
}

function devMockPayload(): AlumniLandingPayload {
  const alumni: PublicAlumniItem[] = ALUMNI_DIRECTORY.slice(0, 6).map((item, idx) => ({
    id: idx + 1,
    name: item.name,
    foto_url: item.avatarUrl || null,
    headline: item.headline,
    tahun_lulus: Number(item.batch) || 2024,
    domisili: item.location.split(",")[0]?.trim() || item.location,
    nama_job: null,
    jabatan_job: null,
    keahlian: extractSkillsFromHeadline(item.headline, item.industry),
  }));

  return {
    spotlight: [
      {
        post_id: 1,
        nama: "Analisis Prediktif & Dashboard Bisnis",
        tagline: ALUMNI_DIRECTORY[0]?.about?.split(".")[0] + "." || "Analisis data dan pemodelan prediktif.",
        stage: "live",
        link: "https://bengkelkoding.dinus.id",
        kategori_industri: "data-science",
        kategori_industri_label: ALUMNI_DIRECTORY[0]?.industry || "Teknologi",
        logo_url: null,
        banner_url: null,
        stack: ["Python", "Next.js", "TypeScript", "Laravel"],
        is_spotlight: true,
        author_name: ALUMNI_DIRECTORY[0]?.name || "Aisha Dwi Rahmawati",
        author_tahun_lulus: Number(ALUMNI_DIRECTORY[0]?.batch) || 2024,
      },
      {
        post_id: 2,
        nama: "Model Prediktif & Interpretasi SHAP",
        tagline: ALUMNI_DIRECTORY[1]?.about || "Pengembangan model prediktif untuk UMKM dan kesehatan.",
        stage: "live",
        link: "https://bengkelkoding.dinus.id",
        kategori_industri: "machine-learning",
        kategori_industri_label: ALUMNI_DIRECTORY[1]?.industry || "Teknologi",
        logo_url: null,
        banner_url: null,
        stack: ["Python", "Deep Learning", "SHAP"],
        is_spotlight: true,
        author_name: ALUMNI_DIRECTORY[1]?.name || "Clarista",
        author_tahun_lulus: Number(ALUMNI_DIRECTORY[1]?.batch) || 2024,
      },
      {
        post_id: 3,
        nama: "Aplikasi Web Skala Produksi",
        tagline: ALUMNI_DIRECTORY[2]?.about || "Membangun aplikasi web dengan fokus performa dan aksesibilitas.",
        stage: "live",
        link: "https://bengkelkoding.dinus.id",
        kategori_industri: "web",
        kategori_industri_label: ALUMNI_DIRECTORY[2]?.industry || "Teknologi",
        logo_url: null,
        banner_url: null,
        stack: ["Next.js", "TypeScript", "Laravel"],
        is_spotlight: true,
        author_name: ALUMNI_DIRECTORY[2]?.name || "Rafi Pratama",
        author_tahun_lulus: Number(ALUMNI_DIRECTORY[2]?.batch) || 2023,
      },
    ],
    alumni,
    total_alumni_terdaftar: ALUMNI_DIRECTORY.length,
    total_karya_live: 12,
    degraded: false,
    sections: { spotlight: { status: "ready" }, alumni: { status: "ready" } },
  };
}

function emptyPayload(error: AlumniFetchError): AlumniLandingPayload {
  return {
    spotlight: [], alumni: [], total_alumni_terdaftar: null, total_karya_live: null,
    degraded: true,
    sections: { spotlight: { status: "error", error }, alumni: { status: "error", error } },
  };
}

type FetchResult<T> = { data: T } | { error: AlumniFetchError; retryAt?: number };

function parseRetryAfter(value: string | null): number | undefined {
  if (!value?.trim()) return undefined;
  const timestamp = /^\d+$/.test(value) ? Date.now() + Number(value) * 1000 : Date.parse(value);
  return Number.isSafeInteger(timestamp) && timestamp > Date.now() ? timestamp : undefined;
}

async function fetchList<T>(url: string, readData: (data: Record<string, unknown>) => T | null): Promise<FetchResult<T>> {
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" }, cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 429) {
      return { error: "rate_limited", retryAt: parseRetryAfter(response.headers.get("Retry-After")) };
    }
    if (!response.ok) return { error: "upstream" };
    const envelope: unknown = await response.json().catch((error: unknown) => {
      if (error instanceof SyntaxError) return null;
      throw error;
    });
    const data = isRecord(envelope) && isRecord(envelope.data) ? readData(envelope.data) : null;
    return data === null ? { error: "invalid_response" } : { data };
  } catch (error) {
    return { error: error instanceof Error && error.name === "TimeoutError" ? "timeout" : "connection" };
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function validShowcase(value: unknown): value is ApiShowcaseItem {
  return isRecord(value) && Number.isInteger(value.post_id) &&
    ["nama", "tagline", "link", "author_name", "kategori_industri_label"].every(key => typeof value[key] === "string") &&
    Array.isArray(value.stack) && value.stack.every(item => typeof item === "string");
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}

function validAlumni(value: unknown): value is ApiAlumniItem {
  return isRecord(value) && Number.isInteger(value.id) && typeof value.name === "string" &&
    isNullableString(value.foto) && isNullableString(value.headline) && Number.isInteger(value.tahun_lulus) &&
    isNullableString(value.domisili) && isNullableString(value.nama_job) &&
    (value.jabatan_job === null || isAlumniJobTitle(value.jabatan_job)) &&
    Array.isArray(value.keahlian) && value.keahlian.every(item => typeof item === "string");
}

function validCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function readAlumni(data: Record<string, unknown>) {
  const { items, metrics } = data;
  if (!Array.isArray(items) || !items.every(validAlumni) || !isRecord(metrics) ||
      !validCount(metrics.total_alumni_terdaftar) || !validCount(metrics.total_karya_live)) return null;
  return { items, totalAlumni: metrics.total_alumni_terdaftar, totalKarya: metrics.total_karya_live };
}

function readShowcase(data: Record<string, unknown>) {
  const { items, total_karya_live } = data;
  if (!Array.isArray(items) || !items.every(validShowcase) || !validCount(total_karya_live)) return null;
  return { items, totalKarya: total_karya_live };
}

function toPublicAlumniItem(item: ApiAlumniItem, base: string): PublicAlumniItem {
  return {
    id: item.id,
    name: item.name,
    foto_url: resolvePublicMediaUrl(item.foto, base),
    headline: item.headline,
    tahun_lulus: item.tahun_lulus,
    domisili: item.domisili,
    nama_job: item.nama_job,
    jabatan_job: item.jabatan_job,
    keahlian: item.keahlian,
  };
}

function sectionState(result: FetchResult<{ items: unknown[] }>): AlumniSectionState {
  if ("error" in result) return { status: "error", error: result.error };
  return { status: result.data.items.length ? "ready" : "empty" };
}

export async function GET() {
  const base = (process.env.ALUMNI_API_URL || "").trim().replace(/\/+$/, "");
  const useDevMock = process.env.NODE_ENV === "development" && process.env.ALUMNI_DEV_MOCK === "1";
  const reply = (payload: AlumniLandingPayload) => NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
  if (!base && useDevMock) return reply(devMockPayload());
  try {
    const url = new URL(base);
    if (!["http:", "https:"].includes(url.protocol) || url.pathname !== "/" || url.search || url.hash || url.username || url.password) {
      return reply(emptyPayload("configuration"));
    }
  } catch {
    return reply(emptyPayload("configuration"));
  }

  const [spotlightResult, alumniResult] = await Promise.all([
    fetchList(`${base}/api/v1/public/showcase-spotlight?limit=3`, readShowcase),
    fetchList(`${base}/api/v1/public/alumni?limit=6`, readAlumni),
  ]);
  const spotlight = "data" in spotlightResult ? spotlightResult.data : null;
  const alumni = "data" in alumniResult ? alumniResult.data : null;
  const retryAt = Math.max(
    "error" in spotlightResult ? spotlightResult.retryAt ?? 0 : 0,
    "error" in alumniResult ? alumniResult.retryAt ?? 0 : 0,
  );
  return reply({
    spotlight: (spotlight?.items ?? []).slice(0, 3).map(item => ({
      ...item,
      logo_url: resolvePublicMediaUrl(item.logo_url, base),
      banner_url: resolvePublicMediaUrl(item.banner ?? item.banner_url, base),
    })),
    alumni: (alumni?.items ?? []).slice(0, 6).map(item => toPublicAlumniItem(item, base)),
    total_alumni_terdaftar: alumni?.totalAlumni ?? null,
    total_karya_live: alumni?.totalKarya ?? spotlight?.totalKarya ?? null,
    retryAt: retryAt || undefined,
    degraded: !spotlight || !alumni,
    sections: { spotlight: sectionState(spotlightResult), alumni: sectionState(alumniResult) },
  });
}
