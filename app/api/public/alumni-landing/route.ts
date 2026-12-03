import { NextResponse } from "next/server";
import type {
  AlumniLandingPayload,
  PublicAlumniItem,
  PublicShowcaseItem,
} from "@/features/landing/types/alumniLanding";

const ALUMNI_API_URL = (process.env.ALUMNI_API_URL || "").trim().replace(/\/+$/, "");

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
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) return null;
  return (await response.json().catch(() => null)) as T | null;
}

export async function GET() {
  if (!ALUMNI_API_URL) {
    return NextResponse.json(emptyPayload(), {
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
    ? spotlightEnvelope.data.items.slice(0, 3)
    : [];
  const alumni = Array.isArray(alumniEnvelope?.data?.items)
    ? alumniEnvelope.data.items.slice(0, 6)
    : [];

  const degraded = spotlightEnvelope === null && alumniEnvelope === null;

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
      // Jangan cache status degraded agar pulih instan saat backend alumni kembali online
      "Cache-Control": degraded
        ? "no-store"
        : "public, s-maxage=3600, stale-while-revalidate=300",
    },
  });
}
