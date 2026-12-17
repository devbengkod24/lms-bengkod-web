"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { contentLoadError } from "@/app/lib/quiz";
import { useKursusContext } from "@/features/shared/kursus/KursusContext";
import { courseNavigationItems } from "../../navigation/courseNavigationItems";
import { getContentDetail, getQuizSubmission, type MySubmissionResponse } from "../services/courseQuiz";
import type { QuizConfig, QuizQuestions, QuizStatus } from "../types/quiz";

interface QuizLoaderOptions {
  idKursus: number;
  quizId: number;
  isStudent: boolean;
  reloadKey: number;
  applySubmission: (submission: MySubmissionResponse) => void;
  setQuizData: (value: boolean) => void;
  setQuizTitle: (value: string) => void;
  setQuizQuestions: (value: QuizQuestions) => void;
  setQuizConfig: (value: QuizConfig) => void;
  setQuizStatus: (value: QuizStatus) => void;
  setAttemptsLeft: (value: number | null) => void;
  setBestScore: (value: number | undefined) => void;
  setIsResuming: (value: boolean) => void;
  setLoadError: (value: ReturnType<typeof contentLoadError> | null) => void;
}

export function useSectionQuizLoader({ idKursus, quizId, isStudent, reloadKey, applySubmission, setQuizData, setQuizTitle, setQuizQuestions, setQuizConfig, setQuizStatus, setAttemptsLeft, setBestScore, setIsResuming, setLoadError }: QuizLoaderOptions) {
  const router = useRouter();
  const { sections, setCurrentArticle, courseHref } = useKursusContext();
  useEffect(() => {
    let active = true;
    setCurrentArticle(null);
    const fetchQuizDetail = async () => {
      try {
        const allItems = courseNavigationItems(sections, false);

        // routeType saja: sub-section bertipe QUIZ bisa punya ID yang sama dengan section Final Quiz
        const currentIndex = allItems.findIndex((a) => a.id === quizId && a.routeType === "quiz");

        if (currentIndex === -1) {
          if (allItems.length > 0) {
            const first = allItems[0];
            router.replace(courseHref(`/kursus/${idKursus}/${first.routeType}/${first.id}`));
            return;
          }
          setCurrentArticle(null);
          setQuizData(false);
          setQuizQuestions([]);
          setQuizStatus("empty");
          return;
        }

        const prevItem = currentIndex > 0 ? allItems[currentIndex - 1] : null;
        const nextItem = currentIndex >= 0 && currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

        const response = await getContentDetail(idKursus, "section", quizId);
        if (!active) return;
        const data = response.data || response;
        const config = data.configuration || {};
        setQuizData(true);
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
            if (!active) return;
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
            if (!active) return;
            if (submissionData?.submission_id) {
              applySubmission(submissionData);
              setQuizStatus("submitted");
              return;
            }
          } catch {
            // Backend juga dapat mengembalikan status belum pernah mengumpulkan.
          }
          if (active) setQuizStatus("start");
        } else {
          // Admin/asisten/dosen langsung lihat quiz tanpa lock
          setQuizStatus("taking");
        }
      } catch (error) {
        if (active) setLoadError(contentLoadError(error));
      }
    };
    fetchQuizDetail();
    return () => { active = false; };
  }, [idKursus, quizId, isStudent, sections, reloadKey, router, courseHref, setCurrentArticle, applySubmission, setQuizData, setQuizTitle, setQuizQuestions, setQuizConfig, setQuizStatus, setAttemptsLeft, setBestScore, setIsResuming, setLoadError]);

}
