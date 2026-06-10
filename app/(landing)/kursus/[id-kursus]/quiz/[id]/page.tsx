"use client";
import { useKursusContext } from "@/app/component/kursus/KursusContext";
import { getContentDetail, submitQuizAnswer, getQuizSubmission } from "@/app/api/kursus";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import StartAttemptScreen from "@/app/component/kursus/quiz/StartAttemptScreen";
import QuizForm from "@/app/component/kursus/quiz/QuizForm";
import QuizResult from "@/app/component/kursus/quiz/QuizResult";

export default function QuizPage() {
  const { courseId, sections, setCurrentArticle, addCompletedItem } = useKursusContext();
  const pathname = usePathname();
  const pathParts = pathname.split("/");
  const idKursus = Number(pathParts[2]);
  const quizId = Number(pathParts[4]);

  const [quizData, setQuizData] = useState<any>(null);

  // Quiz attempt state
  const [quizStatus, setQuizStatus] = useState<"loading" | "start" | "taking" | "submitted">("loading");
  const [quizTitle, setQuizTitle] = useState("");
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [submittedAnswers, setSubmittedAnswers] = useState<{ builder_field_id: number; value_text: string }[]>([]);
  const [submittedAt, setSubmittedAt] = useState("");
  const [quizScore, setQuizScore] = useState<string>("");
  const [quizTotalPoints, setQuizTotalPoints] = useState<number>(0);
  const [quizStatusApi, setQuizStatusApi] = useState<string>("");

  // Get user role from cookie (normalize assistant/lecture to asisten/dosen)
  let userRole = Cookies.get("user_role") || "unknown";
  if (userRole === "assistant") userRole = "asisten";
  if (userRole === "lecture") userRole = "dosen";
  const isStudent = userRole === "student";
  const isAdminOrAsisten = ["admin", "asisten", "dosen"].includes(userRole);

  useEffect(() => {
    const fetchQuizDetail = async () => {
      try {
        // Build navigation from sections
        const allItems: { id: number; name: string; type: string }[] = [];
        sections.forEach((section: any) => {
          // Section-level QUIZ or ASSIGNMENT (no sub_sections)
          const isSectionLevel = section.type?.toUpperCase() === "QUIZ" || section.type?.toUpperCase() === "ASSIGNMENT";
          if (isSectionLevel && (!section.sub_sections || section.sub_sections.length === 0)) {
            allItems.push({ id: section.id, name: section.name, type: section.type?.toUpperCase() || "QUIZ" });
          }
          (section.sub_sections || []).forEach((sub: any) => {
            allItems.push({ id: sub.id, name: sub.title, type: "SUB_SECTION" });
            (sub.sub_sub_sections || []).forEach((subSub: any) => {
              allItems.push({ id: subSub.id, name: subSub.title, type: "SUB_SUB_SECTION" });
            });
          });
        });

        const currentIndex = allItems.findIndex((a) => a.id === quizId);
        const prevItem = currentIndex > 0 ? allItems[currentIndex - 1] : null;
        const nextItem = currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

        const response = await getContentDetail(idKursus, "section", quizId);
        const data = response.data || response;
        setQuizData(data);
        setQuizTitle(data.title || "Quiz");
        setQuizQuestions(data.builder_fields || []);

        setCurrentArticle({
          id: data.id,
          title: data.title,
          type: "QUIZ",
          prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null,
          next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null
        });

        if (isStudent) {
          // Check if already submitted via my-submission endpoint
          try {
            const submissionRes = await getQuizSubmission(idKursus, "section", quizId);
            const submissionData = submissionRes.data || submissionRes;
            if (submissionData.submission_id) {
              // Already submitted
              setSubmittedAnswers(submissionData.answers || []);
              setSubmittedAt(submissionData.submitted_at || "");
              setQuizScore(submissionData.score || "0");
              setQuizTotalPoints(submissionData.total_points || 0);
              setQuizStatusApi(submissionData.status || "");
              setQuizStatus("submitted");
              return;
            }
          } catch {
            // Not submitted yet - show start attempt
            setQuizStatus("start");
            return;
          }
        } else {
          // Admin/Asisten/Dosen - show quiz directly (editable) with correct answers
          setQuizStatus("taking");
        }
      } catch (error) {
        console.error("Error fetching quiz:", error);
      }
    };
    fetchQuizDetail();
  }, [idKursus, quizId, isStudent, sections]);

  if (!quizData || quizStatus === "loading") {
    return (
      <div className="max-w-6xl mx-auto px-6 py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-neutral4 rounded w-1/4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-neutral4 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-6">
      {/* Render QUIZ - Role-based rendering */}
      {quizStatus === "start" && (
        <StartAttemptScreen
          quizTitle={quizTitle}
          questionCount={quizQuestions.length}
          quizQuestions={quizQuestions}
          onStart={() => setQuizStatus("taking")}
        />
      )}

      {quizStatus === "taking" && (
        <QuizForm
          questions={quizQuestions}
          isAdminOrAsisten={isAdminOrAsisten}
          quizTitle={quizTitle}
          onSubmit={async (answers) => {
            try {
              const response = await submitQuizAnswer(
                idKursus,
                "section",
                quizId,
                answers
              );
              const submissionData = response.data || response;
              const newAnswers = submissionData.answers || answers;
              const newScore = submissionData.score || "0";
              const newTotalPoints = submissionData.total_points || 0;
              const newSubmittedAt = submissionData.submitted_at || new Date().toISOString();

              // Re-fetch content detail to get updated is_correct values
              const detailResponse = await getContentDetail(idKursus, "section", quizId);
              const detailData = detailResponse?.builder_fields ? detailResponse : (detailResponse?.data || {});
              setQuizQuestions(detailData.builder_fields || []);

              // Update all state first
              setSubmittedAnswers(newAnswers);
              setSubmittedAt(newSubmittedAt);
              setQuizScore(newScore);
              setQuizTotalPoints(newTotalPoints);
              // Then switch status after state is ready
              setQuizStatus("submitted");
              // Update sidebar progress
              addCompletedItem(quizId);
            } catch (error) {
              console.error("Error submitting quiz:", error);
              alert("Gagal submitting quiz. Silakan coba lagi.");
            }
          }}
        />
      )}

      {quizStatus === "submitted" && (
        <QuizResult
          quizTitle={quizTitle}
          questions={quizQuestions}
          answers={submittedAnswers}
          submittedAt={submittedAt}
          score={quizScore}
          totalPoints={quizTotalPoints}
          status={quizStatusApi}
        />
      )}
    </div>
  );
}