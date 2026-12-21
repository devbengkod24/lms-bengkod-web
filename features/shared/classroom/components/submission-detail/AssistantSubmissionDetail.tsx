import Link from "next/link";
import { RiArrowLeftLine } from "@remixicon/react";
import { ToastContainer } from "@/features/shared/toast";
import { isManualGradingField } from "@/app/api/kursus";
import type { SubmissionDetailModel } from "../../hooks/useSubmissionDetail";
import { MODULE_TEXT } from "../../utils/classroomModules";
import { getAnswer, submissionDate } from "../../utils/submissionGrading";
import { primary, secondary } from "../detail/DetailControls";
import { AssistantAnswerCard } from "./AssistantAnswerCard";
import { AssistantSubmissionSummary } from "./AssistantSubmissionSummary";

export function AssistantSubmissionDetail({ model }: { model: SubmissionDetailModel }) {
  const { type, classroomId, assignmentId, itemType, title, submission, questions, scores, loading, saving } = model;
  const quiz = type === "QUIZ";
  const back = {
    pathname: `/dashboard/asisten/kelas/${classroomId}/${MODULE_TEXT[type].route}/${assignmentId}`,
    query: { assignmentId, classroomId, itemType },
  };

  const showSave = !quiz || questions.some(isManualGradingField);
  const fields = quiz ? questions : questions.filter(q =>
    (q.is_locked ?? true) || ["longtext", "file", "file_upload"].includes(q.type || "")
  );

  return (
    <div className="min-w-0 space-y-5 text-text">
      <header>
        <Link href={back} className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-navy800 hover:underline">
          <RiArrowLeftLine size={16} aria-hidden /> Kembali ke Daftar Mahasiswa
        </Link>
        <h1 className="text-xl font-bold text-ink sm:text-2xl">Jawaban Mahasiswa</h1>
        <p className="mt-1.5 break-words text-sm text-muted-foreground">
          {quiz ? "Kuis" : "Assignment Modul"}{title && !loading && ` · ${title}`}
        </p>
      </header>
      {loading || !submission ? (
        <p role="status" className="rounded-xl border border-line bg-white p-8 text-center text-sm">
          {loading ? "Memuat jawaban…" : "Jawaban mahasiswa tidak ditemukan."}
        </p>
      ) : (
        <>
          <AssistantSubmissionSummary submission={submission} date={submissionDate(type, submission)} />
          <div className="space-y-4">
            {fields.map((q, index) => (
              <AssistantAnswerCard key={q.id} quiz={quiz} index={index} q={q} scores={scores}
                answer={getAnswer(submission, q.id)} handleScoreChange={model.handleScoreChange} />
            ))}
          </div>
          {showSave && (
            <div className="flex justify-end gap-2">
              <Link href={back} className={secondary + " !h-10"}>Batal</Link>
              <button type="button" disabled={saving} onClick={model.handleSave}
                className={primary + " !h-10 disabled:cursor-wait disabled:opacity-60"}>
                {saving ? "Menyimpan…" : "Simpan Nilai"}
              </button>
            </div>
          )}
          <ToastContainer />
        </>
      )}
    </div>
  );
}
