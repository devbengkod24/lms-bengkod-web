"use client";
import { useKursusContext } from "@/app/component/kursus/KursusContext";
import { getContentDetail } from "@/app/api/kursus";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function QuizPage() {
  const { courseId, setCurrentArticle } = useKursusContext();
  const pathname = usePathname();
  const pathParts = pathname.split("/");
  const idKursus = Number(pathParts[2]);
  const quizId = Number(pathParts[4]);

  const [quizData, setQuizData] = useState<any>(null);

  useEffect(() => {
    const fetchQuizDetail = async () => {
      try {
        const response = await getContentDetail(idKursus, "section", quizId);
        const data = response.data || response;
        setQuizData(data);
        setCurrentArticle({
          id: data.id,
          title: data.title,
          type: "QUIZ",
          prev: null,
          next: null
        });
      } catch (error) {
        console.error("Error fetching quiz:", error);
      }
    };
    fetchQuizDetail();
  }, [idKursus, quizId]);

  if (!quizData) {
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
      <style>{`
        .quiz-radio {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          border: 2px solid #d1d5db;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.15s;
        }
        .quiz-radio.correct {
          border-color: #185FA5;
        }
        .quiz-radio.correct::after {
          content: '';
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background-color: #185FA5;
        }
        .quiz-checkbox {
          width: 18px;
          height: 18px;
          border-radius: 4px;
          border: 2px solid #d1d5db;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.15s;
        }
        .quiz-checkbox.correct {
          border-color: #185FA5;
          background-color: #185FA5;
        }
        .quiz-checkbox.correct::after {
          content: '✓';
          color: white;
          font-size: 12px;
        }
      `}</style>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-neutral1 mb-4">{quizData.title}</h2>

        {(!quizData.builder_fields || quizData.builder_fields.length === 0) ? (
          <p className="text-neutral3 italic">Belum ada soal quiz</p>
        ) : (
          quizData.builder_fields.map((q: any, index: number) => (
            <div key={q.id || index} className="py-3">
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-lg font-medium text-neutral1">{index + 1}. {q.content || "Pertanyaan"}</span>
                <span className="text-xs text-neutral3">· {q.points || 0} poin</span>
              </div>
              <div className="ml-6 space-y-1.5">
                {q.type === "single" && q.options && (
                  <div className="space-y-1">
                    {q.options.map((opt: any, i: number) => (
                      <div key={opt.id || i} className="flex items-center gap-2">
                        <div className={`quiz-radio ${opt.is_correct ? 'correct' : ''}`} />
                        <span className="text-base text-neutral1">{opt.content || `Opsi ${String.fromCharCode(65 + i)}`}</span>
                      </div>
                    ))}
                  </div>
                )}
                {q.type === "multiple" && q.options && (
                  <div className="space-y-1">
                    {q.options.map((opt: any, i: number) => (
                      <div key={opt.id || i} className="flex items-center gap-2">
                        <div className={`quiz-checkbox ${opt.is_correct ? 'correct' : ''}`} />
                        <span className="text-base text-neutral1">{opt.content || `Opsi ${String.fromCharCode(65 + i)}`}</span>
                      </div>
                    ))}
                  </div>
                )}
                {q.type === "shorttext" && (
                  <input type="text" placeholder="Jawaban singkat..." className="w-full border border-neutral4 rounded px-3 py-2 text-base outline-none focus:border-primary1 mt-1" disabled />
                )}
                {q.type === "longtext" && (
                  <textarea placeholder="Jawaban panjang..." rows={3} className="w-full border border-neutral4 rounded px-3 py-2 text-base outline-none focus:border-primary1 resize-none mt-1" disabled />
                )}
                {q.type === "number" && (
                  <input type="number" placeholder="0" className="w-full border border-neutral4 rounded px-3 py-2 text-base outline-none focus:border-primary1 mt-1" disabled />
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}