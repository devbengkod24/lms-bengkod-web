"use client";

import { startTransition, useCallback, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { readTableQuery, resolveTableOptions, tableQueryString } from "./tableQuery";
import type { SortOrder, TableChange, TableQueryOptions } from "./tableQuery";

/** Contoh: useTableQuery({ filters: { status: ["active", "archived"] }, sortColumns: ["name"] }) */
export function useTableQuery(config: number | TableQueryOptions = {}) {
  const options = typeof config === "number" ? { debounceMs: config } : config;
  const { debounceMs = 300 } = options;
  const pathname = usePathname();
  const params = useSearchParams();
  const query = params.toString();
  const { filters, sort, order, query: normalized, active } = resolveTableOptions(query, options);
  const { search, page } = readTableQuery(params);
  const [draft, setDraft] = useState<string | null>(null);

  // Next.js menyinkronkan History API dengan useSearchParams tanpa memuat ulang route.
  const navigate = useCallback((nextSearch: string, nextPage: number, replace: boolean, base = normalized) => {
    const url = new URL(window.location.href);
    if (url.pathname !== pathname || url.searchParams.toString() !== query) return;
    url.search = tableQueryString(nextSearch, nextPage, base);
    if (url.href === window.location.href) return;
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  }, [pathname, query, normalized]);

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

  function changeOptions(change: TableChange, keepPage = false) {
    const next = resolveTableOptions(query, options, change);
    if (next.active === active) return;
    // Gabungkan teks yang masih menunggu debounce dengan filter dalam satu navigasi.
    startTransition(() => {
      navigate(draft ?? search, keepPage && draft === null ? page : 1, false, next.query);
      setDraft(null);
    });
  }

  return {
    search, page, setPage, replacePage,
    filters, sort, order,
    setFilter: (key: string, value: string | null, { keepPage = false } = {}) =>
      changeOptions({ type: "filter", key, value }, keepPage),
    resetTable: () => {
      const cleared = resolveTableOptions(query, options, { type: "resetFilters" });
      const next = resolveTableOptions(cleared.query, options, { type: "sort", column: null, order: "asc" });
      navigate("", 1, false, next.query);
      setDraft(null);
    },
    resetFilters: () => changeOptions({ type: "resetFilters" }),
    setSort: (column: string | null, direction: SortOrder = "asc") =>
      changeOptions({ type: "sort", column, order: direction }),
    searchInput: draft ?? search,
    setSearchInput: setDraft,
    isSearching: draft !== null,
    querySuffix: tableQueryString(search, page, active),
  };
}
