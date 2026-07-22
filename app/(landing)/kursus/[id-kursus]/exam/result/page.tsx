"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { HeaderExam } from "@/app/component/kursus/exam/HeaderExam";
import { FooterExam } from "@/app/component/kursus/exam/FooterExam";
import ScoreGauge from "@/app/component/kursus/exam/ScoreGauge";
import Link from "next/link";
import { CountdownTimer } from "@/app/component/general/CountDown";
import { getCertificate, getHistoriesExam } from "@/app/api/student/course";
import { toast } from "react-toastify";
import { startExam } from "@/app/api/student/exam";
import { getFeedback } from "@/app/api/student/feedback";
import Cookies from "js-cookie";
import { getApiErrorMessage } from "@/app/lib/apiErrors";

export default function ExamInterface() {
  const router = useRouter();

  const params = useParams<{ "id-kursus": string }>();
  const idCourse = Number(params["id-kursus"]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [examInfo, setExamInfo] = useState({
    id: 16,
    title: "Computer Vision",
    description:
      "Kursus ini dirancang sebagai panduan komprehensif untuk memahami dan menerapkan teknik computer vision menggunakan bahasa pemrograman Python. Kursus ini ditujukan untuk individu yang berminat dalam bidang computer vision, baik mereka yang baru memulai perjalanan mereka atau mereka yang sudah memiliki pengalaman dasar dalam bidang ini dan ingin memperdalam pengetahuan mereka.\n\nKursus ini mencakup berbagai topik mulai dari konsep dasar computer vision dan image processing, hingga teknik machine learning dan deep learning yang canggih yang digunakan dalam aplikasi computer vision. Selain itu, kursus ini juga mencakup bagian penting tentang etika dalam computer vision, suatu topik yang sering diabaikan tetapi sangat penting.\n\nDalam kursus ini, pembaca akan belajar melalui penjelasan konsep, contoh kode, gambar, diagram, latihan, dan proyek praktis. Tujuan utama kursus ini adalah untuk memberikan pemahaman yang solid tentang konsep dasar dan lanjutan dalam computer vision dan bagaimana menerapkannya dalam situasi dunia nyata menggunakan Python.",
  });
  const [historeisExam, setHistoriesExam] = useState<
    {
      id: 157;
      duration_minutes: 2;
      status: "graded";
      start_time: "20:11:59";
      end_time: "20:13:59";
      score: 40;
      correct_answers: 2;
      wrong_answers: 3;
      date: "2025-05-12";
      result: "Silahkan mengikuti ujian lagi";
    }[]
  >();
  const [feedback, setFeedback] = useState<{
    id: any;
    rating: any;
    comment: any;
    created_at: any;
  }>(null);
  // handling --------------------------

  const handleDownloadCertificate = async () => {
    try {
      const response = await getCertificate(idCourse);
      const certificateUrl = response.data.certificate_url;
      router.push(certificateUrl);
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Gagal mengunduh sertifikat"));
    }
  };

  const handleReTakeExam = async () => {
    console.log("Memulai ujian...");
    try {
      startExam(idCourse);
      router.push(`/kursus/${idCourse}/exam`);
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Error saat memulai ujian"));
      console.error(error);
      return;
    }
  };

  // fetch and effect ---------------------------------

  const fetchAllExamData = async () => {
    try {
      const responseExamHistory = await getHistoriesExam(idCourse);
      setHistoriesExam(responseExamHistory.data);
    } catch (error) {
      console.error("Error fetching exam data:", error);
      // setError("Failed to load exam data. Please try again.");
      return;
    }
  };

  const fetchFeedback = async () => {
    try {
      const response = await getFeedback(idCourse);
      setFeedback(response.data);
      console.log("Feedback:", response.data);
    } catch (error: any) {
      console.error("Error fetching certificate:", error);
      toast.error(getApiErrorMessage(error, "Gagal mendapatkan sertifikat"));
    }
  };

  const handleFeedbackClick = (
    e: React.MouseEvent<HTMLAnchorElement, MouseEvent>
  ) => {
    e.preventDefault();
    Cookies.set("current_course_id", idCourse.toString(), { expires: 7 });
    router.push("/feedback");
  };

  useEffect(() => {
    const fetchData = async () => {
      fetchAllExamData();
      fetchFeedback();
      setIsLoading(false);
    };

    fetchData();
  }, [idCourse]);

  // redirect when back button pressed
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      router.push(`/kursus/${idCourse}/artikel/0`);
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [idCourse, router]);

  if (error) {
    return <p>{error}</p>;
  }

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-32 h-32 bg-gray-200 rounded-full mb-6" />
          <div className="h-6 w-48 bg-gray-200 rounded mb-4" />
          <div className="h-4 w-32 bg-gray-200 rounded mb-2" />
          <div className="h-4 w-40 bg-gray-200 rounded mb-2" />
          <div className="flex gap-4 mt-4">
            <div className="h-10 w-32 bg-gray-200 rounded" />
            <div className="h-10 w-40 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between h-screen mx-auto bg-white shadow-md">
      <HeaderExam isResult={true} examTitle={examInfo.title} />

      {/* Main Content */}
      <div className="flex flex-col container mx-auto md:flex-row">
        <div className="flex flex-col items-center justify-center p-6 max-w-md mx-auto">
          <h1 className="text-2xl font-semibold mb-4">Ujian Selesai!</h1>
          {historeisExam?.length > 0 ? (
            <ScoreGauge
              score={historeisExam?.[0]?.score ?? 0}
              correct={historeisExam?.[0]?.correct_answers ?? 0}
              total={
                (historeisExam?.[0]?.correct_answers ?? 0) +
                (historeisExam?.[0]?.wrong_answers ?? 0)
              }
            />
          ) : (
            <p className="text-center w-full">Belum ada hasil ujian.</p>
          )}
          <div className="flex gap-4 mt-4">
            <Link
              href={"/kursus/16/artikel/0"}
              className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300"
            >
              Halaman Utama
            </Link>
            {historeisExam?.[0]?.score >= 75 ? (
              feedback?.id === "" ? (
                <a
                  href="/feedback"
                  onClick={handleFeedbackClick}
                  className="px-4 py-2 bg-blue-800 text-white rounded-md hover:bg-blue-900"
                >
                  Berikan Feedback
                </a>
              ) : (
                <button
                  onClick={handleDownloadCertificate}
                  className="px-4 py-2 bg-blue-800 text-white rounded-md hover:bg-blue-900"
                >
                  Unduh Sertifikat
                </button>
              )
            ) : (
              (() => {
                // Hitung waktu selesai ujian
                const endDateTime = new Date(
                  `${historeisExam?.[0]?.date}T${historeisExam?.[0]?.end_time}`
                );
                // Hitung waktu sekarang
                const now = new Date();
                // Hitung sisa waktu dalam milidetik
                const diffMs =
                  endDateTime.getTime() + 60 * 60 * 1000 - now.getTime(); // 60 menit setelah end_time
                const isCountdown = diffMs > 0;

                return (
                  <button
                    onClick={handleReTakeExam}
                    className={`flex flex-row gap-1 px-4 py-2
                      ${
                        isCountdown
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-blue-800 hover:bg-blue-700"
                      }
                     text-white rounded-md`}
                    disabled={isCountdown}
                  >
                    Ulangi Ujian
                    {isCountdown && (
                      <span className="flex flex-row">
                        (
                        <CountdownTimer
                          datetime={`${historeisExam?.[0]?.date} ${historeisExam?.[0].end_time}`}
                          durationMinutes={60}
                        />
                        )
                      </span>
                    )}
                  </button>
                );
              })()
            )}
          </div>
        </div>
      </div>
      <FooterExam isResult={true} />
    </div>
  );
}
