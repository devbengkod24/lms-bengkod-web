"use client";

import { useState } from "react";
import Link from "next/link";
import { RiArrowLeftLine } from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ConfirmModal from "@/features/shared/components/ConfirmModal";
import { StudentDataState } from "@/features/student/dashboard-ui";
import { Button } from "@/features/shared/ui";
import { useClassroomAssignment } from "../hooks/useClassroomAssignment";
import { submissionState } from "../submissionState";
import { AssignmentField } from "./AssignmentField";
import { AssignmentHeader } from "./AssignmentHeader";
import type { AssignmentField as Field } from "../types";

function groupFields(fields: Field[]) {
  const visible = fields.filter(field => ["longtext", "file", "file_upload"].includes(field.type));
  return [
    { title: "Detail Tugas", items: visible.filter(field => field.is_locked) },
    { title: "Pengumpulan Tugas", items: visible.filter(field => !field.is_locked) },
  ].filter(group => group.items.length > 0);
}

export function ClassroomAssignment({ classroomId, assignmentId }: { classroomId: string; assignmentId: string }) {
  const { assignment, submission, readOnly, pending, overdue, state, error, retry, submit, timeLeft } = useClassroomAssignment(classroomId, assignmentId);
  const [showConfirm, setShowConfirm] = useState(false);
  const [edit, setEdit] = useState(false);
  const [text, setText] = useState<Record<number, string>>({});
  const [files, setFiles] = useState<Record<number, File>>({});

  if (state === "loading") return <StudentDataState state="loading" message="Memuat detail tugas…" />;
  if (state === "error") return <StudentDataState state="error" message={error} retry={retry} />;
  if (!assignment) return <StudentDataState state="empty" message="Detail tugas belum tersedia." />;

  const fields = [...(assignment.builder_fields ?? [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  const groups = groupFields(fields);
  const submitted = Boolean(submission);
  const { graded, editable, submittedAt, status } = submissionState(submission, overdue, readOnly);
  const canEdit = editable && (!submitted || edit);
  const rawScore = submission?.total_score;
  const totalScore = rawScore == null || String(rawScore).trim() === "" ? null : Number(rawScore);

  return (
    <div className="space-y-4">
      <Link href={`/dashboard/student/classroom/${classroomId}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-navy800 hover:underline">
        <RiArrowLeftLine aria-hidden="true" className="size-4" /> Kembali ke kelas
      </Link>
      <AssignmentHeader assignment={assignment} status={status} submittedAt={submittedAt} timeLeft={timeLeft} score={totalScore} />
      {readOnly && <p role="status" className="rounded-xl bg-navy50 px-4 py-3 text-sm text-navy800">Kelas sudah berakhir. Instruksi dan jawaban hanya dapat dibaca.</p>}
      {!fields.length && <StudentDataState state="empty" message="Belum ada instruksi tugas." />}
      {groups.map(({ title, items }, index) => (
        <section key={title} aria-label={title} className="rounded-2xl border border-line bg-white px-4 shadow-sm sm:px-6">
          <h2 className="border-b border-line py-4 !text-base font-bold text-navy800">{title}</h2>
          <div>
            {items.map((field) => {
              const answer = submission?.answers?.find((item) => item.builder_field_id === field.id);
              return <AssignmentField key={field.id} field={field} answer={answer} editing={canEdit} graded={graded}
                file={files[field.id]} text={text[field.id] ?? (edit ? answer?.value_text ?? "" : "")}
                onText={(value) => setText((previous) => ({ ...previous, [field.id]: value }))}
                onFile={(value) => setFiles((previous) => ({ ...previous, [field.id]: value }))}
              />;
            })}
          </div>
          {index === groups.length - 1 && editable && (
            <div className="sticky bottom-0 z-20 -mx-4 flex items-center justify-end gap-2 rounded-b-2xl border-t border-line bg-white px-4 py-4 sm:-mx-6 sm:px-6">
              {submitted && !edit && <Button variant="outline" className="h-11 w-full sm:w-auto" onClick={() => {
                setText({});
                setFiles({});
                setEdit(true);
              }}>Edit Jawaban</Button>}
              {submitted && edit && <Button variant="outline" className="h-11" disabled={pending} onClick={() => setEdit(false)}>Batal</Button>}
              {canEdit && <Button disabled={pending} className="h-11 min-w-0 flex-1 rounded-lg bg-navy800 px-3 text-white shadow-none hover:bg-navy700 sm:flex-none sm:px-5" onClick={() => setShowConfirm(true)}>
                {pending ? "Mengirim…" : edit ? "Perbarui Jawaban" : "Kumpulkan Tugas"}
              </Button>}
            </div>
          )}
        </section>
      ))}
      <ConfirmModal isOpen={!readOnly && showConfirm} onClose={() => { if (!pending) setShowConfirm(false); }} title="Konfirmasi Pengiriman"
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
      <ToastContainer
        position="top-right"
        autoClose={3000}
        toastStyle={{ minHeight: 44, fontSize: 13, padding: "4px 8px" }}
      />
    </div>
  );
}
