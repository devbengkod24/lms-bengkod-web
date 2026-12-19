"use client";

import { StudentDataState, StudentSearch } from "@/features/student/dashboard-ui";
import { useEnrollPath } from "../hooks/useEnrollPath";
import { EnrollmentHeader } from "./EnrollmentHeader";
import { EnrollPathCards } from "./EnrollPathCards";

export function EnrollPath() {
  const { error, setError, query, setQuery, setAttempt, visible, search } = useEnrollPath();

  return (
    <div className="space-y-5">
      <EnrollmentHeader step={1} title="Pilih Learning Path" description="Pilih jalur pembelajaran untuk melanjutkan pendaftaran kelas." />
      {error ? (
        <StudentDataState state="error" message={error} retry={() => {
          setError("");
          setAttempt(value => value + 1);
        }} />
      ) : !visible ? (
        <StudentDataState state="loading" message="Memuat pilihan Learning Path…" />
      ) : (
        <section aria-labelledby="available-paths" className="rounded-xl border border-line bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-6">
            <h2 id="available-paths" className="text-base font-semibold text-ink">
              Learning Path Tersedia <span aria-live="polite" className="font-medium text-muted-foreground">({visible.length})</span>
            </h2>
            {(visible.length > 1 || query.length > 0) && (
              <StudentSearch value={query} onChange={event => setQuery(event.target.value)}
                placeholder="Cari Learning Path…" aria-label="Cari Learning Path pendaftaran" />
            )}
          </div>
          {visible.length ? (
            <EnrollPathCards paths={visible} />
          ) : (
            <p role="status" className="px-6 py-10 text-center text-sm text-muted-foreground">
              {search ? "Tidak ada jalur yang cocok dengan pencarian." : "Belum ada jalur yang tersedia untuk pendaftaran ini."}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
