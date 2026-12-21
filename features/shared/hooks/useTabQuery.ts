"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

interface TabOptions<T extends string> {
  param?: string;
  enabled?: boolean;
  fallback?: T;
  valueOfTab?: (tab: T) => string;
}

export function resolveTab<T extends string>(tabs: readonly T[], requested: string | null, options: TabOptions<T> = {}): T {
  const { fallback, valueOfTab = (tab: T) => tab } = options;
  if (!tabs.length) throw new Error("Daftar tab tidak boleh kosong.");
  const initial = fallback && tabs.includes(fallback) ? fallback : tabs[0];
  return tabs.find(tab => valueOfTab(tab) === requested) ?? initial;
}

// Daftar tab berasal dari tampilan yang diizinkan, bukan dari parameter URL.
export function useTabQuery<T extends string>(tabs: readonly T[], options: TabOptions<T> = {}) {
  const { param = "tab", enabled = true, valueOfTab = (tab: T) => tab } = options;
  const pathname = usePathname();
  const params = useSearchParams();
  const requested = params.get(param);
  const activeTab = resolveTab(tabs, requested, options);
  const value = valueOfTab(activeTab);
  const duplicate = params.getAll(param).length > 1;

  // Tunggu jenis kelas dari API sebelum mengoreksi tautan yang tidak tersedia.
  useEffect(() => {
    if (!enabled || requested === null || (requested === value && !duplicate)) return;
    const url = new URL(window.location.href);
    if (url.pathname !== pathname || url.searchParams.get(param) !== requested) return;
    url.searchParams.set(param, value);
    window.history.replaceState(null, "", url);
  }, [enabled, pathname, param, requested, value, duplicate]);

  function setActiveTab(tab: T) {
    if (!enabled || !tabs.includes(tab) || tab === activeTab) return;
    const url = new URL(window.location.href);
    if (url.pathname !== pathname) return;
    url.searchParams.set(param, valueOfTab(tab));
    window.history.pushState(null, "", url);
  }

  return { activeTab, setActiveTab };
}
