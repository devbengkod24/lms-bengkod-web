"use client";
import { useKursusContext } from "@/app/component/kursus/KursusContext";
import { getContentDetail, submitQuizAnswer, getQuizSubmission } from "@/app/api/kursus";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useCallback, useRef } from "react";
import Cookies from "js-cookie";
import { isQuizPassed } from "@/app/lib/quiz";
import StartAttemptScreen from "@/app/component/kursus/quiz/StartAttemptScreen";
import QuizForm from "@/app/component/kursus/quiz/QuizForm";
import QuizResult from "@/app/component/kursus/quiz/QuizResult";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { useQuizLockTimer } from "@/app/lib/quiz/useQuizLockTimer";

export default function QuizPage() {
  const { courseId, sections, setCurrentArticle, addCompletedItem, isClassExpired } = useKursusContext();
  const pathname = usePathname();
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
  const [isResuming, setIsResuming] = useState(false);
  const [pendingAnswers, setPendingAnswers] = useState<{ builder_field_id: number; value_text: string }[]>([]);
  const [quizTitle, setQuizTitle] = useState("");
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [submittedAnswers, setSubmittedAnswers] = useState<{ builder_field_id: number; value_text: string }[]>([]);
  const [submittedAt, setSubmittedAt] = useState("");
  const [quizScore, setQuizScore] = useState<string>("");
  const [quizTotalPoints, setQuizTotalPoints] = useState<number>(0);
  const [quizStatusApi, setQuizStatusApi] = useState<string>("");
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);
  const [bestScore, setBestScore] = useState<number | undefined>(undefined);

  // Flag untuk mencegah auto-submit dipanggil lebih dari sekali
  const autoSubmitCalledRef = useRef(false);
  const latestAnswersRef = useRef<{ builder_field_id: number; value_text: string }[]>([]);

  const SESSION_KEY = `quiz_active_${idKursus}_${quizId}`;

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

  const handleAutoSubmit = useCallback(async () => {
    if (autoSubmitCalledRef.current) return;
    autoSubmitCalledRef.current = true;

    const answersToSubmit =
      latestAnswersRef.current.length > 0
        ? latestAnswersRef.current
        : pendingAnswers;
    const applySubmissionData = (submissionData: any) => {
      setSubmittedAnswers(submissionData.answers || answersToSubmit);
      setSubmittedAt(submissionData.last_attempted_at || "");
      setQuizScore(String(submissionData.score ?? "0"));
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
        addCompletedItem(quizId, "section");
        router.refresh();
      }
    };

    try {
      const classroomId = Number(Cookies.get("current_classroom_id") ?? 0);
      await submitQuizAnswer(idKursus, "section", quizId, answersToSubmit, classroomId);

      const submissionData = await getQuizSubmission(idKursus, "section", quizId);
      applySubmissionData(submissionData);
    } catch (error: any) {
      try {
        const submissionData = await getQuizSubmission(idKursus, "section", quizId);
        applySubmissionData(submissionData);
        toast.info("Waktu habis. Jawaban terakhir yang tersimpan otomatis telah dinilai.");
      } catch {
        autoSubmitCalledRef.current = false;
        toast.error(
          getApiErrorMessage(error, "Waktu habis dan jawaban gagal dikirim. Belum ada jawaban yang tersimpan otomatis — silakan mulai lagi."),
          { autoClose: false }
        );
      }
    }
  }, [pendingAnswers, idKursus, quizId, addCompletedItem, quizConfig.passingGrade, router, sections]);

  // ── useQuizLockTimer hook — hanya aktif untuk Final Quiz ──
  const lockTimer = useQuizLockTimer({
    courseId: idKursus,
    type: "section",
    itemId: quizId,
    onExpire: handleAutoSubmit,
  });

  useEffect(() => {
    if (lockTimer.status === "expired" && quizStatus === "taking") {
      handleAutoSubmit();
    }
  }, [lockTimer.status, quizStatus, handleAutoSubmit]);

  // ── Fetch quiz detail ──
  useEffect(() => {
    setCurrentArticle(null);
    const fetchQuizDetail = async () => {
      try {
        const allItems: { id: number; name: string; type: string; routeType: string }[] = [];
        const sortedSections = [...sections].sort((a: any, b: any) => a.sort_order - b.sort_order);
        sortedSections.forEach((section: any) => {
          const isSectionLevel = section.type?.toUpperCase() === "QUIZ" || section.type?.toUpperCase() === "ASSIGNMENT";
          if (isSectionLevel) {
            allItems.push({
              id: section.id,
              name: section.title || section.name,
              type: section.type?.toUpperCase() || "QUIZ",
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
          (a) => a.id === quizId && (a.routeType === "quiz" || a.type === "QUIZ")
        );

        if (currentIndex === -1) {
          if (allItems.length > 0) {
            const first = allItems[0];
            const routeType = first.type === "QUIZ" ? "quiz" : first.type === "ASSIGNMENT" ? "assignment" : first.type === "SUB_SUB_SECTION" ? "sub-sub-section" : "sub-section";
            router.replace(`/kursus/${idKursus}/${routeType}/${first.id}`);
            return;
          }
          setCurrentArticle(null);
          setQuizData(null);
          setQuizQuestions([]);
          setQuizStatus("loading");
          return;
        }

        const prevItem = currentIndex > 0 ? allItems[currentIndex - 1] : null;
        const nextItem = currentIndex >= 0 && currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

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
          urlType: "quiz",
          prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type, routeType: prevItem.routeType } : null,
          next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type, routeType: nextItem.routeType } : null,
        });

        if (isStudent) {
          // Cek sesi aktif DULU (sebelum submission check)
          // supaya tidak tampil result lama saat user balik ke halaman mid-quiz
          if (config.duration_minutes && sessionStorage.getItem(`quiz_active_${idKursus}_${quizId}`)) {
            // Tetap fetch submission untuk dapat attemptsLeft & bestScore
            try {
              const submissionData = await getQuizSubmission(idKursus, "section", quizId);
              setAttemptsLeft(submissionData.attempts_left ?? null);
              setBestScore(submissionData.best_score ?? undefined);
            } catch {
              // Belum ada submission sebelumnya, tidak apa-apa
            }
            setIsResuming(true);
            setQuizStatus("start");
            return;
          }

          try {
            const submissionData = await getQuizSubmission(idKursus, "section", quizId);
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
            // Belum ada submission — set status ke start untuk siswa
            setQuizStatus("start");
            return;
          }
        } else {
          // Admin/asisten/dosen langsung lihat quiz tanpa lock
          setQuizStatus("taking");
        }
      } catch (error) {
        
      }
    };
    fetchQuizDetail();
  }, [idKursus, quizId, isStudent, sections]);

  // ── Re-attempt ──
  const handleReAttempt = () => {
    autoSubmitCalledRef.current = false;
    latestAnswersRef.current = [];
    setIsResuming(false);
    sessionStorage.removeItem(SESSION_KEY);
    setQuizStatus("start");
    setPendingAnswers([]);
    setSubmittedAnswers([]);
    setSubmittedAt("");
    setQuizScore("");
    setQuizTotalPoints(0);
    setQuizStatusApi("");
  };

  if (!quizData || quizStatus === "loading") {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 md:p-8 flex-1 flex flex-col">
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

  // Sisa waktu untuk timer display
  const remainingSecs = lockTimer.remainingSeconds;
  const isTimedQuiz = !!quizConfig.durationMinutes;

  // Jawaban restore dari autosave sebelumnya (jika ada)
  const restoredInitialAnswers = lockTimer.restoredAnswers.map((a) => ({
    builder_field_id: a.field_id,
    value_text: a.value,
  }));

  if (quizQuestions.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 md:p-8 flex-1 flex flex-col">

        <div className="min-h-[200px] flex flex-col items-center justify-center text-center px-4">
          <svg className="w-12 h-12 text-neutral3 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" />
          </svg>
          <p className="text-sm font-medium text-neutral2">Materi belum tersedia</p>
          <p className="text-xs text-neutral3 mt-1">Konten untuk quiz ini belum ditambahkan.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* ── Start Screen (no outer box — the inner card is the only container) ── */}
      {quizStatus === "start" && (
        <>
          <StartAttemptScreen
            quizTitle={quizTitle}
            questionCount={quizQuestions.length}
            quizQuestions={quizQuestions}
            isResuming={isResuming}
            onStart={async () => {
              autoSubmitCalledRef.current = false;
              latestAnswersRef.current = [];
              setPendingAnswers([]);

              if (isTimedQuiz) {
                sessionStorage.setItem(SESSION_KEY, "1");
                const started = await lockTimer.start();
                if (started) {
                  setQuizStatus("taking");
                } else {
                  sessionStorage.removeItem(SESSION_KEY);
                }
              } else {
                // Quiz tanpa timer → langsung mulai, tidak perlu /start
                setQuizStatus("taking");
              }
            }}
            isUnlimitedAttempt={false}
            maxAttempts={quizConfig.maxAttempts}
            attemptsLeft={attemptsLeft}
            passingGrade={quizConfig.passingGrade}
            durationMinutes={quizConfig.durationMinutes}
            isClassExpired={isClassExpired}
          />

          {/* Error dari hook (409 conflict, dll) */}
          {lockTimer.status === "conflict" && lockTimer.error && (
            <div className="mx-auto w-[340px] mt-3 p-4 bg-orange-50 border border-orange-200 rounded-lg text-sm text-orange-700 text-center">
              {lockTimer.error}
            </div>
          )}
          {lockTimer.status === "error" && lockTimer.error && (
            <div className="mx-auto w-[340px] mt-3 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 text-center">
              {lockTimer.error}
            </div>
          )}
        </>
      )}

      {/* ── Taking Quiz ── */}
      {quizStatus === "taking" && (
        <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 md:p-8 flex-1 flex flex-col">
          {/* Timer display — hanya jika bertimer dan student */}
          {isTimedQuiz && remainingSecs !== null && !isAdminOrAsisten && (
            <div className="fixed top-20 right-20 z-50">
              <div className={`px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg ${remainingSecs < 60 ? "bg-red-100 text-red-700" : "bg-white border border-neutral4"}`}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span className={`font-mono font-medium ${remainingSecs < 60 ? "text-red-700" : "text-neutral1"}`}>
                  {formatTime(remainingSecs)}
                </span>
              </div>
            </div>
          )}

          <QuizForm
            questions={quizQuestions}
            isAdminOrAsisten={isAdminOrAsisten}
            quizTitle={quizTitle}
            onAnswersChange={(formatted) => {
              latestAnswersRef.current = formatted;
            }}
            // Restore jawaban dari autosave sebelumnya
            initialAnswers={restoredInitialAnswers.length > 0 ? restoredInitialAnswers : undefined}
            // Autosave props — hanya aktif jika bertimer & student
            isTimedQuiz={isTimedQuiz && !isAdminOrAsisten}
            courseId={isTimedQuiz ? idKursus : undefined}
            quizType={isTimedQuiz ? "section" : undefined}
            itemId={quizId}
            onSubmit={async (answers) => {
              setPendingAnswers(answers);
              try {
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
                sessionStorage.removeItem(SESSION_KEY);

                const sectionData = sections.find((s) => s.id === quizId);
                const fallbackPassingGrade =
                  sectionData?.passing_grade ?? sectionData?.configuration?.passing_grade ?? null;
                const effectivePassingGrade =
                  quizConfig.passingGrade ?? fallbackPassingGrade ?? null;
                const hasPassed =
                  detailData?.is_passed === true ||
                  isQuizPassed(submissionData, effectivePassingGrade);
                if (hasPassed) {
                  addCompletedItem(quizId, "section");
                  router.refresh();
                }
              } catch (error: any) {
                
                toast.error(getApiErrorMessage(error, "Gagal submitting quiz. Silakan coba lagi."));
              }
            }}
          />
        </div>
      )}

      {/* ── Result Screen ── */}
      {quizStatus === "submitted" && (
        <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 md:p-8 flex-1 flex flex-col">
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
        </div>
      )}
    </div>
  );
}