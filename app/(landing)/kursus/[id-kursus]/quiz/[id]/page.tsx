"use client";
import { useKursusContext } from "@/app/component/kursus/KursusContext";
import { getContentDetail, submitQuizAnswer, getQuizSubmission } from "@/app/api/kursus";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import Cookies from "js-cookie";
import { isQuizPassed } from "@/app/lib/quiz";
import StartAttemptScreen from "@/app/component/kursus/quiz/StartAttemptScreen";
import QuizForm from "@/app/component/kursus/quiz/QuizForm";
import QuizResult from "@/app/component/kursus/quiz/QuizResult";

export default function QuizPage() {
  const { courseId, sections, setCurrentArticle, addCompletedItem, isClassExpired } = useKursusContext();  const pathname = usePathname();
  const router = useRouter();
  const pathParts = pathname.split("/");
  const idKursus = Number(pathParts[2]);
  const quizId = Number(pathParts[4]);

  const [quizData, setQuizData] = useState<any>(null);
  const [quizConfig, setQuizConfig] = useState<{
    maxAttempts: number | null;
    durationMinutes: number | null;
    passingGrade: number | null;
  }>({ maxAttempts: null, durationMinutes: null, passingGrade: null });

  const [quizStatus, setQuizStatus] = useState<"loading" | "start" | "taking" | "submitted">("loading");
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

  let userRole = Cookies.get("user_role") || "unknown";
  if (userRole === "assistant") userRole = "asisten";
  if (userRole === "lecture") userRole = "dosen";
  const isStudent = userRole === "student";
  const isAdminOrAsisten = ["admin", "asisten", "dosen"].includes(userRole);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // [FIX 4] handleAutoSubmit: re-fetch my-submission setelah submit
  const handleAutoSubmit = useCallback(async () => {
    if (pendingAnswers.length === 0) {
      setQuizStatus("submitted");
      return;
    }
    try {
      const classroomId = Number(Cookies.get("current_classroom_id") ?? 0);
      await submitQuizAnswer(idKursus, "section", quizId, pendingAnswers, classroomId);

      // Re-fetch my-submission untuk data lengkap
      const submissionData = await getQuizSubmission(idKursus, "section", quizId);
      setSubmittedAnswers(submissionData.answers || pendingAnswers);
      setSubmittedAt(submissionData.last_attempted_at || "");
      setQuizScore(String(submissionData.score || "0"));
      setQuizTotalPoints(submissionData.total_points || 0);
      setQuizStatusApi(submissionData.status || "");
      setAttemptsLeft(submissionData.attempts_left ?? null);
      setBestScore(submissionData.best_score ?? undefined);
      setQuizStatus("submitted");
      const sectionData = sections.find((s) => s.id === quizId);
      const fallbackPassingGrade =
        sectionData?.passing_grade ?? sectionData?.configuration?.passing_grade ?? null;
      const effectivePassingGrade =
        quizConfig.passingGrade ?? fallbackPassingGrade ?? null;
      if (isQuizPassed(submissionData, effectivePassingGrade)) {
        addCompletedItem(quizId);
        router.refresh();
      }
    } catch (error) {
      console.error("Error auto-submitting quiz:", error);
      setQuizStatus("submitted");
      sessionStorage.removeItem(`quiz_timer_${quizId}`);
    }
  }, [pendingAnswers, idKursus, quizId, addCompletedItem, quizConfig.passingGrade, router, sections]);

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

  useEffect(() => {
    if (timeLeft === 0 && quizStatus === "taking" && !isAdminOrAsisten) {
      handleAutoSubmit();
    }
  }, [timeLeft, quizStatus, isAdminOrAsisten, handleAutoSubmit]);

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
        // [FIX 1] Build navigation: sort by sort_order, section-level quiz pakai return
        const allItems: { id: number; name: string; type: string }[] = [];
        const sortedSections = [...sections].sort((a: any, b: any) => a.sort_order - b.sort_order);
        sortedSections.forEach((section: any) => {
          const isSectionLevel = section.type?.toUpperCase() === "QUIZ" || section.type?.toUpperCase() === "ASSIGNMENT";
          if (isSectionLevel) {
            allItems.push({ id: section.id, name: section.title || section.name, type: section.type?.toUpperCase() || "QUIZ" });
            return;
          }
          const sortedSubs = [...(section.sub_sections || [])].sort((a: any, b: any) => a.sort_order - b.sort_order);
          sortedSubs.forEach((sub: any) => {
            allItems.push({ id: sub.id, name: sub.title, type: "SUB_SECTION" });
            const sortedSubSubs = [...(sub.sub_sub_sections || [])].sort((a: any, b: any) => a.sort_order - b.sort_order);
            sortedSubSubs.forEach((subSub: any) => {
              allItems.push({ id: subSub.id, name: subSub.title, type: "SUB_SUB_SECTION" });
            });
          });
        });

        // [FIX 1] findIndex match id + type sekaligus untuk hindari duplicate id
        const currentIndex = allItems.findIndex(
          (a) => a.id === quizId && a.type === "QUIZ"
        );
        const prevItem = currentIndex > 0 ? allItems[currentIndex - 1] : null;
        const nextItem = currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

        const response = await getContentDetail(idKursus, "section", quizId);
        const data = response.data || response;
        const config = data.configuration || {};
        setQuizData(data);
        setQuizTitle(data.title || "Quiz");
        setQuizQuestions(data.builder_fields || []);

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
          next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null,
        });

        if (isStudent) {
          try {
            const submissionData = await getQuizSubmission(idKursus, "section", quizId);

            // [FIX 3] Hanya handle format baru (submission_id langsung), tidak ada submissions[]
            if (submissionData.submission_id) {
              setSubmittedAnswers(submissionData.answers || []);
              // [FIX 2] Fix typo submissikonData → submissionData
              setSubmittedAt(submissionData.last_attempted_at || "");
              setQuizScore(String(submissionData.score || "0"));
              setQuizTotalPoints(submissionData.total_points || 0);
              setQuizStatusApi(submissionData.status || "");
              setAttemptsLeft(submissionData.attempts_left ?? null);
              setBestScore(submissionData.best_score ?? undefined);
              setQuizStatus("submitted");
              return;
            }
          } catch {
            // Belum ada submission — cek timer
            const storageKey = `quiz_timer_${quizId}`;
            const stored = sessionStorage.getItem(storageKey);
            if (stored) {
              try {
                const { startTime } = JSON.parse(stored);
                const duration = (config.duration_minutes || 0) * 60;
                const elapsed = Math.floor((Date.now() - startTime) / 1000);
                const remaining = duration - elapsed;
                if (remaining > 0) {
                  setTimeLeft(remaining);
                  setQuizStartTimestamp(startTime);
                  setQuizStatus("taking");
                  return;
                }
              } catch {
                sessionStorage.removeItem(storageKey);
              }
            }
            setQuizStatus("start");
            return;
          }
        } else {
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
          isClassExpired={isClassExpired}
        />
      )}

      {quizStatus === "taking" && (
        <>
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
                // [FIX 4] Submit lalu re-fetch my-submission untuk data lengkap
                const classroomId = Number(Cookies.get("current_classroom_id") ?? 0);
                    await submitQuizAnswer(idKursus, "section", quizId, answers, classroomId);

                // Re-fetch content detail untuk is_correct values
                const detailResponse = await getContentDetail(idKursus, "section", quizId);
                const detailData = detailResponse?.builder_fields ? detailResponse : (detailResponse?.data || {});
                setQuizQuestions(detailData.builder_fields || []);

                // Re-fetch my-submission untuk score & answers lengkap
                const submissionData = await getQuizSubmission(idKursus, "section", quizId);
                setSubmittedAnswers(submissionData.answers || answers);
                setSubmittedAt(submissionData.last_attempted_at || "");
                setQuizScore(String(submissionData.score || "0"));
                setQuizTotalPoints(submissionData.total_points || 0);
                setQuizStatusApi(submissionData.status || "");
                setAttemptsLeft(submissionData.attempts_left ?? null);
                setBestScore(submissionData.best_score ?? undefined);
                setQuizStatus("submitted");
                sessionStorage.removeItem(`quiz_timer_${quizId}`);
                const sectionData = sections.find((s) => s.id === quizId);
                const fallbackPassingGrade =
                  sectionData?.passing_grade ?? sectionData?.configuration?.passing_grade ?? null;
                const effectivePassingGrade =
                  quizConfig.passingGrade ?? fallbackPassingGrade ?? null;
                const hasPassed =
                  detailData?.is_passed === true ||
                  isQuizPassed(submissionData, effectivePassingGrade);
                if (hasPassed) {
                  addCompletedItem(quizId);
                  router.refresh();
                }
              } catch (error: any) {
                console.error("Error submitting quiz:", error);
                let errorMessage = error.message || "Gagal submitting quiz. Silakan coba lagi.";
                const errorData = error.data?.error || error.error;
                if (errorData && typeof errorData === "object") {
                  const messages = Object.values(errorData).flat();
                  if (messages.length > 0) {
                    errorMessage = messages.filter(Boolean).join("\n");
                  }
                } else if (error.data?.message) {
                  errorMessage = error.data.message;
                }
                alert(errorMessage);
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
          isClassExpired={isClassExpired}
        />
      )}
    </div>
  );
}