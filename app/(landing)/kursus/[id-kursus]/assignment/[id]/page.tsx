"use client";
import { useKursusContext } from "@/features/shared/kursus/KursusContext";
import { getContentDetail, submitQuizAnswer, getQuizSubmission, MySubmissionResponse, SubmissionAnswer, SubmitAnswerResponse } from "@/app/api/kursus";
import { uploadFile } from "@/app/api/request";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Cookies from "js-cookie";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import AssignmentView from "@/features/shared/kursus/assignment/AssignmentView";
import { latestAttemptAnswers, latestAttemptScore } from "@/app/lib/quiz";
import ContentLoadError from "@/features/shared/kursus/ContentLoadError";

export default function AssignmentPage() {
  const { courseId, sections, setCurrentArticle, isClassExpired } = useKursusContext();
  const pathname = usePathname();
  const router = useRouter();
  const pathParts = pathname.split("/");
  const idKursus = Number(pathParts[2]);
  const assignmentId = Number(pathParts[4]);

  const [showSubmitModal, setShowSubmitModal] = useState(false);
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
    setCurrentArticle(null);
    const fetchAssignmentDetail = async () => {
      try {
        const allItems: { id: number; name: string; type: string; routeType: string }[] = [];
        const sortedSections = [...sections].sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
        sortedSections.forEach((section: any) => {
          const isSectionLevel = section.type?.toUpperCase() === "QUIZ" || section.type?.toUpperCase() === "ASSIGNMENT";
          if (isSectionLevel) {
            allItems.push({
              id: section.id,
              name: section.title || section.name,
              type: section.type?.toUpperCase() || "ASSIGNMENT",
              routeType: section.type?.toUpperCase() === "QUIZ" ? "quiz" : "assignment",
            });
            return;
          }
          const sortedSubs = [...(section.sub_sections || [])].sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
          sortedSubs.forEach((sub: any) => {
            allItems.push({
              id: sub.id,
              name: sub.title,
              type: sub.type?.toUpperCase() || "SUB_SECTION",
              routeType: "sub-section",
            });
            const sortedSubSubs = [...(sub.sub_sub_sections || [])].sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
            sortedSubSubs.forEach((subSub: any) => {
              allItems.push({
                id: subSub.id,
                name: subSub.title,
                type: subSub.type?.toUpperCase() || "SUB_SUB_SECTION",
                routeType: "sub-sub-section",
              });
            });
          });
        });

        // routeType saja: sub-section bertipe ASSIGNMENT bisa punya ID yang sama dengan section Final Assignment
        const currentIndex = allItems.findIndex((a) => a.id === assignmentId && a.routeType === "assignment");

        if (currentIndex === -1) {
          if (allItems.length > 0) {
            const first = allItems[0];
            const routeType = first.type === "QUIZ" ? "quiz" : first.type === "ASSIGNMENT" ? "assignment" : first.type === "SUB_SUB_SECTION" ? "sub-sub-section" : "sub-section";
            router.replace(`/kursus/${idKursus}/${routeType}/${first.id}`);
            return;
          }
          setCurrentArticle(null);
          setAssignmentData(null);
          return;
        }

        const prevItem = currentIndex > 0 ? allItems[currentIndex - 1] : null;
        const nextItem = currentIndex >= 0 && currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

        const response = await getContentDetail(idKursus, "section", assignmentId);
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
            const submissionData = await getQuizSubmission(idKursus, "section", assignmentId);
            if (submissionData.submission_id) applySubmission(submissionData);
          } catch {
            // Belum ada submission
          }
        }
      } catch (error) {
        setLoadError(getApiErrorMessage(error, "Periksa koneksi lalu coba lagi."));
      }
    };
    fetchAssignmentDetail();
  }, [idKursus, assignmentId, sections, reloadKey]);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    let response: SubmitAnswerResponse;
    try {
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

      const classroomId = Number(Cookies.get("current_classroom_id") ?? 0);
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
      applySubmission(await getQuizSubmission(idKursus, "section", assignmentId));
    } catch {
      toast.warning("Jawaban terkirim, tapi status penilaian belum bisa dimuat. Muat ulang halaman.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadError) {
    return (
      <ContentLoadError
        message={loadError}
        onRetry={() => {
          setLoadError("");
          setReloadKey((k) => k + 1);
        }}
      />
    );
  }

  if (!assignmentData) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-neutral4 rounded w-1/4"></div>
          <div className="h-32 bg-neutral4 rounded"></div>
        </div>
      </div>
    );
  }

  const isPendingGrading = submissionStatus === "PENDING_GRADING";
  const getSubmittedAnswer = (blockId: number) =>
    submittedAnswers.find((a) => a.builder_field_id === blockId)?.value_text || "";
  const getSubmittedScore = (blockId: number) => {
    const answer = submittedAnswers.find((a) => a.builder_field_id === blockId);
    return answer ? answer.score : "0";
  };

  return (
    <div className="w-full">
      <AssignmentView
        title={assignmentData.title}
        blocks={assignmentData.builder_fields || []}
        isStudent={isStudent}
        isSubmitted={isSubmitted}
        submittedAt={submittedAt}
        isPendingGrading={isPendingGrading}
        score={score}
        latestScore={latestScore}
        totalPoints={totalPoints}
        getSubmittedAnswer={getSubmittedAnswer}
        getSubmittedScore={getSubmittedScore}
        uploadedFiles={uploadedFiles}
        setUploadedFiles={setUploadedFiles}
        isSubmitting={isSubmitting}
        showSubmitModal={showSubmitModal}
        setShowSubmitModal={setShowSubmitModal}
        onConfirmSubmit={handleSubmit}
        contentId={assignmentId}
        isClassExpired={isClassExpired}
      />
      <ToastContainer />
    </div>
  );
}