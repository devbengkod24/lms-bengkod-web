"use client";

import { useEffect, useState } from "react";
import Header from "@/features/shared/components/Header";
import Footer from "@/features/shared/components/Footer";
import Pagination from "@/features/shared/components/PaginationCustom";
import { usePathCatalog } from "../hooks/usePathCatalog";
import { filterPaths } from "../utils/filters";
import { PathCard } from "./PathCard";
import { PathFilters } from "./PathFilters";

export function LearningPathCatalog() {
  const { paths, categories, loading, error, retry } = usePathCatalog();
  const [category, setCategory] = useState("Semua");
  const [search, setSearch] = useState("");
  const [levels, setLevels] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("category")?.trim().toLowerCase();
    const match = categories.find((name) => name.toLowerCase() === requested);
    if (match) setCategory(match);
  }, [categories]);
  const filtered = filterPaths(paths, category, search, levels);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const reset = () => { setCategory("Semua"); setSearch(""); setLevels([]); setPage(1); };
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FA]">
      <Header />
      <main className="mx-auto w-full max-w-[1344px] flex-1 px-4 pb-20 pt-10 sm:px-8 lg:pt-12">
        <h1 className="text-[30px] font-bold leading-tight text-slate-900 sm:text-[40px] sm:leading-[48px]">Semua Learning Path</h1>
        <p className="mt-3 max-w-[650px] text-base leading-[26px] text-slate-600">
          Jelajahi alur pembelajaran terstruktur yang dirancang untuk mengasah keahlian Anda dari tingkat dasar hingga mahir.
        </p>
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
          <PathFilters paths={paths} categories={categories} category={category} search={search} levels={levels} loading={loading}
            onCategory={(value) => { setCategory(value); setPage(1); }}
            onSearch={(value) => { setSearch(value); setPage(1); }}
            onLevel={(value) => { setLevels((previous) => previous.includes(value) ? previous.filter((level) => level !== value) : [...previous, value]); setPage(1); }} />
          <section aria-label="Hasil learning path" aria-busy={loading} className="min-w-0">
            <p role="status" aria-live="polite" className="mb-4 text-sm leading-5 text-slate-600">
              {loading ? "Memuat learning path…" : error ? "Learning path belum dapat ditampilkan" : `Menampilkan ${filtered.length} learning path`}
            </p>
            {loading ? (
              <div aria-hidden="true" className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }, (_, index) => <div key={index} className="min-h-[420px] overflow-hidden rounded-2xl border border-slate-200 bg-white motion-safe:animate-pulse">
                  <div className="aspect-[16/9] bg-slate-200" />
                  <div className="space-y-4 p-5"><div className="h-3 w-1/3 rounded bg-slate-100" /><div className="h-5 w-4/5 rounded bg-slate-200" /><div className="h-10 rounded bg-slate-100" /></div>
                </div>)}
              </div>
            ) : error ? (
              <div role="alert" className="rounded-2xl border border-red-200 bg-white px-6 py-12 text-center">
                <h2 className="text-lg font-semibold text-slate-900">Gagal memuat learning path</h2>
                <p className="mx-auto mb-5 mt-2 max-w-md text-sm text-slate-600">{error}</p>
                <button type="button" onClick={retry} className="rounded-lg bg-primary1 px-5 py-2.5 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary1">Coba lagi</button>
              </div>
            ) : !filtered.length ? (
              <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
                <h2 className="text-lg font-semibold text-slate-900">Learning path tidak ditemukan</h2>
                <p className="mb-5 mt-2 text-sm text-slate-600">{paths.length ? "Coba kata kunci lain atau ubah filter kategori dan level." : "Belum ada learning path yang tersedia. Silakan kunjungi kembali nanti."}</p>
                {paths.length > 0 && <button type="button" onClick={reset} className="rounded px-3 py-2 text-sm font-semibold text-primary1 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary1">Tampilkan semua learning path</button>}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">{visible.map((path) => <PathCard key={path.id} path={path} />)}</div>
                {filtered.length > pageSize && <div className="mt-8">
                  <Pagination totalPages={totalPages} currentPage={currentPage} setCurrentPage={setPage} pageSize={pageSize}
                    setPageSize={(size) => { setPageSize(size); setPage(1); }} pageSizeOptions={[6, 12, 24, 48]} />
                </div>}
              </>
            )}
          </section>
        </div>
      </main>
      <div className="mx-auto w-full max-w-[1344px]"><Footer /></div>
    </div>
  );
}
