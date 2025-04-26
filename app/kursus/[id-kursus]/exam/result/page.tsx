"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { getExamHistory, getExamInfo } from "@/app/api/student/exam";
import { HeaderExam } from "@/app/component/kelas/exam/HeaderExam";
import { FooterExam } from "@/app/component/kelas/exam/FooterExam";
import ScoreGauge from "@/app/component/kelas/exam/ScoreGauge";
import Link from "next/link";
import { CountdownTimer } from "@/app/component/general/CountDown";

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
  const [examHistory, setExamHistory] = useState({
    exams: [
      {
        duration_minutes: 2,
        status: "graded",
        start_time: "2025-04-25T00:15:46",
        end_time: "2025-04-25T00:17:46",
        score: null,
        correct_answers: null,
        wrong_answers: null,
        result: "Silahkan mengikuti ujian lagi",
      },
    ],
  });
  // handling --------------------------

  // fetch and effect ---------------------------------

  const fetchAllExamData = async (idCourse: number) => {
    const [responseExamInfo, responseExamHistory] = await Promise.all([
      getExamInfo(idCourse),
      getExamHistory(idCourse),
    ]);

    setExamInfo(responseExamInfo.data);
    setExamHistory(responseExamHistory.data);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        await fetchAllExamData(idCourse);
      } catch (err) {
        console.error(err);
        setError("Failed to load data. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [idCourse]);

  return (
    <div className="flex flex-col justify-between h-screen mx-auto bg-white shadow-md">
      <HeaderExam isResult={true} examTitle={examInfo.title} />

      {/* Main Content */}
      <div className="flex flex-col container mx-auto md:flex-row">
        <div className="flex flex-col items-center justify-center p-6 max-w-md mx-auto">
          <h1 className="text-2xl font-semibold mb-4">Ujian Selesai!</h1>
          {examHistory?.exams?.length > 0 ? (
            <ScoreGauge
              score={examHistory.exams[0].score ?? 0}
              correct={examHistory.exams[0].correct_answers ?? 0}
              total={
                (examHistory.exams[0].correct_answers ?? 0) +
                (examHistory.exams[0].wrong_answers ?? 0)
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
            {examHistory.exams[0].score >= 75 ? (
              <button className="px-4 py-2 bg-blue-800 text-white rounded-md hover:bg-blue-900">
                Unduh Sertifikat
              </button>
            ) : (
              <button className="flex flex-row gap-1 px-4 py-2 bg-blue-800 text-white rounded-md hover:bg-blue-900">
                Ulangi Ujian
                <span className="flex flex-row">
                  (
                  <CountdownTimer
                    datetime={examHistory.exams[0].end_time}
                    durationMinutes={60}
                  />
                  )
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
      <FooterExam isResult={true} />
    </div>
  );
}
