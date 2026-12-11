"use client";

import { useCallback, useEffect, useState } from "react";
import { loadPathCatalog } from "../services/catalog";
import type { PathCatalog } from "../types";

export function usePathCatalog() {
  const [catalog, setCatalog] = useState<PathCatalog>({ paths: [], categories: ["Semua"] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    loadPathCatalog()
      .then((data) => { if (active) setCatalog(data); })
      .catch(() => {
        if (active) setError("Data learning path belum dapat dimuat dari server. Periksa koneksi Anda, lalu coba lagi.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [attempt]);
  return { ...catalog, loading, error, retry };
}
