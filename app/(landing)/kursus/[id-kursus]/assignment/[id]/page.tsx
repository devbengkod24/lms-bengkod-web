"use client";
import { useKursusContext } from "@/app/component/kursus/KursusContext";
import { getContentDetail, submitQuizAnswer, getQuizSubmission } from "@/app/api/kursus";
import { uploadFile } from "@/app/api/request";
import { serializeFileAnswer } from "@/app/lib/formatFile";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import AssignmentView from "@/app/component/kursus/assignment/AssignmentView";

export default function AssignmentPage() {
  const { courseId, sections, setCurrentArticle } = useKursusContext();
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
  const [submittedAnswers, setSubmittedAnswers] = useState<{ builder_field_id: number; value_text: string; score?: string | number | null; is_best?: boolean }[]>([]);
  const [bestScore, setBestScore] = useState<number>(0);

  let userRole = Cookies.get("user_role") || "unknown";
  if (userRole === "assistant") userRole = "asisten";
  if (userRole === "lecture") userRole = "dosen";
  const isStudent = userRole === "student";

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

        const currentIndex = allItems.findIndex(
          (a) => a.id === assignmentId && (a.routeType === "assignment" || a.type === "ASSIGNMENT")
        );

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
            if (submissionData.submission_id) {
              setSubmissionStatus(submissionData.status || "");
              setSubmittedAt(submissionData.last_attempted_at || "");
              setSubmittedAnswers(submissionData.answers || []);
              setBestScore(Number(submissionData.best_score ?? submissionData.score ?? 0));
              setIsSubmitted(true);
            }
          } catch {
            // Belum ada submission
          }
        }
      } catch (error) {
        
      }
    };
    fetchAssignmentDetail();
  }, [idKursus, assignmentId, sections]);

  // FE-4: Cegah tutup browser saat sedang submit
  useEffect(() => {
    if (!isSubmitting) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isSubmitting]);

  const handleSubmit = async () => {
    // FE-3: Cek deadline sebelum mulai upload/submit
    if (assignmentData?.end_time && new Date(assignmentData.end_time).getTime() < Date.now()) {
      toast.error("Batas waktu pengumpulan tugas telah berakhir.", { autoClose: false });
      return;
    }
    const missing = (assignmentData?.builder_fields || []).filter((b: any) => {
      if (b.is_locked) return false;
      if (b.type === "file" || b.type === "file_upload") {
        return !uploadedFiles[String(b.id)];
      }
      if (b.type === "longtext") {
        const textarea = document.querySelector<HTMLTextAreaElement>(
          `textarea[data-block-id="${b.id}"]`
        );
        return !textarea?.value.trim();
      }
      return false;
    });
    if (missing.length > 0) {
      toast.error("Lengkapi semua soal upload/essay sebelum mengumpulkan.", { autoClose: false });
      return;
    }
    setIsSubmitting(true);
    try {
      const answers: { builder_field_id: number; value_text: string }[] = [];

      if (assignmentData?.builder_fields) {
        for (const block of assignmentData.builder_fields) {
          if (block.is_locked) continue;
          const blockKey = String(block.id);

          if (block.type === "file" || block.type === "file_upload") {
            const file = uploadedFiles[blockKey];
            if (file) {
              const uploadData = await uploadFile(file);
              const originalName = file.name || uploadData.file_name || "File jawaban";
              const answerValue = serializeFileAnswer(uploadData.url, originalName);
              answers.push({ builder_field_id: block.id, value_text: answerValue });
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
      const response = await submitQuizAnswer(idKursus, "section", assignmentId, answers, classroomId);

      // FE-3: Status "Terkumpul" hanya dari response BE
      const submissionData = await getQuizSubmission(idKursus, "section", assignmentId);
      setSubmissionStatus(submissionData.status || "");
      setSubmittedAt(submissionData.last_attempted_at || "");
      setSubmittedAnswers(submissionData.answers || []);
      setBestScore(Number(submissionData.best_score ?? submissionData.score ?? 0));
      setIsSubmitted(true);
      toast.success(getApiSuccessMessage(response, "Jawaban berhasil dikirim!"));
    } catch (error: any) {
      // FE-3: Error permanen — tidak hilang sendiri
      toast.error(getApiErrorMessage(error, "Gagal mengirim jawaban. Silakan coba lagi."), { autoClose: false });
    } finally {
      setIsSubmitting(false);
    }
  };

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
  const bestAnswers = submittedAnswers.filter((a) => a.is_best !== false);
  const getSubmittedAnswer = (blockId: number) =>
    bestAnswers.find((a) => a.builder_field_id === blockId)?.value_text || "";
  const getSubmittedScore = (blockId: number) =>
    bestAnswers.find((a) => a.builder_field_id === blockId)?.score ?? null;
  const totalScore = bestScore;

  return (
    <div className="w-full">
      <AssignmentView
        title={assignmentData.title}
        blocks={assignmentData.builder_fields || []}
        isStudent={isStudent}
        isSubmitted={isSubmitted}
        submittedAt={submittedAt}
        isPendingGrading={isPendingGrading}
        score={totalScore}
        totalPoints={100}
        getSubmittedAnswer={getSubmittedAnswer}
        getSubmittedScore={getSubmittedScore}
        uploadedFiles={uploadedFiles}
        setUploadedFiles={setUploadedFiles}
        isSubmitting={isSubmitting}
        showSubmitModal={showSubmitModal}
        setShowSubmitModal={setShowSubmitModal}
        onConfirmSubmit={handleSubmit}
        contentId={assignmentId}
      />
      <ToastContainer />
    </div>
  );
}