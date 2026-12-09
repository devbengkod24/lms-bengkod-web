"use client";

import { useEffect, useState } from "react";
import type { AlumniFetchError, AlumniLandingPayload } from "@/features/landing/types/alumniLanding";

const initialData: AlumniLandingPayload = {
  spotlight: [], alumni: [], total_alumni_terdaftar: null, total_karya_live: null, degraded: false,
  sections: { spotlight: { status: "empty" }, alumni: { status: "empty" } },
};

export function useAlumniLanding() {
  const [alumniData, setAlumniData] = useState<AlumniLandingPayload | null>(null);
  const [alumniLoading, setAlumniLoading] = useState(true);
  const [alumniRetry, setAlumniRetry] = useState(0);
  const [retryBlocked, setRetryBlocked] = useState(false);
  const retryAt = alumniData?.retryAt ?? 0;

  function retryAlumni() {
    if (alumniLoading || Date.now() < retryAt) return;
    setAlumniLoading(true);
    setAlumniRetry(value => value + 1);
  }

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function updateRetryAvailability() {
      const wait = retryAt - Date.now();
      setRetryBlocked(wait > 0);
      if (wait > 0) timer = setTimeout(updateRetryAvailability, Math.min(wait, 2_147_483_647));
    }
    updateRetryAvailability();
    return () => clearTimeout(timer);
  }, [retryAt]);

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
          ...initialData, degraded: true,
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

  return {
    data: alumniData ?? initialData,
    loading: {
      alumni: alumniLoading && (!alumniData || alumniData.sections.alumni.status === "error"),
      spotlight: alumniLoading && (!alumniData || alumniData.sections.spotlight.status === "error"),
    },
    retry: retryAlumni,
    retryBlocked,
  };
}
