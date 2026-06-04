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
    <div className="bg-white rounded-xl border border-neutral4 p-6">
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
    <div className="bg-white rounded-xl border border-neutral4 p-6">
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

function ShortTextPreview({ label, points = 0 }: { label: string; points?: number }) {
  return (
    <div className="bg-white rounded-xl border border-neutral4 p-6">
      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-base font-medium text-neutral1">{label || "Pertanyaan"}</span>
        <span className="text-xs text-neutral3">· {points} poin</span>
      </div>
      <input
        type="text"
        placeholder="Ketik jawaban singkat..."
        className="w-full border border-neutral4 rounded-lg px-4 py-3 text-base outline-none focus:border-primary1 transition-colors bg-white"
        disabled
      />
    </div>
  );
}

function LongTextPreview({ label, points = 0 }: { label: string; points?: number }) {
  return (
    <div className="bg-white rounded-xl border border-neutral4 p-6">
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

function NumberPreview({ label, points = 0 }: { label: string; points?: number }) {
  return (
    <div className="bg-white rounded-xl border border-neutral4 p-6">
      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-base font-medium text-neutral1">{label || "Pertanyaan"}</span>
        <span className="text-xs text-neutral3">· {points} poin</span>
      </div>
      <input
        type="number"
        placeholder="0"
        className="w-full border border-neutral4 rounded-lg px-4 py-3 text-base outline-none focus:border-primary1 transition-colors bg-white"
        disabled
      />
    </div>
  );
}

function DatePreview({ label, points = 0 }: { label: string; points?: number }) {
  return (
    <div className="bg-white rounded-xl border border-neutral4 p-6">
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
      <p className="text-sm font-medium text-neutral1 mb-1">Drag & drop file di sini</p>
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
        } catch {}
      }
    } else if (category === "tugas") {
      const tugasData =
        localStorage.getItem(`tugas_builder_${itemId}`) ||
        localStorage.getItem(`assignment_builder_${itemId}`) ||
        localStorage.getItem(`tugas_builder_${courseId}`) ||
        localStorage.getItem(`assignment_builder_${courseId}`);
      if (tugasData) {
        try {
          const parsed = JSON.parse(tugasData);
          const loadedBlocks = parsed.blocks || (Array.isArray(parsed) ? parsed : []);
          setBlocks(Array.isArray(loadedBlocks) ? loadedBlocks : []);
        } catch {}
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
        } catch {}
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
              component = <ShortTextPreview label={q.question || "Pertanyaan"} points={q.points || 0} />;
              break;
            case "long_text":
            case "longtext":
              component = <LongTextPreview label={q.question || "Pertanyaan"} points={q.points || 0} />;
              break;
            case "number":
              component = <NumberPreview label={q.question || "Pertanyaan"} points={q.points || 0} />;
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
                <div className="flex items-start gap-3">
                  <span className="text-sm font-medium text-neutral2 mt-0.5 flex-shrink-0">{index + 1}.</span>
                  <div className="flex-1">
                    {component}
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );

  const renderTugasPreview = () => (
    <div className="space-y-4">
      {blocks.length === 0 ? (
        <p className="text-neutral3 italic">Belum ada komponen</p>
      ) : (
        blocks.map((block, index) => {
          let Component: React.ReactNode = null;
          switch (block.type as any) {
            case "file_upload":
            case "file":
              Component = <TugasFileUpload label={block.uploadInstruction} />;
              break;
            case "longtext":
              Component = (
                <div className="border border-gray-200 rounded-lg p-3 bg-neutral5">
                  <p className="text-sm text-neutral3">{block.content || "Tidak ada instruksi"}</p>
                </div>
              );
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
    <div className="max-w-6xl mx-auto px-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={handleBack}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </button>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-semibold text-neutral1">{title || "Preview"}</h1>
          <CategoryBadge type={category} />
        </div>
      </div>

      {/* Content */}
      <div className="w-full">
        {renderPreview()}
      </div>
    </div>
  );
}