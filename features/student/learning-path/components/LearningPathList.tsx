"use client";

import { useLearningPathList } from "../hooks/useLearningPathList";
import { StudentDataState } from "@/features/student/dashboard-ui";
import { LearningPathCard } from "./LearningPathCard";
import { LearningPathFilters } from "./LearningPathFilters";

export function LearningPathList() {
  const { error, setError, setAttempt, status, setStatus, category, setCategory, query, setQuery, categories, filtered, paths, categoryPaths } = useLearningPathList();

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-semibold text-ink">Learning Path Saya</h1>
        <p className="mt-1 !text-sm leading-relaxed text-muted-foreground">Pantau progres materi dan lanjutkan belajar di jalur pilihan Anda.</p>
      </header>
      <section aria-label="Daftar Learning Path" className="rounded-xl border border-line bg-surface">
        <LearningPathFilters categories={categories} category={category} setCategory={setCategory}
          status={status} setStatus={setStatus} query={query} setQuery={setQuery} categoryPaths={categoryPaths} />
        <div className="border-t border-line [&>div]:border-0">
          {error ? (
            <StudentDataState state="error" message="Learning path gagal dimuat. Periksa koneksi dan coba lagi." retry={() => {
              setError(false);
              setAttempt((value) => value + 1);
            }} />
          ) : !paths ? (
            <StudentDataState state="loading" message="Memuat learning path…" />
          ) : !filtered.length ? (
            <StudentDataState state="empty" message={paths.length ? "Tidak ada Learning Path yang cocok. Coba kata kunci atau filter lain." : "Belum ada Learning Path yang tersedia."} />
          ) : (
            <ul className="grid gap-5 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
              {filtered.map((path) => <li key={path.id} className="min-w-0"><LearningPathCard path={path} /></li>)}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
