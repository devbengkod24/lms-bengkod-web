"use client";
import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { marked } from "marked";

type CategoryType = "article" | "tugas" | "quiz";

interface QuizQuestion {
  id: string;
  type: string;
  question: string;
  options?: { id: string; text: string; is_correct?: boolean }[];
  points?: number;
  correctAnswer?: string;
}

interface ArticleBlock {
  id: string;
  type: string;
  content?: string;
  uploadInstruction?: string;
  is_locked?: boolean; // true = mahasiswa tidak bisa isi (hanya baca), false = mahasiswa bisa isi
  points?: number; // tambah ini
}


interface TugasData {
  title?: string;
  soal?: string;
  deskripsi?: string;
  blocks?: ArticleBlock[];
  config?: {
    allowedTypes?: string;
    maxSize?: string;
    label?: string;
  };
  startTime?: string;
  deadline?: string;
  referenceFile?: {
    name: string;
    size: number;
    type: string;
  };
}

const CategoryBadge = ({ type }: { type: CategoryType }) => {
  const config: Record<CategoryType, { label: string; bg: string; text: string }> = {
    article: { label: "ARTIKEL", bg: "bg-blue-100", text: "text-blue-700" },
    tugas: { label: "TUGAS", bg: "bg-orange-100", text: "text-orange-700" },
    quiz: { label: "QUIZ", bg: "bg-purple-100", text: "text-purple-700" },
  };
  const { label, bg, text } = config[type] ?? config.article;
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${bg} ${text}`}>
      {label}
    </span>
  );
};

// ============================================================
// QUIZ COMPONENTS (match template styling)
// ============================================================
function SingleChoicePreview({ label, options, points = 0, correctAnswer }: { label: string; options?: { id: string; text: string; is_correct?: boolean }[]; points?: number; correctAnswer?: string }) {
  return (
    <div className="bg-white rounded-xl p-2">
      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-base font-medium text-neutral1">{label || "Pertanyaan"}</span>
        <span className="text-xs text-neutral3">· {points} poin</span>
      </div>
      <div className="space-y-1">
        {(options || []).map((opt, i) => {
          const isCorrect = opt.is_correct === true || opt.id === correctAnswer;
          return (
            <div
              key={opt.id || i}
              className={`flex items-center gap-2 p-2 rounded-lg border transition-colors ${isCorrect ? "border-blue-500 bg-blue-50" : "border-neutral4 hover:border-primary1/50"}`}
            >
              <input
                type="radio"
                checked={isCorrect}
                readOnly
                className="w-4 h-4 text-primary1"
              />
              <span className={`text-sm ${isCorrect ? "text-neutral1 font-medium" : "text-neutral1"}`}>{opt.text || `Opsi ${String.fromCharCode(64 + i + 1)}`}</span>
              {isCorrect && (
                <span className="ml-auto text-xs text-blue-600 font-medium">Jawaban Benar</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MultipleChoicePreview({ label, options, points = 0, correctAnswer }: { label: string; options?: { id: string; text: string; is_correct?: boolean }[]; points?: number; correctAnswer?: string | string[] }) {
  return (
    <div className="bg-white rounded-xl p-2">
      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-base font-medium text-neutral1">{label || "Pertanyaan"}</span>
        <span className="text-xs text-neutral3">· {points} poin</span>
      </div>
      <div className="space-y-1">
        {(options || []).map((opt, i) => {
          const isCorrect = opt.is_correct === true || (Array.isArray(correctAnswer) ? correctAnswer.includes(opt.id) : opt.id === correctAnswer);
          return (
            <div
              key={opt.id || i}
              className={`flex items-center gap-2 p-2 rounded-lg border transition-colors ${isCorrect ? "border-blue-500 bg-blue-50" : "border-neutral4 hover:border-primary1/50"}`}
            >
              <input
                type="checkbox"
                checked={isCorrect}
                readOnly
                className="w-4 h-4 text-primary1 rounded"
              />
              <span className={`text-sm ${isCorrect ? "text-neutral1 font-medium" : "text-neutral1"}`}>{opt.text || `Opsi ${String.fromCharCode(64 + i + 1)}`}</span>
              {isCorrect && (
                <span className="ml-auto text-xs text-blue-600 font-medium">Jawaban Benar</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ShortTextPreview({ label, points = 0, correctAnswer, index }: { label: string; points?: number; correctAnswer?: string; index?: number }) {
  return (
    <div className="bg-white rounded-xl p-2">
      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-base font-medium text-neutral1">{index ? `${index}. ` : ""}{label || "Pertanyaan"}</span>
        <span className="text-xs text-neutral3">· {points} poin</span>
      </div>
      <input
        type="text"
        value={correctAnswer || ""}
        readOnly
        className="w-full border border-neutral4 rounded-lg px-4 py-3 text-base outline-none focus:border-primary1 transition-colors bg-blue-50"
      />
    </div>
  );
}

function LongTextPreview({ label, points = 0 }: { label: string; points?: number }) {
  return (
    <div className="bg-white rounded-xl p-2">
      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-base font-medium text-neutral1">{label || "Pertanyaan"}</span>
        <span className="text-xs text-neutral3">· {points} poin</span>
      </div>
      <textarea
        placeholder="Ketik jawaban panjang..."
        rows={4}
        className="w-full border border-neutral4 rounded-lg px-4 py-3 text-base outline-none focus:border-primary1 transition-colors resize-none bg-white"
        disabled
      />
    </div>
  );
}

function NumberPreview({ label, points = 0, correctAnswer, index }: { label: string; points?: number; correctAnswer?: string; index?: number }) {
  return (
    <div className="bg-white rounded-xl p-2">
      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-base font-medium text-neutral1">{index ? `${index}. ` : ""}{label || "Pertanyaan"}</span>
        <span className="text-xs text-neutral3">· {points} poin</span>
      </div>
      <input
        type="number"
        value={correctAnswer || ""}
        readOnly
        className="w-full border border-neutral4 rounded-lg px-4 py-3 text-base outline-none focus:border-primary1 transition-colors bg-blue-50"
      />
    </div>
  );
}

function DatePreview({ label, points = 0 }: { label: string; points?: number }) {
  return (
    <div className="bg-white rounded-xl p-2">
      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-base font-medium text-neutral1">{label || "Pertanyaan"}</span>
        <span className="text-xs text-neutral3">· {points} poin</span>
      </div>
      <input
        type="date"
        className="w-full border border-neutral4 rounded-lg px-4 py-3 text-base outline-none focus:border-primary1 transition-colors bg-white"
        disabled
      />
    </div>
  );
}

// ============================================================
// ARTICLE COMPONENTS (match template styling)
// ============================================================
function ImagePreview({ src }: { src?: string }) {
  if (!src) {
    return (
      <div className="border-2 border-dashed border-gray-200 rounded-lg min-h-[120px] flex flex-col items-center justify-center bg-neutral5">
        <svg className="w-10 h-10 text-neutral3 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        <span className="text-sm text-neutral3">Gambar</span>
      </div>
    );
  }
  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <img src={src} alt="" style={{ maxWidth: "720px", width: "100%", borderRadius: "8px" }} />
    </div>
  );
}

function VideoPreview({ src }: { src?: string }) {
  const isYoutube = src?.includes("youtube.com") || src?.includes("youtu.be");
  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: "720px" }}>
        {src ? (
          isYoutube ? (
            <iframe
              src={src.replace("watch?v=", "embed/").replace("youtu.be/", "www.youtube.com/embed/")}
              className="w-full aspect-video"
              style={{ borderRadius: "8px" }}
              allowFullScreen
            />
          ) : (
            <video src={src} controls className="w-full aspect-video rounded-lg" />
          )
        ) : (
          <div className="h-40 flex items-center justify-center bg-neutral5 rounded-lg">
            <svg className="w-12 h-12 text-neutral3" fill="currentColor" viewBox="0 0 24 24">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}

function RichTextPreview({ content }: { content?: string }) {
  if (!content) return <p className="text-sm text-neutral3 italic">Konten rich text...</p>;
  const isHtml = /<[a-z][\s\S]*>/i.test(content);
  const html = isHtml ? content : marked.parse(content) as string;
  return (
    <div
      className="prose prose-sm max-w-none px-5"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function FileUploadPreview() {
  return (
    <div className="border-2 border-dashed border-gray-200 rounded-lg min-h-[120px] flex flex-col items-center justify-center bg-neutral5">
      <svg className="w-10 h-10 text-neutral3 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
      <p className="text-sm text-neutral3">Upload file</p>
    </div>
  );
}

// ============================================================
// TUGAS COMPONENTS
// ============================================================
function TugasFileUpload({ label }: { label?: string }) {
  return (
    <div className="border-2 border-dashed border-gray-200 rounded-lg min-h-[120px] flex flex-col items-center justify-center bg-neutral5">
      <svg className="w-10 h-10 text-neutral3 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
      <p className="text-sm font-medium text-neutral1 mb-1">Seret dan lepaskan file di sini</p>
      <p className="text-xs text-neutral3">atau klik untuk memilih file</p>
    </div>
  );
}

// ============================================================
// MAIN PREVIEW PAGE
// ============================================================
export default function SubSectionPreviewPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const rawCategory = searchParams.get("category") || "article";
  const category = (rawCategory === "assignment" ? "tugas" : rawCategory) as CategoryType;
  const itemId = searchParams.get("itemId") || "";
  const itemName = searchParams.get("name") || "Untitled";
  const courseId = searchParams.get("courseId") || "";
  const sectionId = searchParams.get("sectionId") || "";
  const userRole = searchParams.get("userRole") || "admin";

  const [title, setTitle] = useState("");
  const [blocks, setBlocks] = useState<ArticleBlock[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [startTime, setStartTime] = useState("");
  const [deadline, setDeadline] = useState("");
  const [quizConfig, setQuizConfig] = useState<{
    max_attempts: number | null;
    duration_minutes: number | null;
    passing_grade: number | null;
  } | null>(null);

  useEffect(() => {
    if (!itemId) {
      setLoading(false);
      return;
    }

    const savedTitle = localStorage.getItem(`saved_title_${itemId}`) || itemName;
    setTitle(savedTitle);

    if (category === "quiz") {
      const quizDataByItem = localStorage.getItem(`quiz_builder_${itemId}`);
      const quizDataByCourse = localStorage.getItem(`quiz_builder_${courseId}`);
      const quizData = quizDataByItem || quizDataByCourse;
      if (quizData) {
        try {
          const parsed = JSON.parse(quizData);
          // QuizFormBuilder saves as direct array, not {questions: []}
          const loadedQuestions = Array.isArray(parsed) ? parsed : (parsed.questions || []);
          setQuestions(Array.isArray(loadedQuestions) ? loadedQuestions : []);
        } catch { }
      }
      // Load quiz config
      const configDataByItem = localStorage.getItem(`quiz_config_${itemId}`);
      const configDataByCourse = localStorage.getItem(`quiz_config_${courseId}`);
      const configData = configDataByItem || configDataByCourse;
      if (configData) {
        try {
          setQuizConfig(JSON.parse(configData));
        } catch { }
      }
    } else if (category === "tugas") {
      // Try saved_tugas first (written by handlePreview), then fallback to tugas_builder
      const tugasDataBySaved =
        localStorage.getItem(`saved_tugas_${itemId}`) ||
        localStorage.getItem(`tugas_builder_${itemId}`) ||
        localStorage.getItem(`assignment_builder_${itemId}`) ||
        localStorage.getItem(`tugas_builder_${courseId}`) ||
        localStorage.getItem(`assignment_builder_${courseId}`);
      if (tugasDataBySaved) {
        try {
          const parsed = JSON.parse(tugasDataBySaved);
          const loadedBlocks = parsed.blocks || (Array.isArray(parsed) ? parsed : []);
          setBlocks(Array.isArray(loadedBlocks) ? loadedBlocks : []);
          // Load schedule data (startTime and deadline)
          if (parsed.startTime) setStartTime(parsed.startTime);
          if (parsed.deadline) setDeadline(parsed.deadline);
        } catch { }
      }
    } else {
      const blocksDataByItem = localStorage.getItem(`article_builder_${itemId}`);
      const blocksDataByCourse = localStorage.getItem(`article_builder_${courseId}`);
      const blocksData = blocksDataByItem || blocksDataByCourse;
      if (blocksData) {
        try {
          const parsed = JSON.parse(blocksData);
          const loadedBlocks = parsed.blocks || (Array.isArray(parsed) ? parsed : []);
          setBlocks(Array.isArray(loadedBlocks) ? loadedBlocks : []);
        } catch { }
      }
    }
    setLoading(false);
  }, [itemId, category, itemName]);

  const getBackUrl = () => {
    return `/dashboard/${userRole}/kursus/${courseId}/section/${sectionId}/sub/form-builder?itemId=${itemId}&category=${category}&courseId=${courseId}&sectionId=${sectionId}`;
  };

  const handleBack = () => router.back();

  if (loading) {
    return (
      <div className="px-4 py-5">
        <div className="mb-5">
          <div className="w-20 h-4 bg-gray-100 rounded animate-pulse mb-4" />
          <div className="w-full h-6 bg-gray-100 rounded mb-2 animate-pulse" />
          <div className="w-2/3 h-4 bg-gray-100 rounded animate-pulse" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-gray-100 rounded-lg p-4">
              <div className="w-16 h-3 bg-gray-100 rounded mb-4" />
              <div className="w-full h-10 bg-gray-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const renderQuizPreview = () => (
    <>
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-4">
          <h1 className="text-xl font-bold text-gray-900 m-0">
            {title || "Tanpa Judul"}
          </h1>
          <CategoryBadge type={category} />
        </div>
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
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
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

      <div className="space-y-5">
        {questions.length === 0 ? (
          <p className="text-neutral3 italic">Belum ada soal</p>
        ) : (
          questions.map((q, index) => {
            let component: React.ReactNode = null;
            switch (q.type as any) {
              case "single_choice":
              case "single":
                component = <SingleChoicePreview label={q.question || "Pertanyaan"} options={q.options} points={q.points || 0} correctAnswer={q.correctAnswer} />;
                break;
              case "multiple_choice":
              case "multiple":
                component = <MultipleChoicePreview label={q.question || "Pertanyaan"} options={q.options} points={q.points || 0} correctAnswer={q.correctAnswer} />;
                break;
              case "short_text":
              case "shorttext":
                component = <ShortTextPreview label={q.question || "Pertanyaan"} points={q.points || 0} correctAnswer={q.correctAnswer as string} index={index + 1} />;
                break;
              case "long_text":
              case "longtext":
                component = <LongTextPreview label={q.question || "Pertanyaan"} points={q.points || 0} />;
                break;
              case "number":
                component = <NumberPreview label={q.question || "Pertanyaan"} points={q.points || 0} correctAnswer={q.correctAnswer as string} index={index + 1} />;
                break;
              case "date":
                component = <DatePreview label={q.question || "Pertanyaan"} points={q.points || 0} />;
                break;
              case "file":
              case "file_upload":
                component = <FileUploadPreview />;
                break;
              case "rich_text":
              case "richtext":
                component = <RichTextPreview content={q.question} />;
                break;
              case "video":
                component = <VideoPreview src={q.question} />;
                break;
              case "image":
                component = <ImagePreview src={q.question} />;
                break;
              default:
                component = <div className="text-sm text-neutral3">Unknown type: {q.type}</div>;
            }

            const isQuizType = (type: string) =>
              ["single_choice", "single", "multiple_choice", "multiple"].includes(type);

            return (
              <div key={q.id || index} className={isQuizType(q.type as string) ? "" : "py-2"}>
                {isQuizType(q.type as string) ? (
                  component
                ) : (
                  <div className="flex-1">
                    {component}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </>
  );

  const renderTugasPreview = () => {
    // Get soal from saved data
    const savedData = localStorage.getItem(`saved_tugas_${itemId}`) || localStorage.getItem(`tugas_builder_${itemId}`);
    let soal = "";

    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        soal = parsed.soal || "";
      } catch { }
    }

    const formatDate = (dateStr: string) => {
      if (!dateStr) return "";
      const date = new Date(dateStr);
      const day = date.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      const time = date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false }).replace(":", ".");
      return `${day} · ${time}`;
    };

    return (
      <>
        {/* TASK HEADER - Reference Design */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-4">
            <h1 className="text-xl font-bold text-gray-900 m-0">
              {title || "Tanpa Judul"}
            </h1>
            <CategoryBadge type={category} />
          </div>
          {/* Date Pills - Outlined style */}
          <div className="flex flex-wrap gap-3">
            {startTime && (
              <span className="inline-flex items-center gap-2 text-sm text-gray-600 border border-gray-300 rounded-full px-4 py-2">
                <svg className="w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                Diberikan: {formatDate(startTime)}
              </span>
            )}
            {deadline && (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-amber-700 border border-amber-300 rounded-full px-4 py-2 bg-amber-50/50">
                <svg className="w-4 h-4 text-amber-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                Deadline: {formatDate(deadline)}
              </span>
            )}
          </div>
        </div>

        {/* SOAL CARD */}
        {soal && (
          <div className="bg-white rounded-xl border border-gray-200 p-5 mb-4">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-gray-400 mb-2">Soal</div>
            <p className="text-sm text-gray-800 leading-relaxed">{soal}</p>
          </div>
        )}

        {/* KOMPONEN INPUT / BLOCKS CARD */}
        {blocks.length > 0 && (
          <div className="space-y-3">
            {blocks.map((block, index) => {
              const isLocked = block.is_locked ?? true;
              let Component: React.ReactNode = null;
              switch (block.type as any) {
                case "file_upload":
                case "file":
                  if (isLocked) {
                    // Lampiran — seperti section-card + attachment-row
                    const fileConfig = block.content ? JSON.parse(block.content) : {};
                    const hasFile = fileConfig.uploadedFileName;
                    Component = (
                      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                        <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase mb-2.5 flex items-center gap-1.5">
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" /></svg>
                          Lampiran
                        </p>
                        {hasFile ? (
                          <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                            <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center flex-shrink-0">
                              <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                            </div>
                            <span className="flex-1 text-[13px] font-medium text-gray-800 truncate">{fileConfig.uploadedFileName}</span>
                            <a href={fileConfig.uploadedFileUrl || "#"}
                              target="_blank"
                              rel="noopener noreferrer" className="text-[13px] text-blue-600 font-medium flex items-center gap-1 hover:underline">
                              Lihat
                              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                                <polyline points="15 3 21 3 21 9" />
                                <line x1="10" y1="14" x2="21" y2="3" />
                              </svg>            </a>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                            <div className="w-8 h-8 bg-gray-200 rounded-md flex items-center justify-center flex-shrink-0">
                              <svg className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                            </div>
                            <span className="text-[13px] text-gray-400">Belum ada file ketentuan</span>
                          </div>
                        )}
                      </div>
                    );
                  } else {
                    // Upload jawaban mahasiswa — seperti section-card + upload-zone + points-badge
                    const fileInputId = `file-input-${block.id || index}`;
                    Component = (
                      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                        <div className="flex items-center mb-3">
                          <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
                            Upload jawaban
                          </p>
                          {(block.points !== undefined && block.points !== null) && (
                            <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
                              {block.points} poin
                            </span>
                          )}
                        </div>
                        <input type="file" id={fileInputId} className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) setUploadedFile(file); }} />
                        <label
                          htmlFor={fileInputId}
                          className="border-2 border-dashed border-gray-200 rounded-lg min-h-[100px] flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors"
                        >
                          <svg className="w-6 h-6 text-gray-400 mb-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" /></svg>
                          <p className="text-[13px] text-gray-500">Seret & Lepaskan file di sini</p>
                          <span className="text-[12px] text-gray-400">atau klik untuk memilih file</span>
                        </label>
                        {uploadedFile && (
                          <div className="mt-2 flex items-center gap-2 bg-gray-50  rounded-lg px-3 py-2">
                            <svg className="w-7 h-7 text-blue-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                            <span className="text-[13px] text-gray-700 truncate flex-1">{uploadedFile.name}</span>
                            <button type="button" onClick={() => setUploadedFile(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  }
                  break;

                case "longtext":
                case "long_text":
                  if (isLocked) {
                    // Penugasan/instruksi — seperti section-card biasa
                    Component = (
                      <div className="border-l-4 border-blue-500 bg-white pl-4 pr-4 py-3 rounded-r-lg">
                        <p className="text-[11px] font-semibold tracking-widest text-blue-500 uppercase mb-1.5 m-0">
                          Penugasan
                        </p>
                        <p className="text-[14px] text-gray-800 leading-relaxed m-0 whitespace-pre-wrap">{block.content || "Tidak ada instruksi"}</p>
                      </div>
                    );
                  } else {
                    // Textarea jawaban — seperti section-card + textarea + points-badge
                    Component = (
                      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                        <div className="flex items-center mb-3">
                          <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                            Jawaban
                          </p>
                          {(block.points !== undefined && block.points !== null) && (
                            <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
                              {block.points} poin
                            </span>
                          )}
                        </div>
                        <textarea
                          rows={4}
                          placeholder="Ketik jawaban di sini..."
                          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[14px] text-gray-800 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 resize-y bg-gray-50"
                        />
                      </div>
                    );
                  }
                  break;
                case "rich_text":
                case "richtext":
                  Component = <RichTextPreview content={block.content} />;
                  break;
                case "image":
                  Component = <ImagePreview src={block.content} />;
                  break;
                case "video":
                  Component = <VideoPreview src={block.content} />;
                  break;
                default:
                  Component = <div className="text-sm text-gray-400">Unknown: {block.type}</div>;
              }
              return (
                <div key={block.id || index}>
                  {Component}
                </div>
              );
            })}
          </div>
        )}
      </>
    );
  };

  const renderArticlePreview = () => (
    <div className="space-y-8">
      {blocks.length === 0 ? (
        <p className="text-neutral3 italic">Belum ada konten</p>
      ) : (
        blocks.map((block, index) => {
          let Component: React.ReactNode = null;
          switch (block.type as any) {
            case "rich_text":
            case "richtext":
              Component = <RichTextPreview content={block.content} />;
              break;
            case "image":
              Component = <ImagePreview src={block.content} />;
              break;
            case "video":
              Component = <VideoPreview src={block.content} />;
              break;
            case "file_upload":
            case "file":
              Component = <FileUploadPreview />;
              break;
            default:
              Component = <div className="text-sm text-neutral3">Unknown: {block.type}</div>;
          }
          return (
            <div key={block.id || index} className="py-2">
              {Component}
            </div>
          );
        })
      )}
    </div>
  );

  const renderPreview = () => {
    switch (category) {
      case "quiz":
        return renderQuizPreview();
      case "tugas":
        return renderTugasPreview();
      case "article":
      default:
        return renderArticlePreview();
    }
  };

  return (
    <div className="w-full px-4">
      {/* Back Button */}
      <div className="mb-4">
        <button
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Kembali ke Form Builder
        </button>
      </div>
      {renderPreview()}
    </div>
  );
}