"use client";

import { requireCourseClassroom } from "@/app/lib/classroom";
import { useKursusContext } from "@/features/shared/kursus/KursusContext";
import { getContentDetail, submitQuizAnswer, getQuizSubmission, MySubmissionResponse, SubmissionAnswer, SubmitAnswerResponse } from "../services/assignment";
import { uploadFile } from "../services/assignment";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { latestAttemptAnswers, latestAttemptScore } from "@/app/lib/quiz";
import { courseNavigationItems } from "../../navigation/courseNavigationItems";

export function useSectionAssignment() {
  const { courseClassroom, sections, setCurrentArticle, isClassExpired, activeClassroomId, courseHref } = useKursusContext();
  const pathname = usePathname();
  const router = useRouter();
  const pathParts = pathname.split("/");
  const idKursus = Number(pathParts[2]);
  const assignmentId = Number(pathParts[4]);

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [empty, setEmpty] = useState(false);
  const [assignmentData, setAssignmentData] = useState<any>(null);
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File | null>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState<string>("");
  const [submittedAt, setSubmittedAt] = useState<string>("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedAnswers, setSubmittedAnswers] = useState<SubmissionAnswer[]>([]);
  const [score, setScore] = useState(0);
  const [latestScore, setLatestScore] = useState<number | undefined>(undefined);
  const [totalPoints, setTotalPoints] = useState<number | undefined>(undefined);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  // URL file yang sudah ter-upload, supaya kirim ulang setelah submit gagal tidak meng-upload file yang sama lagi
  const uploadedUrls = useRef(new WeakMap<File, string>());

  let userRole = Cookies.get("user_role") || "unknown";
  if (userRole === "assistant") userRole = "asisten";
  if (userRole === "lecture") userRole = "dosen";
  const isStudent = userRole === "student";

  const applySubmission = (submissionData: MySubmissionResponse) => {
    setSubmissionStatus(submissionData.status || "");
    setSubmittedAt(submissionData.last_attempted_at || "");
    setSubmittedAnswers(latestAttemptAnswers(submissionData));
    setScore(submissionData.score ?? 0);
    setLatestScore(latestAttemptScore(submissionData));
    setTotalPoints(submissionData.total_points || undefined);
    setIsSubmitted(true);
  };

  useEffect(() => {
    if (isStudent && !courseClassroom) return;
    let active = true;
    setCurrentArticle(null);
    setEmpty(false);
    const fetchAssignmentDetail = async () => {
      try {
        const allItems = courseNavigationItems(sections, false);

        // routeType saja: sub-section bertipe ASSIGNMENT bisa punya ID yang sama dengan section Final Assignment
        const currentIndex = allItems.findIndex((a) => a.id === assignmentId && a.routeType === "assignment");

        if (currentIndex === -1) {
          if (allItems.length > 0) {
            const first = allItems[0];
            router.replace(courseHref(`/kursus/${idKursus}/${first.routeType}/${first.id}`));
            return;
          }
          setCurrentArticle(null);
          setAssignmentData(null);
          setEmpty(true);
          return;
        }

        const prevItem = currentIndex > 0 ? allItems[currentIndex - 1] : null;
        const nextItem = currentIndex >= 0 && currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

        const response = await getContentDetail(idKursus, "section", assignmentId, courseClassroom?.id ?? undefined);
        if (!active) return;
        const data = response.data || response;
        setAssignmentData(data);
        setCurrentArticle({
          id: data.id,
          title: data.title,
          type: "ASSIGNMENT",
          urlType: "assignment",
          prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type, routeType: (prevItem as any).routeType } : null,
          next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type, routeType: (nextItem as any).routeType } : null,
        });

        if (isStudent) {
          try {
            const submissionData = await getQuizSubmission(idKursus, "section", assignmentId, courseClassroom?.id ?? null);
            if (active && submissionData.submission_id) applySubmission(submissionData);
          } catch (error) {
            if ((error as { status?: number })?.status !== 404) throw error;
          }
        }
      } catch (error) {
        if (active) setLoadError(getApiErrorMessage(error, "Periksa koneksi lalu coba lagi."));
      }
    };
    void fetchAssignmentDetail();
    return () => { active = false; };
  }, [courseClassroom, idKursus, assignmentId, sections, reloadKey, isStudent, router, courseHref, setCurrentArticle]);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    let response: SubmitAnswerResponse;
    try {
      const classroomId = requireCourseClassroom(activeClassroomId);
      const answers: { builder_field_id: number; value_text: string }[] = [];

      if (assignmentData?.builder_fields) {
        for (const block of assignmentData.builder_fields) {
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
            const textarea = document.querySelector<HTMLTextAreaElement>(
              `textarea[data-block-id="${block.id}"]`
            );
            if (textarea?.value) {
              answers.push({ builder_field_id: block.id, value_text: textarea.value });
            }
          }
        }
      }

      response = await submitQuizAnswer(idKursus, "section", assignmentId, answers, classroomId);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal mengirim jawaban. Silakan coba lagi."));
      setIsSubmitting(false);
      return;
    }

    setIsSubmitted(true);
    toast.success(getApiSuccessMessage(response, "Jawaban berhasil dikirim!"));

    try {
      // Re-fetch my-submission untuk data lengkap
      applySubmission(await getQuizSubmission(idKursus, "section", assignmentId, activeClassroomId));
    } catch {
      toast.warning("Jawaban terkirim, tapi status penilaian belum bisa dimuat. Muat ulang halaman.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return { empty, assignmentId, assignmentData, isStudent, isClassExpired, isSubmitted, submittedAt, submissionStatus, submittedAnswers, score, latestScore, totalPoints, uploadedFiles, setUploadedFiles, isSubmitting, showSubmitModal, setShowSubmitModal, handleSubmit, loadError, setLoadError, setReloadKey };
}
