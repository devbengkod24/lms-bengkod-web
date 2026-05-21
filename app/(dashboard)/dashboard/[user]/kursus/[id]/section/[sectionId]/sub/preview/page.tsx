"use client";
import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import {
  initMockData,
  getMockQuizData,
  getMockArticleData,
  getMockTugasData,
  QuizQuestion,
  ArticleBlock,
} from "@/services/mockFormService";

type CategoryType = "article" | "tugas" | "quiz";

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
function SingleChoicePreview({ label }: { label: string }) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-neutral1">{label || "Pertanyaan"}</p>
      <div className="space-y-2 pl-0">
        {[1, 2, 3, 4].map((i) => (
          <label key={i} className="flex items-center gap-3 cursor-pointer group">
            <div className="w-5 h-5 rounded-full border-2 border-gray-200 group-hover:border-primary1 transition-colors flex-shrink-0" />
            <span className="text-sm text-neutral1">Opsi {String.fromCharCode(64 + i)}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function MultipleChoicePreview({ label }: { label: string }) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-neutral1">{label || "Pertanyaan"}</p>
      <div className="space-y-2 pl-0">
        {[1, 2, 3, 4].map((i) => (
          <label key={i} className="flex items-center gap-3 cursor-pointer group">
            <div className="w-5 h-5 rounded border-2 border-gray-200 group-hover:border-primary1 transition-colors flex-shrink-0" />
            <span className="text-sm text-neutral1">Opsi {String.fromCharCode(64 + i)}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function ShortTextPreview({ label }: { label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label || "Pertanyaan"}</p>
      <input
        type="text"
        placeholder="Jawaban singkat..."
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-neutral1 bg-white placeholder-neutral3/50 outline-none focus:border-primary1 transition-colors"
        disabled
      />
    </div>
  );
}

function LongTextPreview({ label }: { label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label || "Pertanyaan"}</p>
      <textarea
        placeholder="Jawaban panjang..."
        rows={4}
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-neutral1 bg-white placeholder-neutral3/50 outline-none focus:border-primary1 transition-colors resize-none"
        disabled
      />
    </div>
  );
}

function NumberPreview({ label }: { label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label || "Pertanyaan"}</p>
      <input
        type="number"
        placeholder="0"
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-neutral1 bg-white placeholder-neutral3/50 outline-none focus:border-primary1 transition-colors"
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
  return <img src={src} alt="" className="max-w-full rounded-lg border border-gray-200" />;
}

function VideoPreview({ src }: { src?: string }) {
  const isYoutube = src?.includes("youtube.com") || src?.includes("youtu.be");
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      {src ? (
        isYoutube ? (
          <iframe src={src.replace("watch?v=", "embed/").replace("youtu.be/", "www.youtube.com/embed/")} className="w-full h-48" allowFullScreen />
        ) : (
          <video src={src} controls className="w-full" />
        )
      ) : (
        <div className="h-40 flex items-center justify-center bg-neutral5">
          <svg className="w-12 h-12 text-neutral3" fill="currentColor" viewBox="0 0 24 24">
            <polygon points="5 3 19 12 5 21 5 3" />
          </svg>
        </div>
      )}
    </div>
  );
}

function RichTextPreview({ content }: { content?: string }) {
  return (
    <div className="prose prose-sm max-w-none">
      {content ? (
        <div dangerouslySetInnerHTML={{ __html: content }} />
      ) : (
        <p className="text-sm text-neutral3 italic">Konten rich text...</p>
      )}
    </div>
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

  const category = (searchParams.get("category") as CategoryType) || "article";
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
    initMockData();

    if (!itemId) {
      setLoading(false);
      return;
    }

    const savedTitle = localStorage.getItem(`saved_title_${itemId}`) || itemName;
    setTitle(savedTitle);

    if (category === "quiz") {
      const mockData = getMockQuizData(itemId);
      if (mockData?.questions) {
        setQuestions(mockData.questions);
      } else {
        const quizDataByItem = localStorage.getItem(`quiz_builder_${itemId}`);
        const quizDataByCourse = localStorage.getItem(`quiz_builder_${courseId}`);
        const quizData = quizDataByItem || quizDataByCourse;
        if (quizData) {
          try {
            const parsed = JSON.parse(quizData);
            setQuestions(parsed.questions || parsed || []);
          } catch {}
        }
      }
    } else if (category === "tugas") {
      const mockData = getMockTugasData(itemId);
      if (mockData?.blocks) {
        setBlocks(mockData.blocks);
      } else {
        const tugasDataByItem = localStorage.getItem(`tugas_builder_${itemId}`);
        const tugasDataByCourse = localStorage.getItem(`tugas_builder_${courseId}`);
        const tugasData = tugasDataByItem || tugasDataByCourse;
        if (tugasData) {
          try {
            const parsed = JSON.parse(tugasData);
            setBlocks(parsed.blocks || parsed || []);
          } catch {}
        }
      }
    } else {
      const mockData = getMockArticleData(itemId);
      if (mockData?.blocks) {
        setBlocks(mockData.blocks);
      } else {
        const blocksDataByItem = localStorage.getItem(`article_builder_${itemId}`);
        const blocksDataByCourse = localStorage.getItem(`article_builder_${courseId}`);
        const blocksData = blocksDataByItem || blocksDataByCourse;
        if (blocksData) {
          try {
            const parsed = JSON.parse(blocksData);
            setBlocks(parsed.blocks || parsed || []);
          } catch {}
        }
      }
    }
    setLoading(false);
  }, [itemId, category, itemName]);

  const getBackUrl = () => {
    return `/dashboard/${userRole}/kursus/${courseId}/section/${sectionId}/sub/form-builder?itemId=${itemId}&category=${category}&courseId=${courseId}&sectionId=${sectionId}`;
  };

  const handleBack = () => router.push(getBackUrl());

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
          let Component: React.ReactNode = null;
          switch (q.type) {
            case "single_choice":
              Component = <SingleChoicePreview label={q.question || "Pertanyaan"} />;
              break;
            case "multiple_choice":
              Component = <MultipleChoicePreview label={q.question || "Pertanyaan"} />;
              break;
            case "short_text":
              Component = <ShortTextPreview label={q.question || "Pertanyaan"} />;
              break;
            case "long_text":
              Component = <LongTextPreview label={q.question || "Pertanyaan"} />;
              break;
            case "number":
              Component = <NumberPreview label={q.question || "Pertanyaan"} />;
              break;
            default:
              Component = <div className="text-sm text-neutral3">Unknown type: {q.type}</div>;
          }
          return (
            <div key={q.id || index} className="flex items-start gap-3">
              <span className="text-sm font-medium text-neutral2 mt-0.5 flex-shrink-0">{index + 1}.</span>
              <div className="flex-1 border border-gray-100 rounded-lg p-4 bg-white">
                {Component}
              </div>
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
          switch (block.type) {
            case "file_upload":
              Component = <TugasFileUpload label={block.uploadInstruction || block.label} />;
              break;
            case "long_text":
              Component = (
                <div className="border border-gray-200 rounded-lg p-3 bg-neutral5">
                  <p className="text-sm text-neutral3">{block.content || "Tidak ada instruksi"}</p>
                </div>
              );
              break;
            case "rich_text":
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
            <div key={block.id || index} className="border border-gray-100 rounded-lg p-4 bg-white">
              {Component}
            </div>
          );
        })
      )}
    </div>
  );

  const renderArticlePreview = () => (
    <div className="space-y-4">
      {blocks.length === 0 ? (
        <p className="text-neutral3 italic">Belum ada konten</p>
      ) : (
        blocks.map((block, index) => {
          let Component: React.ReactNode = null;
          switch (block.type) {
            case "rich_text":
              Component = <RichTextPreview content={block.content} />;
              break;
            case "image":
              Component = <ImagePreview src={block.content} />;
              break;
            case "video":
              Component = <VideoPreview src={block.content} />;
              break;
            case "file_upload":
              Component = <FileUploadPreview />;
              break;
            default:
              Component = <div className="text-sm text-neutral3">Unknown: {block.type}</div>;
          }
          return (
            <div key={block.id || index} className="border border-gray-100 rounded-lg p-4 bg-white">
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
    <div className="px-4 py-5">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={handleBack}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </button>
        <div>
          <h1 className="text-xl font-semibold text-neutral1">{title || "Preview"}</h1>
          <div className="flex items-center gap-2 text-sm text-neutral3">
            <span>Dashboard</span>
            <span>/</span>
            <span>Kursus</span>
            <span>/</span>
            <span>Section</span>
            <span>/</span>
            <span className="text-neutral2">{title || "Preview"}</span>
          </div>
        </div>
      </div>

      <hr className="border-gray-100 mb-4" />

      {/* Badge */}
      <div className="flex items-center gap-2 mb-6">
        <CategoryBadge type={category} />
        <span className="text-sm text-neutral3">Preview Mode - Tampilan siswa</span>
      </div>

      {/* Content */}
      <div>
        {renderPreview()}
      </div>

      {/* Submit Button */}
      <div className="mt-8 pt-6 border-t border-gray-100">
        <button
          disabled
          className="w-full py-3 bg-primary1 text-white rounded-lg font-medium opacity-50 cursor-not-allowed"
        >
          Submit
        </button>
      </div>
    </div>
  );
}