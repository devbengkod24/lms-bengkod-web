"use client";

import { useCallback, useRef, useState } from "react";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { latestAttemptAnswers, latestAttemptScore } from "@/app/lib/quiz";
import { useKursusContext } from "@/features/shared/kursus/KursusContext";
import { getQuizSubmission, submitQuizAnswer, uploadFile, type MySubmissionResponse, type SubmissionAnswer, type SubmitAnswerResponse } from "../services/lesson";
import type { LessonAssignments, LessonType } from "../types/content";

export function useLessonAssignment(idKursus: number, contentType: LessonType, contentId: number, assignmentBlocks: LessonAssignments) {
  const { addCompletedItem } = useKursusContext();
  const uploadedUrls = useRef(new WeakMap<File, string>());
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File | null>>({});

  // Assignment submission state
  const [isAssignmentSubmitted, setIsAssignmentSubmitted] = useState(false);
  const [assignmentSubmissionStatus, setAssignmentSubmissionStatus] = useState("");
  const [assignmentSubmittedAt, setAssignmentSubmittedAt] = useState("");
  const [assignmentSubmittedAnswers, setAssignmentSubmittedAnswers] = useState<SubmissionAnswer[]>([]);
  const [assignmentScore, setAssignmentScore] = useState<number>(0);
  const [assignmentLatestScore, setAssignmentLatestScore] = useState<number | undefined>(undefined);
  const [assignmentTotalPoints, setAssignmentTotalPoints] = useState<number | undefined>(undefined);
  const [isAssignmentSubmitting, setIsAssignmentSubmitting] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const applyAssignmentSubmission = useCallback((submissionData: MySubmissionResponse) => {
    setAssignmentSubmissionStatus(submissionData.status || "");
    setAssignmentSubmittedAt(submissionData.last_attempted_at || "");
    setAssignmentSubmittedAnswers(latestAttemptAnswers(submissionData));
    setAssignmentScore(submissionData.score ?? 0);
    setAssignmentLatestScore(latestAttemptScore(submissionData));
    setAssignmentTotalPoints(submissionData.total_points || undefined);
    setIsAssignmentSubmitted(true);
  }, []);

  const handleAssignmentSubmit = async () => {
    setIsAssignmentSubmitting(true);
    let response: SubmitAnswerResponse;
    try {
      const answers: { builder_field_id: number; value_text: string }[] = [];
      for (const block of assignmentBlocks) {
        if (block.is_locked) continue;
        const blockKey = String(block.id);
        if (block.type === "file") {
          const file = uploadedFiles[blockKey];
          if (file) {
            let url = uploadedUrls.current.get(file);
            if (!url) {
              url = (await uploadFile(file)).url;
              uploadedUrls.current.set(file, url);
            }
            answers.push({ builder_field_id: block.id, value_text: url });
          }
        }
        if (block.type === "longtext") {
          const textarea = document.querySelector<HTMLTextAreaElement>(`textarea[data-block-id="${block.id}"]`);
          if (textarea?.value) {
            answers.push({ builder_field_id: block.id, value_text: textarea.value });
          }
        }
      }
      const classroomIdCookie = Cookies.get("current_classroom_id");
      const classroomId = classroomIdCookie ? Number(classroomIdCookie) : undefined;
      response = await submitQuizAnswer(idKursus, contentType, contentId, answers, classroomId);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal mengirim jawaban. Silakan coba lagi."));
      setIsAssignmentSubmitting(false);
      return;
    }

    setIsAssignmentSubmitted(true);
    addCompletedItem(contentId, contentType === "sub-section" ? "sub_section" : "sub_sub_section");
    toast.success(getApiSuccessMessage(response, "Jawaban berhasil dikirim!"));

    try {
      applyAssignmentSubmission(await getQuizSubmission(idKursus, contentType, contentId));
    } catch {
      toast.warning("Jawaban terkirim, tapi status penilaian belum bisa dimuat. Muat ulang halaman.");
    } finally {
      setIsAssignmentSubmitting(false);
    }
  };

  const getAssignmentSubmittedAnswer = (blockId: number) =>
    assignmentSubmittedAnswers.find((a) => a.builder_field_id === blockId)?.value_text || "";

  const getAssignmentSubmittedScore = (blockId: number) => {
    const answer = assignmentSubmittedAnswers.find((a) => a.builder_field_id === blockId);
    return answer ? answer.score : "0";
  };

  const isAssignmentPendingGrading = assignmentSubmissionStatus === "PENDING_GRADING";

  return { applyAssignmentSubmission, uploadedFiles, setUploadedFiles, isAssignmentSubmitted, assignmentSubmittedAt, assignmentScore, assignmentLatestScore, assignmentTotalPoints, isAssignmentSubmitting, showSubmitModal, setShowSubmitModal, handleAssignmentSubmit, getAssignmentSubmittedAnswer, getAssignmentSubmittedScore, isAssignmentPendingGrading };
}
