"use client";

import { useEffect, useState } from "react";
import type { AlumniFetchError, AlumniLandingPayload } from "@/features/landing/types/alumniLanding";

export function useAlumniLanding() {
  const [alumniData, setAlumniData] = useState<AlumniLandingPayload>({
    spotlight: [],
    alumni: [],
    total_alumni_terdaftar: 0,
    total_karya_live: 0,
    degraded: false,
    sections: { spotlight: { status: "empty" }, alumni: { status: "empty" } },
  });
  const [alumniLoading, setAlumniLoading] = useState(true);
  const [alumniRetry, setAlumniRetry] = useState(0);
  const retryAlumni = () => setAlumniRetry(value => value + 1);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    setAlumniLoading(true);
    fetch("/api/public/alumni-landing", { cache: "no-store", signal: controller.signal })
      .then(async res => {
        if (!res.ok) throw new Error("upstream");
        const data: AlumniLandingPayload = await res.json().catch(() => { throw new Error("invalid_response"); });
        if (!Array.isArray(data.spotlight) || !Array.isArray(data.alumni) ||
            !data.sections?.spotlight || !data.sections?.alumni) throw new Error("invalid_response");
        if (!cancelled) setAlumniData(data);
      })
      .catch((error: unknown) => {
        const failure: AlumniFetchError = controller.signal.aborted ? "timeout" :
          error instanceof Error && error.message === "upstream" ? "upstream" :
          error instanceof Error && error.message === "invalid_response" ? "invalid_response" : "connection";
        if (!cancelled) setAlumniData({
          spotlight: [], alumni: [], total_alumni_terdaftar: 0, total_karya_live: 0, degraded: true,
          sections: {
            spotlight: { status: "error", error: failure },
            alumni: { status: "error", error: failure },
          },
        });
      })
      .finally(() => {
        clearTimeout(timeout);
        if (!cancelled) setAlumniLoading(false);
      });
    return () => {
      cancelled = true;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [alumniRetry]);

  return { data: alumniData, isLoading: alumniLoading, retry: retryAlumni };
}
