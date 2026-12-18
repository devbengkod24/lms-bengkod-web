import type { PreviewQuestion, PreviewQuizConfig } from "../../types";
import { FileUploadPreview, ImagePreview, VideoPreview } from "./PreviewMedia";
import { RichTextPreview } from "./RichTextPreview";

export function QuizPreview({ title, quizConfig, questions }: { title: string; quizConfig: PreviewQuizConfig | null; questions: PreviewQuestion[] }) {
  return (
    <>
      {/* Header — sama dengan QuizResult di /kursus */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <span className="px-2.5 py-0.5 bg-purple-100 text-purple-700 text-[10px] font-bold tracking-wider rounded uppercase">
            QUIZ
          </span>
        </div>
        <h2 className="text-2xl font-bold text-[#0F172A]">{title || "Tanpa Judul"}</h2>
        {/* Quiz Config Info */}
        {quizConfig && (
          <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
            {quizConfig.max_attempts && (
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Max Attempt: {quizConfig.max_attempts}x
              </span>
            )}
            {quizConfig.duration_minutes && (
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                </svg>
                Durasi: {quizConfig.duration_minutes} menit
              </span>
            )}
            {quizConfig.passing_grade && (
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Passing Grade: {quizConfig.passing_grade}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Soal-soal — setiap soal dalam card sendiri */}
      <div className="space-y-4">
        {questions.length === 0 ? (
          <p className="text-neutral3 italic">Belum ada soal</p>
        ) : (
          questions.map((q, index) => {
            const isSingleOrMultiple = ["single_choice", "single", "multiple_choice", "multiple"].includes(q.type as string);
            const isText = ["short_text", "shorttext", "long_text", "longtext", "number"].includes(q.type as string);

            return (
              <div key={q.id || index} className="bg-white rounded-xl border border-neutral4 p-5 flex flex-col shadow-sm">
                {/* Card header: nomor + poin */}
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm font-bold text-[#0F172A]">{index + 1}.</div>
                  {q.points !== undefined && (
                    <div className="px-3 py-1 bg-[#E8F0FE] text-[#1A73E8] text-xs font-semibold rounded-full">
                      {q.points} poin
                    </div>
                  )}
                </div>

                {/* Pertanyaan */}
                <div className="text-sm font-semibold text-[#0F172A] mb-4 leading-relaxed">
                  {q.question || "Pertanyaan"}
                </div>

                {/* Pilihan Ganda (single) */}
                {["single_choice", "single"].includes(q.type as string) && q.options && (
                  <div className="space-y-2">
                    {q.options.map((opt, i) => {
                      const isCorrect = opt.is_correct === true || opt.id === q.correctAnswer;
                      return (
                        <div key={opt.id || i} className={`flex items-start gap-2.5 py-1.5 text-sm`}>
                          <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${isCorrect ? "bg-blue-500 text-white" : "border-2 border-neutral4"}`}>
                            {isCorrect && (
                              <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            )}
                          </div>
                          <span className={isCorrect ? "text-[#1A73E8] font-semibold" : "text-[#475569]"}>
                            {opt.text || `Opsi ${String.fromCharCode(64 + i + 1)}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Pilihan Ganda Lebih dari Satu (multiple) */}
                {["multiple_choice", "multiple"].includes(q.type as string) && q.options && (
                  <div className="space-y-2">
                    {q.options.map((opt, i) => {
                      const correctAnswers = Array.isArray(q.correctAnswer) ? q.correctAnswer : [q.correctAnswer];
                      const isCorrect = opt.is_correct === true || correctAnswers.includes(opt.id);
                      return (
                        <div key={opt.id || i} className="flex items-start gap-2.5 py-1.5 text-sm">
                          <div className={`w-4 h-4 rounded flex items-center justify-center shrink-0 mt-0.5 ${isCorrect ? "bg-blue-500 text-white" : "border-2 border-neutral4"}`}>
                            {isCorrect && (
                              <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            )}
                          </div>
                          <span className={isCorrect ? "text-[#1A73E8] font-semibold" : "text-[#475569]"}>
                            {opt.text || `Opsi ${String.fromCharCode(64 + i + 1)}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Short Text / Long Text / Number */}
                {isText && (
                  <div className="p-4 rounded-lg border border-neutral4 bg-neutral5">
                    <p className="text-xs text-neutral3 mb-1 font-medium uppercase tracking-wider">Jawaban Benar</p>
                    <p className="text-sm text-neutral1 font-medium">{q.correctAnswer as string || "—"}</p>
                  </div>
                )}

                {/* Rich Text */}
                {["rich_text", "richtext"].includes(q.type as string) && (
                  <RichTextPreview content={q.question} />
                )}

                {/* Video */}
                {q.type === "video" && <VideoPreview src={q.question} />}

                {/* Image */}
                {q.type === "image" && <ImagePreview src={q.question} />}

                {/* File Upload */}
                {["file", "file_upload"].includes(q.type as string) && <FileUploadPreview />}
              </div>
            );
          })
        )}
      </div>
    </>
  );
}
