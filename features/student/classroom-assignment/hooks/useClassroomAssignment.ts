"use client";

import { assignmentReadOnly } from "@/app/lib/classroomStatus";
import { getClassroomDetail3, getAssignmentDetailStudent, getMySubmissionStudent, submitAssignmentStudent, uploadFile } from "../services/classroom-assignment";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { submissionState } from "../submissionState";
import { serializeFileAnswer } from "@/app/lib/formatFile";
import type { AssignmentSubmission, ClassroomAssignmentData, SubmittedAnswer } from "../types";

export function useClassroomAssignment(classroomId: string, assignmentId: string) {
  const [assignment, setAssignment] = useState<ClassroomAssignmentData | null>(null);
  const [submission, setSubmission] = useState<AssignmentSubmission | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [pending, setPending] = useState(false);
  const [timeLeft, setTimeLeft] = useState("");
  const [overdue, setOverdue] = useState(false);
  const sending = useRef(false);
  const [readOnly, setReadOnly] = useState(true);
  const deadline = readOnly ? undefined : assignment?.end_time;

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [response, classroom] = await Promise.all([
          getAssignmentDetailStudent(classroomId, assignmentId),
          getClassroomDetail3(Number(classroomId)),
        ]);
        if (!active) return;
        setReadOnly(assignmentReadOnly(classroom.data));
        const data: ClassroomAssignmentData | null = response.data?.data ?? response.data ?? null;
        setAssignment(data);
        if (data?.end_time) setOverdue(Date.parse(data.end_time) <= Date.now());

        try {
          const response = await getMySubmissionStudent(classroomId, assignmentId);
          const result: AssignmentSubmission = response.data?.data ?? response.data;
          if (active) setSubmission(result?.submission_id ? result : null);
        } catch (failure) {
          // API mengembalikan 404 bila mahasiswa belum mengumpulkan tugas.
          if ((failure as { status?: number })?.status !== 404) throw failure;
          if (active) setSubmission(null);
        }

        if (active) setState("ready");
      } catch (failure) {
        if (!active) return;
        setError(getApiErrorMessage(failure, "Detail tugas gagal dimuat. Periksa koneksi dan coba lagi."));
        setState("error");
      }
    }

    void load();
    return () => { active = false; };
  }, [assignmentId, classroomId, attempt]);

  useEffect(() => {
    if (!deadline) return;
    function update() {
      const remaining = Math.ceil((Date.parse(deadline) - Date.now()) / 60_000);
      setOverdue(remaining <= 0);
      if (remaining <= 0) setTimeLeft("Waktu habis");
      else if (remaining >= 1440) setTimeLeft(`${Math.floor(remaining / 1440)} hari ${Math.floor((remaining % 1440) / 60)} jam lagi`);
      else if (remaining >= 60) setTimeLeft(`${Math.floor(remaining / 60)} jam ${remaining % 60} menit lagi`);
      else setTimeLeft(`${remaining} menit lagi`);
    }
    update();
    const timer = setInterval(update, 60_000);
    return () => clearInterval(timer);
  }, [deadline]);

  useEffect(() => {
    if (!pending) return;
    function warn(event: BeforeUnloadEvent) { event.preventDefault(); }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [pending]);

  async function submit(text: Record<number, string>, files: Record<number, File>) {
    if (readOnly || state !== "ready" || sending.current) return false;
    if (deadline && Date.parse(deadline) <= Date.now()) {
      toast.error("Batas waktu pengumpulan tugas telah berakhir.");
      return false;
    }

    if (!submissionState(submission, overdue).editable) {
      toast.error("Jawaban ini tidak dapat diubah.");
      return false;
    }
    sending.current = true;
    setPending(true);
    let submitting = false;
    try {
      const answers: SubmittedAnswer[] = [];
      for (const field of assignment?.builder_fields ?? []) {
        if (field.is_locked) continue;
        const file = files[field.id];
        if ((field.type === "file" || field.type === "file_upload") && file) {
          const uploaded = await uploadFile(file);
          answers.push({ builder_field_id: field.id, value_text: serializeFileAnswer(uploaded.url, file.name) });
        }
        if (field.type === "longtext" && text[field.id]) {
          answers.push({ builder_field_id: field.id, value_text: text[field.id] });
        }
      }

      submitting = true;
      const response = await submitAssignmentStudent(classroomId, assignmentId, { answers });
      setSubmission(response.data?.data ?? response.data ?? response);
      toast.success(getApiSuccessMessage(response, "Jawaban berhasil dikirim!"));
      return true;
    } catch (failure) {
      toast.error(getApiErrorMessage(
        failure,
        "Gagal mengirim jawaban. Silakan coba lagi.",
        submitting ? "assignment-submit" : undefined
      ));
      return false;
    } finally {
      sending.current = false;
      setPending(false);
    }
  }

  function retry() {
    setState("loading");
    setAttempt((previous) => previous + 1);
  }

  return { assignment, submission, readOnly, pending, overdue, state, error, retry, submit, timeLeft };
}
