"use client";

import { startTransition, useCallback, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { readTableQuery, tableQueryString } from "./tableQuery";

export function useTableQuery(debounceMs = 300) {
  const pathname = usePathname();
  const params = useSearchParams();
  const query = params.toString();
  const { search, page } = readTableQuery(params);
  const [draft, setDraft] = useState<string | null>(null);

  // Next.js menyinkronkan History API dengan useSearchParams tanpa memuat ulang route.
  const navigate = useCallback((nextSearch: string, nextPage: number, replace: boolean) => {
    const url = new URL(window.location.href);
    if (url.pathname !== pathname || url.searchParams.toString() !== query) return;
    url.search = tableQueryString(nextSearch, nextPage, query);
    if (url.href === window.location.href) return;
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  }, [pathname, query]);

  useEffect(() => {
    setDraft(null);
  }, [pathname, query]);

  useEffect(() => {
    if (draft === null) return;
    const timer = setTimeout(() => {
      startTransition(() => {
        navigate(draft, 1, true);
        setDraft(null);
      });
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [draft, debounceMs, navigate]);

  useEffect(() => {
    // Koreksi URL yang tidak valid tanpa menambah entri riwayat baru.
    if (draft === null) navigate(search, page, true);
  }, [draft, navigate, search, page]);

  const setPage = useCallback((nextPage: number) => {
    if (draft === null) navigate(search, nextPage, false);
  }, [draft, navigate, search]);

  const replacePage = useCallback((nextPage: number) => {
    navigate(search, nextPage, true);
  }, [navigate, search]);

  return {
    search, page, setPage, replacePage,
    searchInput: draft ?? search,
    setSearchInput: setDraft,
    isSearching: draft !== null,
    querySuffix: tableQueryString(search, page),
  };
}
