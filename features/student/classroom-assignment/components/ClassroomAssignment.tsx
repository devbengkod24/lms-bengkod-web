"use client";

import { useState } from "react";
import Link from "next/link";
import { RiArrowLeftLine, RiFileList3Line } from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import ConfirmModal from "@/features/shared/components/ConfirmModal";
import { StudentDataState } from "@/features/student/dashboard-ui";
import { Button } from "@/features/shared/ui";
import { useClassroomAssignment } from "../hooks/useClassroomAssignment";
import { AssignmentField } from "./AssignmentField";

function dateLabel(value: string) {
  return new Date(value).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });
}

export function ClassroomAssignment({ classroomId, assignmentId }: { classroomId: string; assignmentId: string }) {
  const { assignment, submission, pending, overdue, state, error, retry, submit, timeLeft } = useClassroomAssignment(classroomId, assignmentId);
  const [showConfirm, setShowConfirm] = useState(false);
  const [edit, setEdit] = useState(false);
  const [text, setText] = useState<Record<number, string>>({});
  const [files, setFiles] = useState<Record<number, File>>({});

  if (state === "loading") return <StudentDataState state="loading" message="Memuat detail tugas…" />;
  if (state === "error") return <StudentDataState state="error" message={error} retry={retry} />;
  if (!assignment) return <StudentDataState state="empty" message="Detail tugas belum tersedia." />;

  const fields = [...(assignment.builder_fields ?? [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  const submitted = Boolean(submission);
  const graded = submitted && submission.status !== "PENDING_GRADING";
  const canEdit = !overdue && (!submitted || edit);
  const totalScore = submission?.answers?.reduce((sum, answer) => sum + Number(answer.score ?? 0), 0) ?? 0;
  const submittedAt = submission?.graded_at || submission?.last_attempted_at || submission?.attempted_at || submission?.submitted_at;

  return (
    <div className="space-y-4">
      <Link href={`/dashboard/student/classroom/${classroomId}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-navy800 hover:underline">
        <RiArrowLeftLine aria-hidden="true" className="size-4" /> Kembali ke kelas
      </Link>
      <section className="flex flex-wrap items-start gap-4 rounded-xl border border-line bg-surface p-5">
        <RiFileList3Line aria-hidden="true" className="size-11 shrink-0 rounded-xl bg-navy50 p-2.5 text-navy800" />
        <div className="min-w-0 flex-1 space-y-2">
          <h1 className="break-words text-xl font-semibold text-ink">{assignment.title}</h1>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {assignment.start_time && <span>Diberikan {dateLabel(assignment.start_time)}</span>}
            {assignment.end_time && <span>Tenggat {dateLabel(assignment.end_time)}</span>}
            {submittedAt && <span>Terkumpul {dateLabel(submittedAt)}</span>}
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={`rounded-md px-2 py-1 text-xs font-medium ${graded ? "bg-green-50 text-success" : submitted ? "bg-amber100 text-amber900" : "bg-dangerBg text-danger"}`}>
              {graded ? "Sudah Dinilai" : submitted ? "Menunggu Dinilai" : "Belum Dikumpulkan"}
            </span>
            {!submitted && timeLeft && <span className="rounded-md bg-canvas px-2 py-1 text-xs text-text">{timeLeft}</span>}
          </div>
        </div>
        {graded && <p className="shrink-0 text-2xl font-semibold text-navy800">{totalScore} <span className="text-sm text-muted-foreground">/ 100</span></p>}
      </section>
      {!fields.length && <StudentDataState state="empty" message="Belum ada instruksi tugas." />}
      {fields.map((field) => {
        const answer = submission?.answers?.find((item) => item.builder_field_id === field.id);
        return <AssignmentField key={field.id} field={field} answer={answer} editing={canEdit} graded={graded}
          file={files[field.id]} text={text[field.id] ?? (edit ? answer?.value_text ?? "" : "")}
          onText={(value) => setText((previous) => ({ ...previous, [field.id]: value }))}
          onFile={(value) => setFiles((previous) => ({ ...previous, [field.id]: value }))}
        />;
      })}
      {fields.length > 0 && !overdue && (
        <div className="flex flex-wrap justify-end gap-2">
          {submitted && !edit && <Button variant="outline" onClick={() => {
            setText({});
            setFiles({});
            setEdit(true);
          }}>Edit Jawaban</Button>}
          {submitted && edit && <Button variant="outline" disabled={pending} onClick={() => setEdit(false)}>Batal</Button>}
          {canEdit && <Button disabled={pending} className="bg-navy800 shadow-none hover:bg-navy700" onClick={() => setShowConfirm(true)}>
            {pending ? "Mengirim…" : edit ? "Perbarui Jawaban" : "Kumpulkan Tugas"}
          </Button>}
        </div>
      )}
      <ConfirmModal isOpen={showConfirm} onClose={() => { if (!pending) setShowConfirm(false); }} title="Konfirmasi Pengiriman"
        message="Apakah Anda yakin ingin mengumpulkan tugas ini?" subMessage="Pastikan semua berkas dan jawaban Anda sudah benar."
        cancelText="Periksa Lagi" confirmText="Ya, Kirim Sekarang" isLoading={pending}
        onConfirm={async () => {
          const values = edit ? Object.fromEntries(fields
            .filter((field) => field.type === "longtext")
            .map((field) => [field.id, text[field.id] ?? submission?.answers?.find((answer) => answer.builder_field_id === field.id)?.value_text ?? ""])) : text;
          if (await submit(values, files)) setEdit(false);
          setShowConfirm(false);
        }}
      />
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}
