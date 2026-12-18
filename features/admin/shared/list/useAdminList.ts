"use client";

import { useEffect, useRef, useState } from "react";
import { getApiErrorMessage } from "@/app/lib/apiErrors";

export function useAdminList<T>(
  load: (signal: AbortSignal) => Promise<T>,
  search: string,
  fallback: string,
) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const previous = useRef(search);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setData(undefined);
    setError(null);
    setLoading(true);

    const run = async () => {
      previous.current = search;
      try {
        const result = await load(signal);
        if (!signal.aborted) setData(result);
      } catch (err) {
        if (!signal.aborted) {
          setData(undefined);
          setError(getApiErrorMessage(err, fallback));
        }
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    };

    const timer = setTimeout(run, previous.current === search ? 0 : 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [load, search, fallback, revision]);

  return { data, error, isLoading, refetch: () => setRevision((value) => value + 1) };
}
