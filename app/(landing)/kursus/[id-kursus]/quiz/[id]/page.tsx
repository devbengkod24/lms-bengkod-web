"use client";
import { useKursusContext } from "@/app/component/kursus/KursusContext";
import { getContentDetail, submitQuizAnswer, getQuizSubmission } from "@/app/api/kursus";
import { usePathname } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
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
  const [quizConfig, setQuizConfig] = useState<{
    maxAttempts: number | null;
    durationMinutes: number | null;
    passingGrade: number | null;
  }>({ maxAttempts: null, durationMinutes: null, passingGrade: null });

  // Quiz attempt state
  const [quizStatus, setQuizStatus] = useState<"loading" | "start" | "taking" | "submitted">("loading");

  // Timer state for section-level quiz
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [pendingAnswers, setPendingAnswers] = useState<{ builder_field_id: number; value_text: string }[]>([]);
  const [quizStartTimestamp, setQuizStartTimestamp] = useState<number | null>(null);
  const [quizTitle, setQuizTitle] = useState("");
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [submittedAnswers, setSubmittedAnswers] = useState<{ builder_field_id: number; value_text: string }[]>([]);
  const [submittedAt, setSubmittedAt] = useState("");
  const [quizScore, setQuizScore] = useState<string>("");
  const [quizTotalPoints, setQuizTotalPoints] = useState<number>(0);
  const [quizStatusApi, setQuizStatusApi] = useState<string>("");
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);
  const [bestScore, setBestScore] = useState<number | undefined>(undefined);

  // Re-attempt handler - reset quiz state and go back to start
  const handleReAttempt = () => {
    setQuizStatus("start");
    setPendingAnswers([]);
    setSubmittedAnswers([]);
    setSubmittedAt("");
    setQuizScore("");
    setQuizTotalPoints(0);
    setQuizStatusApi("");
    setTimeLeft(null);
    setQuizStartTimestamp(null);
    sessionStorage.removeItem(`quiz_timer_${quizId}`);
  };

  // Get user role from cookie (normalize assistant/lecture to asisten/dosen)
  let userRole = Cookies.get("user_role") || "unknown";
  if (userRole === "assistant") userRole = "asisten";
  if (userRole === "lecture") userRole = "dosen";
  const isStudent = userRole === "student";
  const isAdminOrAsisten = ["admin", "asisten", "dosen"].includes(userRole);

  // Format time helper
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Auto-submit handler when time runs out
  const handleAutoSubmit = useCallback(async () => {
    if (pendingAnswers.length === 0) {
      setQuizStatus("submitted");
      return;
    }
    try {
      const response = await submitQuizAnswer(idKursus, "section", quizId, pendingAnswers);
      const submissionData = response.data || response;
      setSubmittedAnswers(submissionData.answers || pendingAnswers);
      setSubmittedAt(submissionData.last_attempted_at || submissionData.submitted_at || new Date().toISOString());
      setQuizScore(submissionData.score || "0");
      setQuizTotalPoints(submissionData.total_points || 0);
      setQuizStatusApi(submissionData.status || "");
      setAttemptsLeft(submissionData.attempts_left ?? null);
      setBestScore(submissionData.best_score ?? undefined);
      setQuizStatus("submitted");
      addCompletedItem(quizId);
    } catch (error) {
      console.error("Error auto-submitting quiz:", error);
      setQuizStatus("submitted");
      sessionStorage.removeItem(`quiz_timer_${quizId}`);
    }
  }, [pendingAnswers, idKursus, quizId, addCompletedItem]);

  // Timer effect
  useEffect(() => {
    if (quizStatus !== "taking" || !quizConfig.durationMinutes || isAdminOrAsisten) return;
    if (timeLeft === null) return;
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quizStatus, quizConfig.durationMinutes, isAdminOrAsisten, timeLeft]);

  // Auto-submit when time runs out
  useEffect(() => {
    if (timeLeft === 0 && quizStatus === "taking" && !isAdminOrAsisten) {
      handleAutoSubmit();
    }
  }, [timeLeft, quizStatus, isAdminOrAsisten, handleAutoSubmit]);

  // Save timer to sessionStorage periodically (only startTime, duration from quizConfig)
  useEffect(() => {
    if (quizStatus !== "taking" || !quizStartTimestamp || isAdminOrAsisten) return;

    const storageKey = `quiz_timer_${quizId}`;
    sessionStorage.setItem(storageKey, JSON.stringify({ startTime: quizStartTimestamp }));

    const interval = setInterval(() => {
      sessionStorage.setItem(storageKey, JSON.stringify({ startTime: quizStartTimestamp }));
    }, 5000);

    return () => clearInterval(interval);
  }, [quizStatus, quizStartTimestamp, isAdminOrAsisten, quizId]);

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
        const config = data.configuration || {};
        setQuizData(data);
        setQuizTitle(data.title || "Quiz");
        setQuizQuestions(data.builder_fields || []);

        // Store quiz config for StartAttemptScreen
        setQuizConfig({
          maxAttempts: config.max_attempts ?? null,
          durationMinutes: config.duration_minutes ?? null,
          passingGrade: config.passing_grade ?? null,
        });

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

            // Handle new format: { submissions: [...] }
            if (submissionData.submissions && submissionData.submissions.length > 0) {
              const latestSub = submissionData.submissions[0]; // First is latest
              setSubmittedAnswers(latestSub.answers || []);
              setSubmittedAt(latestSub.submitted_at || latestSub.last_attempted_at || "");
              setQuizScore(String(latestSub.total_score || "0"));
              setQuizTotalPoints(latestSub.total_points || 0);
              setQuizStatusApi(latestSub.status || "");
              // Calculate attempts left from submission count
              const submissionCount = submissionData.submissions.length;
              const maxAttempts = quizConfig.maxAttempts;
              setAttemptsLeft(maxAttempts !== null && maxAttempts !== undefined ? Math.max(0, maxAttempts - submissionCount) : null);
              setBestScore(submissionData.best_score ?? latestSub.total_score);
              setQuizStatus("submitted");
              return;
            }

            // Handle old format: { submission_id: number, ... }
            if (submissionData.submission_id) {
              // Already submitted
              setSubmittedAnswers(submissionData.answers || []);
              setSubmittedAt(submissionData.last_attempted_at || submissionData.submitted_at || "");
              setQuizScore(submissionData.score || "0");
              setQuizTotalPoints(submissionData.total_points || 0);
              setQuizStatusApi(submissionData.status || "");
              setAttemptsLeft(submissionData.attempts_left ?? null);
              setBestScore(submissionData.best_score ?? undefined);
              setQuizStatus("submitted");
              return;
            }
          } catch {
              // Check if there's an active timer in sessionStorage
              const storageKey = `quiz_timer_${quizId}`;
              const stored = sessionStorage.getItem(storageKey);
              if (stored) {
                try {
                  const { startTime } = JSON.parse(stored);
                  const duration = (config.duration_minutes || 0) * 60;
                  const elapsed = Math.floor((Date.now() - startTime) / 1000);
                  const remaining = duration - elapsed;
                  if (remaining > 0) {
                    // Timer still active, restore it
                    setTimeLeft(remaining);
                    setQuizStartTimestamp(startTime);
                    setQuizStatus("taking");
                    return;
                  }
                } catch {
                  sessionStorage.removeItem(storageKey);
                }
              }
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
          onStart={() => {
            const startTime = Date.now();
            const duration = (quizConfig.durationMinutes || 0) * 60;
            sessionStorage.setItem(`quiz_timer_${quizId}`, JSON.stringify({ startTime, duration }));
            setQuizStartTimestamp(startTime);
            setTimeLeft(duration);
            setPendingAnswers([]);
            setQuizStatus("taking");
          }}
          isUnlimitedAttempt={false}
          maxAttempts={quizConfig.maxAttempts}
          attemptsLeft={attemptsLeft}
          passingGrade={quizConfig.passingGrade}
          durationMinutes={quizConfig.durationMinutes}
        />
      )}

      {quizStatus === "taking" && (
        <>
          {/* Floating Timer Display - stays visible on scroll */}
          {timeLeft !== null && !isAdminOrAsisten && (
            <div className="fixed top-20 right-20 z-50">
              <div className={`px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg ${timeLeft < 60 ? "bg-red-100 text-red-700" : "bg-white border border-neutral4"}`}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span className={`font-mono font-medium ${timeLeft < 60 ? "text-red-700" : "text-neutral1"}`}>
                  {formatTime(timeLeft)}
                </span>
              </div>
            </div>
          )}

          <QuizForm
            questions={quizQuestions}
            isAdminOrAsisten={isAdminOrAsisten}
            quizTitle={quizTitle}
            onSubmit={async (answers) => {
              setPendingAnswers(answers);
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
              const newSubmittedAt = submissionData.last_attempted_at || submissionData.submitted_at || new Date().toISOString();

              // Re-fetch content detail to get updated is_correct values
              const detailResponse = await getContentDetail(idKursus, "section", quizId);
              const detailData = detailResponse?.builder_fields ? detailResponse : (detailResponse?.data || {});
              setQuizQuestions(detailData.builder_fields || []);

              // Update all state first
              setSubmittedAnswers(newAnswers);
              setSubmittedAt(newSubmittedAt);
              setQuizScore(newScore);
              setQuizTotalPoints(newTotalPoints);
              setQuizStatusApi(submissionData.status || "");
              setAttemptsLeft(submissionData.attempts_left ?? null);
              setBestScore(submissionData.best_score ?? undefined);
              // Then switch status after state is ready
              setQuizStatus("submitted");
              // Clear timer from sessionStorage
              sessionStorage.removeItem(`quiz_timer_${quizId}`);
              // Update sidebar progress
              addCompletedItem(quizId);
            } catch (error) {
              console.error("Error submitting quiz:", error);
              alert("Gagal submitting quiz. Silakan coba lagi.");
            }
          }}
        />
        </>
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
          attemptsLeft={attemptsLeft}
          bestScore={bestScore}
          onReAttempt={handleReAttempt}
        />
      )}
    </div>
  );
}