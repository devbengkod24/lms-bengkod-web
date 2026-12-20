import Link from "next/link";
import { useState } from "react";
import { RiArrowLeftLine } from "@remixicon/react";
import type { ModuleGradingModel } from "../../hooks/useModuleGrading";
import { visibleRows } from "../../utils/detail";
import { filterModuleStudents, type SubmissionFilter } from "../../utils/moduleGrading";
import { DetailTable, Pager, Search, secondary, toolbar } from "../detail/DetailControls";
import { AssistantGradingRow } from "./AssistantGradingRow";

const pageSize = 10;
const filters = [
  ["all", "Semua"], ["submitted", "Terkumpul"], ["missing", "Belum Mengumpulkan"], ["pending", "Perlu Dinilai"],
] as const;

export function AssistantModuleGrading({ model }: { model: ModuleGradingModel }) {
  const { context, title, students, hasManualGrading, loading, failed, reload } = model;
  const [filter, setFilter] = useState<SubmissionFilter>("all");
  const [search, setSearch] = useState("");
  const [requested, setPage] = useState(1);
  const { counts, matches } = filterModuleStudents(students, filter, search);
  const { rows, page } = visibleRows(matches, requested, pageSize);
  const classroom = students.find(s => String(s.classroom_id) === context.classroomId)?.classroom_name;
  const label = context.type === "QUIZ" ? "Penilaian Kuis" : "Penilaian Assignment";
  const manual = hasManualGrading || counts.pending > 0;
  return (
    <div className="min-w-0 space-y-5 text-text">
      <header>
        {context.classroomId && (
          <Link className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-navy800 hover:underline"
            href={`/dashboard/asisten/kelas/${context.classroomId}?penilaian=${context.type}`}>
            <RiArrowLeftLine size={16} aria-hidden /> Kembali ke Penilaian Modul
          </Link>
        )}
        <h1 className="break-words text-xl font-bold leading-tight text-ink sm:text-2xl">{title || label}</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {title && label}{title && classroom && " · "}{classroom}
        </p>
      </header>
      {loading || failed ? (
        <div role="status" className="rounded-xl border border-line bg-white px-5 py-10 text-center text-sm">
          {loading ? "Memuat daftar mahasiswa…" : (
            <>
              <p>Daftar mahasiswa gagal dimuat.</p>
              <button type="button" className={secondary + " mt-3"} onClick={reload}>Coba Lagi</button>
            </>
          )}
        </div>
      ) : (
        <>
          <section aria-label="Ringkasan pengumpulan" className="rounded-xl border border-line bg-white p-4 sm:p-5">
            <dl className="grid grid-cols-3 divide-x divide-line">
              {filters.slice(0, 3).map(([id, name]) => (
                <div key={id} className="px-2 first:pl-0 last:pr-0 sm:px-6">
                  <dt className="text-xs text-muted-foreground [overflow-wrap:anywhere] sm:text-sm">{id === "all" ? "Total Mahasiswa" : name}</dt>
                  <dd className="mt-1 text-xl font-semibold tabular-nums text-navy900 sm:text-2xl">{counts[id]}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section aria-label="Daftar mahasiswa" className="min-w-0 rounded-xl border border-line bg-white">
            <div className={toolbar}>
              <div className="flex flex-wrap gap-1.5">
                {filters.map(([id, name]) => (id !== "pending" || manual) && (
                  <button type="button" key={id} aria-pressed={filter === id} onClick={() => { setFilter(id); setPage(1); }}
                    className={`rounded-full border px-3 py-1.5 text-[13px] ${filter === id
                      ? "border-navy100 bg-navy50 font-semibold text-navy800" : "border-line bg-white text-muted-foreground hover:bg-slate-50"}`}>
                    {name}<span className="ml-1.5 text-xs tabular-nums">{counts[id]}</span>
                  </button>
                ))}
              </div>
              <Search label="Cari nama mahasiswa..." value={search} change={value => { setSearch(value); setPage(1); }} />
            </div>
            {rows.length ? (
              <DetailTable headings={["No", "Mahasiswa", "Status", "Skor", "Waktu Pengumpulan", "Aksi"]}
                centered={["Status", "Skor", "Waktu Pengumpulan"]}
                className="mx-4 mb-4 rounded-xl border border-line sm:mx-5 sm:mb-5 [&_thead]:border-y-0 sm:[&_th]:py-3">
                {rows.map((student, i) => (
                  <AssistantGradingRow key={`${student.student_id}-${student.classroom_id}`} student={student}
                    number={(page - 1) * pageSize + i + 1} context={context} />
                ))}
              </DetailTable>
            ) : (
              <p role="status" className="px-5 py-10 text-center text-sm text-muted-foreground">
                {students.length ? "Tidak ada mahasiswa yang sesuai dengan pencarian atau filter." : "Belum ada mahasiswa di kelas ini."}
              </p>
            )}
            {matches.length > pageSize && <Pager total={matches.length} size={pageSize} page={page} change={setPage} label="mahasiswa" />}
          </section>
        </>
      )}
    </div>
  );
}
