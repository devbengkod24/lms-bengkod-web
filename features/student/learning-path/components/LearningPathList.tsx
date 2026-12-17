"use client";

import { useLearningPathList } from "../hooks/useLearningPathList";
import { StudentDataState } from "@/features/student/dashboard-ui";
import { LearningPathCard } from "./LearningPathCard";
import { LearningPathFilters } from "./LearningPathFilters";

export function LearningPathList() {
  const { error, setError, setAttempt, status, setStatus, category, setCategory, query, setQuery, categories, filtered, paths, categoryPaths } = useLearningPathList();

  return (
    <div className="space-y-[18px] font-[family-name:var(--student-font-poppins)]">
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-surface">
        <header className="px-5 py-4 sm:px-[22px] sm:py-5">
          <h1 className="text-xl font-semibold text-ink">Pembelajaran Saya</h1>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-500">Kelola dan pantau seluruh aktivitas pembelajaran yang sedang maupun telah Anda ikuti.</p>
        </header>
        <LearningPathFilters categories={categories} category={category} setCategory={setCategory}
          status={status} setStatus={setStatus} query={query} setQuery={setQuery} categoryPaths={categoryPaths} />
      </section>
      {error ? <StudentDataState state="error" message="Learning path gagal dimuat. Periksa koneksi dan coba lagi." retry={() => {
        setError(false);
        setAttempt((value) => value + 1);
      }} /> : !paths ? <StudentDataState state="loading" message="Memuat learning path…" />
        : !filtered.length ? <StudentDataState state="empty" message="Tidak ada learning path dengan filter yang dipilih." />
          : <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((path) => <li key={path.id} className="min-w-0"><LearningPathCard path={path} /></li>)}
          </ul>}
    </div>
  );
}
