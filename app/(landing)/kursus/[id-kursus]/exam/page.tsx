"use client";

import { useEffect, useState } from "react";
// import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { useSearchParams, useRouter, useParams } from "next/navigation";
import { finishExam, getRunningExam, sendAnswer } from "@/app/api/student/exam";
import { FooterExam } from "@/app/component/kursus/exam/FooterExam";
import { HeaderExam } from "@/app/component/kursus/exam/HeaderExam";

export default function ExamInterface() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const params = useParams<{ "id-kursus": string }>();
  const idCourse = params["id-kursus"];

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const pageParams = Number(searchParams.get("page")) || 1;

  const [showPopUp, setShowPopUp] = useState(false);
  const [currentPage, setCurrentPage] = useState(Number(pageParams) ?? 1);
  const [examContent, setExamContent] = useState({
    course: "Data Science Pemula",
    duration: 60,
    status: "ongoing",
    start_time: "2025-04-17 13:15:15",
    exams: {
      current_page: 1,
      data: [
        {
          question_id: 1,
          question: "Apa itu data science?",
          answers: [
            {
              answer_id: 1,
              answer: "Ilmu untuk menganalisis dan mengolah data",
              selected: false,
            },
            {
              answer_id: 2,
              answer: "Ilmu untuk membuat website",
              selected: true,
            },
            {
              answer_id: 4,
              answer: "Ilmu untuk membuat aplikasi mobile",
              selected: false,
            },
            {
              answer_id: 3,
              answer: "Ilmu tentang mesin fisika",
              selected: false,
            },
          ],
        },
      ],
      last_page: 20,
    },
  });

  const [examAnswerData, setExamAnswerData] = useState({
    question_id: 0,
    answer_id: 0,
  });

  // handling --------------------------

  const handleAnswerSelect = (questionId: number, answerId: number) => {
    // Update local
    const updatedData = examContent.exams.data.map((question) => {
      if (question.question_id !== questionId) return question;

      return {
        ...question,
        answers: question.answers.map((ans) => ({
          ...ans,
          selected: ans.answer_id === answerId,
        })),
      };
    });

    setExamContent((prev) => ({
      ...prev,
      exams: {
        ...prev.exams,
        data: updatedData,
      },
    }));

    setExamAnswerData({
      question_id: questionId,
      answer_id: answerId,
    });
  };

  const handlePageChange = (page: number) => {
    if (page < 1 || page > examContent.exams.last_page) return;

    setCurrentPage(page);
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    router.push(`?${params.toString()}`);
  };

  const handlePrevious = () => {
    if (currentPage <= 1 || currentPage > examContent.exams.last_page) return;

    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(currentPage - 1));
    router.push(`?${params.toString()}`);
    setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < 1 || currentPage > examContent.exams.last_page) return;

    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(currentPage + 1));
    router.push(`?${params.toString()}`);
    setCurrentPage(currentPage + 1);
  };

  const handleFinish = () => {
    finishExam(Number(idCourse));
    return router.push(`/kursus/${idCourse}/exam/result`);
  };

  // fetch and effect ---------------------------------

  const fetchDataExam = async () => {
    try {
      const responseArticles = await getRunningExam(
        Number(idCourse),
        Number(currentPage)
      );
      setExamContent(responseArticles.data);
    } catch (error) {
      console.log(error);
      if (
        error.status === 400 &&
        error.data.error.includes("Data tidak ditemukan untuk course ID")
      ) {
        router.push(`/kursus/${idCourse}/exam/result`);
      } else if (
        error.status === 400 &&
        error.data.error.includes("Waktu ujian sudah habis")
      ) {
        router.push(`/kursus/${idCourse}/exam/result`);
      } else {
        setError("Failed to load data. Please try again.");
      }
    }
    setIsLoading(false);
  };

  const sendExamAnswer = async () => {
    try {
      sendAnswer(Number(idCourse), examAnswerData);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchDataExam();
  }, [currentPage]);

  useEffect(() => {
    if (!examContent.duration) return;

    const startTime = new Date(examContent.start_time).getTime();
    const now = Date.now();
    const durationMs = examContent.duration * 60 * 1000;
    const endTime = startTime + durationMs;
    const remainingMs = endTime - now;

    if (remainingMs <= 0) return;

    const interval = setInterval(() => {
      fetchDataExam();
    }, 1000);

    return () => clearInterval(interval);
  }, [examContent.start_time, examContent.duration, currentPage]);

  useEffect(() => {
    if (examAnswerData.answer_id !== 0) {
      try {
        sendExamAnswer();
        setIsLoading(false);
      } catch (err) {
        setError("Failed to load data. Please try again.");
        setIsLoading(false);
      }
    }
  }, [examAnswerData]);

  // redirect when back button pressed
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      router.replace(`/kursus/${idCourse}/artikel/0`);
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [idCourse, router]);

  if (error) {
    return <p className="text-red-500">{error}</p>;
  }

  return (
    <div className="flex flex-col justify-between h-dvh lG:h-screen mx-auto bg-white shadow-md">
      <HeaderExam
        examTitle={examContent.course}
        examStartTime={examContent.start_time}
        examDuration={examContent.duration}
      />

      {/* Main Content */}
      <div className="flex flex-col h-full lg:h-auto justify-between lg:justify-normal container mx-auto md:flex-row">
        {/* Question Area */}
        {examContent && !isLoading ? (
          <div className="flex-1 p-6 md:p-10 border-b md:border-b-0 md:border-r">
            <div className="mb-8">
              <p className="mb-4">
                <span className="font-medium">{pageParams}. </span>
                {examContent.exams.data[0].question}
              </p>

              <div className="space-y-3 mt-6">
                {examContent.exams.data[0].answers.map((answer) => (
                  <div key={answer.answer_id} className="flex items-center">
                    <input
                      type="radio"
                      id={`answer-${answer.answer_id}`}
                      name="answer"
                      className="h-4 w-4 text-blue-800 focus:ring-blue-800"
                      checked={answer.selected}
                      onChange={() =>
                        handleAnswerSelect(
                          examContent.exams.data[0].question_id,
                          answer.answer_id
                        )
                      }
                    />
                    <label
                      htmlFor={`answer-${answer.answer_id}`}
                      className="ml-2 text-sm font-medium text-gray-900"
                    >
                      {answer.answer}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p>Loading...</p>
        )}

        {/* Question Navigation */}
        <div className="p-6 md:w-64 lg:w-80">
          <div className="grid grid-cols-5 gap-2">
            {Array.from(
              { length: examContent.exams.last_page },
              (_, i) => i + 1
            ).map((num, index) => (
              <button
                key={index}
                onClick={() => handlePageChange(num)}
                className={`h-10 w-10 flex items-center justify-center rounded ${
                  currentPage === num
                    ? "bg-blue-800 text-white"
                    : "bg-gray-50 hover:bg-gray-100"
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      </div>

      {showPopUp && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="flex flex-col gap-4 bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold text-center mb-2">
              <span className="border-b-2">Kumpulkan Ujian?</span>
            </h2>
            <p className="text-center text-gray-600 mb-6">
              Setelah dikumpulkan, jawaban tidak dapat diubah. Yakin ingin
              mengumpulkan?
            </p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => setShowPopUp(false)}
                className="border border-gray-300 py-2 px-4 rounded-[12px]"
              >
                Kembali
              </button>
              <button
                onClick={handleFinish}
                className="bg-[#1e3a8a] hover:bg-[#1e3b8ab4] text-white py-2 px-4 rounded-[12px]"
              >
                Kumpulkan
              </button>
            </div>
          </div>
        </div>
      )}

      <FooterExam
        handlePrevious={handlePrevious}
        handleNext={handleNext}
        setShowPopUp={setShowPopUp}
        pageParams={pageParams}
        examContent={examContent}
      />
    </div>
  );
}
