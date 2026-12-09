import { NextResponse } from "next/server";
import { ALUMNI_DIRECTORY } from "@/app/(dashboard)/dashboard/alumni/_components/alumniDirectory";
import type {
  AlumniLandingPayload,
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
type ApiAlumniItem = PublicAlumniItem & { foto?: string | null };
interface ApiListEnvelope<T> {
  data: {
    items: T[];
    total_karya_live?: number;
    metrics?: { total_alumni_terdaftar?: number; total_karya_live?: number };
  };
}

function extractRoleFromHeadline(headline: string): string {
  return headline.split("|")[0]?.trim() || headline;
}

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
    status_karir: "alumni",
    status_karir_label: item.isVerified ? "Terverifikasi" : "Alumni",
    nama_job: item.university,
    jabatan_job: extractRoleFromHeadline(item.headline),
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
    spotlight: [], alumni: [], total_alumni_terdaftar: 0, total_karya_live: 0,
    degraded: true,
    sections: { spotlight: { status: "error", error }, alumni: { status: "error", error } },
  };
}

interface FetchResult<T> {
  envelope?: ApiListEnvelope<T>;
  error?: AlumniFetchError;
}

async function fetchList<T>(url: string, validItem: (item: unknown) => boolean): Promise<FetchResult<T>> {
  try {
    // Backend alumni sudah memiliki cache; jangan simpan kegagalan parsial di cache Next.js.
    const response = await fetch(url, {
      headers: { Accept: "application/json" }, cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return { error: "upstream" };
    const envelope = await response.json().catch(() => null);
    if (!Array.isArray(envelope?.data?.items) || !envelope.data.items.every(validItem)) {
      return { error: "invalid_response" };
    }
    return { envelope };
  } catch (error) {
    return { error: error instanceof Error && error.name === "TimeoutError" ? "timeout" : "connection" };
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function validShowcase(value: unknown): boolean {
  return isRecord(value) && Number.isInteger(value.post_id) &&
    ["nama", "tagline", "link", "author_name", "kategori_industri_label"].every(key => typeof value[key] === "string") &&
    Array.isArray(value.stack) && value.stack.every(item => typeof item === "string");
}

function validAlumni(value: unknown): boolean {
  return isRecord(value) && Number.isInteger(value.id) && typeof value.name === "string" &&
    typeof value.status_karir_label === "string" && Array.isArray(value.keahlian) &&
    value.keahlian.every(item => typeof item === "string");
}

function sectionState<T>(result: FetchResult<T>): AlumniSectionState {
  return result.error ? { status: "error", error: result.error } :
    { status: result.envelope.data.items.length ? "ready" : "empty" };
}

export async function GET() {
  const base = (process.env.ALUMNI_API_URL || "").trim().replace(/\/+$/, "");
  const useDevMock = process.env.NODE_ENV === "development" && process.env.ALUMNI_DEV_MOCK === "1";
  const reply = (payload: AlumniLandingPayload) => NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
  try {
    const url = new URL(base);
    if (!["http:", "https:"].includes(url.protocol) || url.pathname !== "/" || url.search || url.hash || url.username || url.password) {
      return reply(emptyPayload("configuration"));
    }
  } catch {
    return reply(useDevMock ? devMockPayload() : emptyPayload("configuration"));
  }

  const [spotlightResult, alumniResult] = await Promise.all([
    fetchList<ApiShowcaseItem>(`${base}/api/v1/public/showcase-spotlight?limit=3`, validShowcase),
    fetchList<ApiAlumniItem>(`${base}/api/v1/public/alumni?limit=6`, validAlumni),
  ]);
  if (useDevMock && spotlightResult.error && alumniResult.error) return reply(devMockPayload());

  const spotlightEnvelope = spotlightResult.envelope;
  const alumniEnvelope = alumniResult.envelope;
  return reply({
    spotlight: (spotlightEnvelope?.data.items ?? []).slice(0, 3).map(item => ({
      ...item,
      logo_url: resolvePublicMediaUrl(item.logo_url, base),
      banner_url: resolvePublicMediaUrl(item.banner ?? item.banner_url, base),
    })),
    alumni: (alumniEnvelope?.data.items ?? []).slice(0, 6).map(item => ({
      ...item, foto_url: resolvePublicMediaUrl(item.foto ?? item.foto_url, base),
    })),
    total_alumni_terdaftar: Number(alumniEnvelope?.data.metrics?.total_alumni_terdaftar ?? 0),
    total_karya_live: Number(alumniEnvelope?.data.metrics?.total_karya_live ?? spotlightEnvelope?.data.total_karya_live ?? 0),
    degraded: Boolean(spotlightResult.error || alumniResult.error),
    sections: { spotlight: sectionState(spotlightResult), alumni: sectionState(alumniResult) },
  });
}
