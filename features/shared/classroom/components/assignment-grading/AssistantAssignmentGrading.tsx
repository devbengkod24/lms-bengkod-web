import Link from "next/link";
import { useState } from "react";
import { ToastContainer } from "@/features/shared/toast";
import { RiArrowLeftLine, RiDownloadLine } from "@remixicon/react";
import type { useAssignmentGrading } from "../../hooks/useAssignmentGrading";
import { filterAssignmentStudents } from "../../utils/assignmentGrading";
import { getTypeLabel } from "../../utils/classroomAssignments";
import { visibleRows } from "../../utils/detail";
import { DetailTable, Pager, Search, secondary, toolbar } from "../detail/DetailControls";
import { AssistantStudentRow } from "../module-grading/AssistantGradingRow";

type Model = ReturnType<typeof useAssignmentGrading>;

const deadlineFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric", month: "long", year: "numeric",
  hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta",
});

function AssignmentHeader({ model }: { model: Model }) {
  const { classroomId, overview, deadline, students } = model;
  const classroom = students.find(student => student.classroom_name)?.classroom_name;
  const type = overview.assignment_type;
  const end = Date.parse(deadline || "");
  return (
    <header>
      {classroomId && (
        <Link href={`/dashboard/asisten/kelas/${classroomId}?tab=tugas`}
          className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-navy800 hover:underline">
          <RiArrowLeftLine size={16} aria-hidden /> Kembali ke Tugas Kelas
        </Link>
      )}
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="min-w-0 break-words text-xl font-bold leading-tight text-ink sm:text-2xl">
          {overview.assignment_title || "Penilaian Tugas Kelas"}
        </h1>
        {type && <span className="rounded-full bg-navy50 px-2.5 py-1 text-xs font-semibold text-navy800">{getTypeLabel(type)}</span>}
      </div>
      <div className="mt-1.5 flex flex-col gap-1 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
        {classroom && <span>{classroom}</span>}
        {Number.isFinite(end) && (
          <span className={classroom ? "sm:border-l sm:border-lineStrong sm:pl-3" : ""}>
            Tenggat <time dateTime={deadline}>{deadlineFormat.format(end)} WIB</time>
          </span>
        )}
      </div>
    </header>
  );
}

export function AssistantAssignmentGrading({ model }: { model: Model }) {
  const { students, overview, loading, failed, reload, itemsPerPage, isDownloading, handleDownloadAllFile, handleDetailClick } = model;
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [requested, setPage] = useState(1);
  const matches = filterAssignmentStudents(students, search, filter);
  const { rows, page } = visibleRows(matches, requested, itemsPerPage);
  const total = overview.submission_summary?.total_students ?? students.length;
  const submitted = overview.submission_summary?.submitted ?? students.filter(s => s.id != null).length;
  return (
    <div className="min-w-0 space-y-5 text-text">
      <AssignmentHeader model={model} />
      <section aria-label="Daftar mahasiswa" className="min-w-0 rounded-xl border border-line bg-white">
        {loading || failed ? (
          <div role="status" className="px-5 py-10 text-center text-sm">
            {loading ? "Memuat daftar mahasiswa…" : (
              <>
                <p>Daftar mahasiswa gagal dimuat.</p>
                <button type="button" className={secondary + " mt-3"} onClick={reload}>Coba Lagi</button>
              </>
            )}
          </div>
        ) : (
          <>
            <div className={toolbar + " border-b border-line sm:py-5"}>
              <div>
                <h2 className="text-base font-semibold text-ink">Daftar Mahasiswa</h2>
                <p className="mt-1 text-sm tabular-nums text-muted-foreground">
                  {total} mahasiswa · {submitted} terkumpul · {Math.max(0, total - submitted)} belum mengumpulkan
                </p>
              </div>
              <button type="button" onClick={handleDownloadAllFile} disabled={isDownloading || !submitted}
                title={!submitted ? "Belum ada jawaban yang dikumpulkan" : undefined}
                className={secondary + " text-navy800 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-white max-sm:w-full"}>
                <RiDownloadLine size={16} aria-hidden /> {isDownloading ? "Mengunduh…" : "Unduh Semua Berkas"}
              </button>
            </div>
            <div className={toolbar}>
              <Search label="Cari mahasiswa" value={search} change={value => { setSearch(value); setPage(1); }} />
              <select aria-label="Status pengumpulan" value={filter} onChange={event => { setFilter(event.target.value); setPage(1); }}
                className="h-9 rounded-lg border border-line bg-white px-3 text-sm text-text focus:border-navy700 focus:ring-2 focus:ring-navy100 max-sm:w-full">
                <option value="all">Semua Status</option>
                <option value="submitted">Terkumpul</option>
                <option value="missing">Belum Mengumpulkan</option>
                <option value="PENDING_GRADING">Perlu Dinilai</option>
                <option value="GRADED">Sudah Dinilai</option>
              </select>
            </div>
            {rows.length ? (
              <DetailTable headings={["No", "Nama Mahasiswa", "Status", "Skor", "Waktu Pengumpulan", "Aksi"]}
                centered={["Status", "Skor", "Waktu Pengumpulan"]}
                className="mx-4 mb-4 rounded-xl border border-line sm:mx-5 sm:mb-5 [&_thead]:border-y-0 sm:[&_th]:py-3">
                {rows.map((student, index) => (
                  <AssistantStudentRow key={student.student_id} student={student} number={(page - 1) * itemsPerPage + index + 1}
                    timestamp={student.updated_at || student.submitted_at}
                    onView={student.id ? () => handleDetailClick(student.id) : undefined} />
                ))}
              </DetailTable>
            ) : (
              <p role="status" className="px-5 py-10 text-center text-sm text-muted-foreground">
                {students.length ? "Tidak ada mahasiswa yang sesuai dengan pencarian atau filter." : "Belum ada mahasiswa di kelas ini."}
              </p>
            )}
            {matches.length > itemsPerPage && (
              <Pager total={matches.length} size={itemsPerPage} page={page} change={setPage} label="mahasiswa" />
            )}
          </>
        )}
      </section>
      <ToastContainer />
    </div>
  );
}
