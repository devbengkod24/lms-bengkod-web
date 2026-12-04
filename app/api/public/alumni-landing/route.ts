import { NextResponse } from "next/server";
import { ALUMNI_DIRECTORY } from "@/app/(dashboard)/dashboard/alumni/_components/alumniDirectory";
import type {
  AlumniLandingPayload,
  PublicAlumniItem,
  PublicShowcaseItem,
} from "@/features/landing/types/alumniLanding";

const ALUMNI_API_URL = (process.env.ALUMNI_API_URL || "").trim().replace(/\/+$/, "");

function resolvePublicMediaUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith("/") && ALUMNI_API_URL) {
    return `${ALUMNI_API_URL}${raw}`;
  }
  return raw;
}

interface ApiListEnvelope<T> {
  data?: {
    items?: T[];
    total_karya_live?: number;
    metrics?: {
      total_alumni_terdaftar?: number;
      total_karya_live?: number;
    };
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
  };
}

function emptyPayload(): AlumniLandingPayload {
  return {
    spotlight: [],
    alumni: [],
    total_alumni_terdaftar: 0,
    total_karya_live: 0,
    degraded: true,
  };
}

async function fetchJson<T>(url: string): Promise<T | null> {
  const isDev = process.env.NODE_ENV === "development";
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    ...(isDev ? { cache: "no-store" as const } : { next: { revalidate: 3600 } }),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) return null;
  return (await response.json().catch(() => null)) as T | null;
}

export async function GET() {
  const isDev = process.env.NODE_ENV === "development";
  const useDevMock = isDev && process.env.ALUMNI_DEV_MOCK === "1";

  if (!ALUMNI_API_URL) {
    return NextResponse.json(useDevMock ? devMockPayload() : emptyPayload(), {
      headers: { "Cache-Control": "no-store" },
    });
  }

  const [spotlightRes, alumniRes] = await Promise.allSettled([
    fetchJson<ApiListEnvelope<PublicShowcaseItem>>(
      `${ALUMNI_API_URL}/api/v1/public/showcase-spotlight?limit=3`
    ),
    fetchJson<ApiListEnvelope<PublicAlumniItem>>(
      `${ALUMNI_API_URL}/api/v1/public/alumni?limit=6`
    ),
  ]);

  const spotlightEnvelope = spotlightRes.status === "fulfilled" ? spotlightRes.value : null;
  const alumniEnvelope = alumniRes.status === "fulfilled" ? alumniRes.value : null;

  const spotlight = Array.isArray(spotlightEnvelope?.data?.items)
    ? spotlightEnvelope.data.items.slice(0, 3).map((item) => ({
        ...item,
        logo_url: resolvePublicMediaUrl(item.logo_url),
        banner_url: resolvePublicMediaUrl(item.banner_url),
      }))
    : [];
  const alumni = Array.isArray(alumniEnvelope?.data?.items)
    ? alumniEnvelope.data.items.slice(0, 6).map((item) => ({
        ...item,
        foto_url: resolvePublicMediaUrl(item.foto_url),
      }))
    : [];

  const degraded = spotlightEnvelope === null && alumniEnvelope === null;

  if (degraded && useDevMock) {
    return NextResponse.json(devMockPayload(), {
      headers: { "Cache-Control": "no-store" },
    });
  }

  const payload: AlumniLandingPayload = {
    spotlight,
    alumni,
    total_alumni_terdaftar: Number(alumniEnvelope?.data?.metrics?.total_alumni_terdaftar ?? 0),
    total_karya_live: Number(
      alumniEnvelope?.data?.metrics?.total_karya_live ??
        spotlightEnvelope?.data?.total_karya_live ??
        0
    ),
    degraded,
  };

  return NextResponse.json(payload, {
    headers: {
      // Jangan cache di dev maupun status degraded agar perubahan lokal/seeder langsung terlihat
      "Cache-Control":
        isDev || degraded
          ? "no-store"
          : "public, s-maxage=3600, stale-while-revalidate=300",
    },
  });
}
