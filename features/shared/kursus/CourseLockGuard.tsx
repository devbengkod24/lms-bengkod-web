"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Axios from "axios";
import { QuizLockErrorPayload } from "@/app/api/kursus";

interface CourseLockGuardProps {
  courseId: number;
  courseHref?: (href: string) => string;
  children: React.ReactNode;
}

// Mapping quiz_type dari backend ke URL path di frontend
function buildQuizUrl(courseId: number, quizType: string, quizId: number): string {
  switch (quizType) {
    case "section":
      return `/kursus/${courseId}/quiz/${quizId}`;
    case "sub-section":
      return `/kursus/${courseId}/sub-section/${quizId}`;
    case "sub-sub-section":
      return `/kursus/${courseId}/sub-sub-section/${quizId}`;
    default:
      return `/kursus/${courseId}/quiz/${quizId}`;
  }
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function CourseLockGuard({ courseId, courseHref, children }: CourseLockGuardProps) {
  const router = useRouter();
  const [lockData, setLockData] = useState<QuizLockErrorPayload | null>(null);
  const [countdown, setCountdown] = useState<number>(0);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const interceptorRef = useRef<number | null>(null);

  // Register Axios response interceptor saat component mount
  useEffect(() => {
    interceptorRef.current = Axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error?.response?.status === 423) {
          const payload = error.response.data as QuizLockErrorPayload;
          // Hanya intercept jika course_id cocok dengan course yang sedang dibuka
          if (payload?.active_quiz?.course_id === courseId) {
            setLockData(payload);
            setCountdown(payload.active_quiz.remaining_seconds ?? 0);
          }
        }
        return Promise.reject(error);
      }
    );

    return () => {
      if (interceptorRef.current !== null) {
        Axios.interceptors.response.eject(interceptorRef.current);
      }
    };
  }, [courseId]);

  // Countdown timer saat modal lock muncul
  useEffect(() => {
    if (!lockData) {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
      }
      return;
    }

    // Mulai countdown
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownRef.current!);
          countdownRef.current = null;
          // Sesi expired → tutup modal (lock lepas otomatis dari backend)
          setLockData(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
    };
  }, [lockData]);

  const handleRedirectToQuiz = () => {
    if (!lockData) return;
    const { active_quiz } = lockData;
    const url = buildQuizUrl(courseId, active_quiz.quiz_type, active_quiz.quiz_id);
    setLockData(null);
    router.push(courseHref?.(url) ?? url);
  };

  return (
    <>
      {children}

      {/* Modal Blocking 423 */}
      {lockData && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center">
          {/* Backdrop blur */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          {/* Card */}
          <div className="relative z-10 w-full max-w-md mx-4 bg-white rounded-2xl shadow-2xl border border-neutral4 overflow-hidden">
            {/* Top accent bar */}
            <div className="h-1 w-full bg-gradient-to-r from-orange-400 to-red-500" />

            <div className="p-6">
              {/* Icon */}
              <div className="flex justify-center mb-4">
                <div className="w-14 h-14 rounded-full bg-orange-50 border-2 border-orange-200 flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-orange-500"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
              </div>

              {/* Heading */}
              <h2 className="text-center text-lg font-bold text-neutral1 mb-2">
                Course Sedang Terkunci
              </h2>
              <p className="text-center text-sm text-neutral2 mb-5">
                {lockData.message}
              </p>

              {/* Quiz info card */}
              <div className="bg-neutral5 rounded-xl p-4 mb-5 border border-neutral4">
                <p className="text-xs text-neutral3 font-medium uppercase tracking-wider mb-1">
                  Quiz Aktif
                </p>
                <p className="text-sm font-bold text-neutral1 mb-3">
                  {lockData.active_quiz.title}
                </p>

                {/* Countdown */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-neutral3">Sisa Waktu</span>
                  <div
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-mono font-semibold text-sm ${countdown < 60
                        ? "bg-red-100 text-red-600"
                        : "bg-blue-50 text-blue-600"
                      }`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    {formatTime(countdown)}
                  </div>
                </div>
              </div>

              {/* CTA Button */}
              <button
                onClick={handleRedirectToQuiz}
                className="w-full py-3 px-4 rounded-xl bg-primary1 hover:bg-primary2 text-white font-semibold text-sm transition-colors duration-200 flex items-center justify-center gap-2"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
                Lanjutkan Mengerjakan {lockData.active_quiz.title}
              </button>

              <p className="text-center text-xs text-neutral3 mt-3">
                Modal ini akan tertutup otomatis saat waktu quiz habis.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
