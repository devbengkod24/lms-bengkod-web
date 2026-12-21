import Link from "next/link";
import { RiArrowDownSLine, RiArrowLeftLine } from "@remixicon/react";
import { ToastContainer } from "@/features/shared/toast";
import type { useAssignmentSubmission } from "../../hooks/useAssignmentSubmission";
import type { SubmissionField } from "../../types/submissionDetail";
import { getTypeLabel } from "../../utils/classroomAssignments";
import { primary, secondary } from "../detail/DetailControls";
import { AnswerAttachment } from "../submission-detail/AnswerAttachment";
import { AssistantSubmissionSummary } from "../submission-detail/AssistantSubmissionSummary";

type Model = ReturnType<typeof useAssignmentSubmission>;

function AssignmentFields({ model, fields, locked }: {
  model: Model;
  fields: SubmissionField[];
  locked: boolean;
}) {
  const { submissionData, scores, handleScoreChange } = model;
  if (!fields.length) return null;

  if (locked) {
    return (
      <details key={submissionData?.id} className="group min-w-0 rounded-xl border border-line bg-white">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-4 text-sm font-semibold text-navy800 hover:bg-navy50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700 sm:px-5 [&::-webkit-details-marker]:hidden">
          Instruksi &amp; Lampiran Tugas
          <RiArrowDownSLine size={18} aria-hidden className="shrink-0 motion-safe:transition-transform group-open:rotate-180" />
        </summary>
        <div className="divide-y divide-line border-t border-line px-4 sm:px-5">
          {fields.map(field => (
            <div key={field.id} className="space-y-3 py-4">
              {field.type === "longtext" ? (
                <p className="whitespace-pre-wrap text-sm leading-6 text-text [overflow-wrap:anywhere]">
                  {field.content || "Tidak ada instruksi"}
                </p>
              ) : (
                <AnswerAttachment q={field} locked />
              )}
            </div>
          ))}
        </div>
      </details>
    );
  }

  return (
    <section className="min-w-0 rounded-xl border border-line bg-white">
      <h2 className="border-b border-line px-4 py-4 text-base font-semibold text-ink sm:px-5">
        Jawaban Mahasiswa
      </h2>
      <div className="divide-y divide-line px-4 sm:px-5">
        {fields.map((field, index) => {
          const answer = submissionData?.answers?.find(item => item.builder_field_id === field.id);
          const file = field.type !== "longtext";
          const label = file ? "Berkas Jawaban" : "Jawaban Tertulis";
          return (
            <article key={field.id} className="min-w-0 space-y-3 py-4 sm:py-5">
              <h3 className="text-sm font-semibold text-navy800">{label}</h3>
              {file ? (
                <AnswerAttachment q={field} answer={answer} locked={false} />
              ) : (
                <p className="whitespace-pre-wrap text-sm leading-6 text-text [overflow-wrap:anywhere]">
                  {answer?.value_text || "Tidak ada jawaban"}
                </p>
              )}
              <label className="flex flex-wrap items-center justify-between gap-2 pt-1 text-sm font-medium text-ink">
                Nilai
                <span className="flex items-center gap-2">
                  <input type="number" min="0" max={field.points || 100}
                    aria-label={`Nilai ${label} bagian ${index + 1}`}
                    value={scores[field.id] ?? 0}
                    onChange={event => handleScoreChange(field.id, parseInt(event.target.value) || 0)}
                    className="h-10 w-24 rounded-lg border border-lineStrong bg-white px-3 text-center font-semibold tabular-nums text-navy900 outline-none focus:border-navy700 focus:ring-2 focus:ring-navy100"
                  />
                  <span className="text-muted-foreground">/ {field.points || 0} poin</span>
                </span>
              </label>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function AssistantAssignmentSubmission({ model }: { model: Model }) {
  const {
    classroomId, assignmentId, assignment, builderFields, submissionData,
    loading, failed, reload, handleSave, isSaving,
  } = model;
  const back = {
    pathname: `/dashboard/asisten/kelas/${classroomId}/penilaian`,
    query: { idClassroom: classroomId, idAssignment: assignmentId },
  };
  const fields = builderFields.filter(field => ["file", "file_upload", "longtext"].includes(field.type || ""));
  const timestamp = submissionData?.updated_at || submissionData?.submitted_at;
  const date = timestamp ? new Date(timestamp).toLocaleString("id-ID", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta",
  }) : "-";

  return (
    <div className="min-w-0 space-y-5 text-text">
      <header>
        <Link href={back} className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-navy800 hover:underline">
          <RiArrowLeftLine size={16} aria-hidden /> Kembali ke Daftar Mahasiswa
        </Link>
        <h1 className="text-xl font-bold text-ink sm:text-2xl">Penilaian Tugas</h1>
        {!loading && (
          <p className="mt-1.5 break-words text-sm text-muted-foreground">
            {assignment.title || "Tugas Kelas"}{assignment.type && ` · ${getTypeLabel(assignment.type)}`}
          </p>
        )}
      </header>
      {loading || failed || !submissionData ? (
        <div role="status" className="rounded-xl border border-line bg-white p-8 text-center text-sm">
          {loading ? "Memuat jawaban…" : failed ? (
            <>
              <p>Jawaban mahasiswa gagal dimuat.</p>
              <button type="button" className={secondary + " mt-3"} onClick={reload}>Coba Lagi</button>
            </>
          ) : "Jawaban mahasiswa tidak ditemukan."}
        </div>
      ) : (
        <>
          <AssistantSubmissionSummary submission={submissionData} date={date} />
          <AssignmentFields model={model} fields={fields.filter(field => field.is_locked)} locked />
          <AssignmentFields model={model} fields={fields.filter(field => !field.is_locked)} locked={false} />
          <div className="flex justify-end gap-2">
            <Link href={back} className={secondary + " !h-10"}>Batal</Link>
            <button type="button" disabled={isSaving} onClick={handleSave}
              className={primary + " !h-10 disabled:cursor-wait disabled:opacity-60"}>
              {isSaving ? "Menyimpan…" : "Simpan Nilai"}
            </button>
          </div>
        </>
      )}
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}
