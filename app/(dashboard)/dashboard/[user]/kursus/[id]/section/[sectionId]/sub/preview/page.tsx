"use client";
import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import {
  initMockData,
  getMockQuizData,
  getMockArticleData,
  getMockTugasData,
  QuizFormData,
  ArticleFormData,
  QuizQuestion,
  ArticleBlock,
} from "@/services/mockFormService";

type CategoryType = "article" | "tugas" | "quiz";

const CategoryBadge = ({ type }: { type: CategoryType }) => {
  const config: Record<CategoryType, { label: string; bg: string; text: string }> = {
    article: { label: "ARTIKEL", bg: "bg-blue-100", text: "text-blue-700" },
    tugas: { label: "TUGAS", bg: "bg-green-100", text: "text-green-700" },
    quiz: { label: "QUIZ", bg: "bg-purple-100", text: "text-purple-700" },
  };
  const { label, bg, text } = config[type] ?? config.article;
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${bg} ${text}`}>
      {label}
    </span>
  );
};

// ==================== QUESTION PREVIEW COMPONENTS ====================
function SingleChoicePreview({ label, options }: { label: string; options?: { id: string; text: string }[] }) {
  const optionList = options?.length ? options : [
    { id: "1", text: "Opsi A" },
    { id: "2", text: "Opsi B" },
    { id: "3", text: "Opsi C" },
    { id: "4", text: "Opsi D" },
  ];
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-neutral1">{label || "Pertanyaan"}</p>
      <div className="space-y-2 pl-0">
        {optionList.map((opt, i) => (
          <label key={opt.id || i} className="flex items-center gap-3 cursor-pointer group">
            <div className="w-5 h-5 rounded-full border-2 border-gray-200 group-hover:border-primary1 transition-colors flex-shrink-0" />
            <span className="text-sm text-neutral1">{opt.text || `Opsi ${String.fromCharCode(64 + i + 1)}`}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function MultipleChoicePreview({ label, options }: { label: string; options?: { id: string; text: string }[] }) {
  const optionList = options?.length ? options : [
    { id: "1", text: "Opsi A" },
    { id: "2", text: "Opsi B" },
    { id: "3", text: "Opsi C" },
    { id: "4", text: "Opsi D" },
  ];
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-neutral1">{label || "Pertanyaan"}</p>
      <div className="space-y-2 pl-0">
        {optionList.map((opt, i) => (
          <label key={opt.id || i} className="flex items-center gap-3 cursor-pointer group">
            <div className="w-5 h-5 rounded border-2 border-gray-200 group-hover:border-primary1 transition-colors flex-shrink-0" />
            <span className="text-sm text-neutral1">{opt.text || `Opsi ${String.fromCharCode(64 + i + 1)}`}</span>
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

// ==================== ARTICLE PREVIEW COMPONENTS ====================
function ImagePreview({ label, content }: { label: string; content?: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label}</p>
      {content ? (
        <img src={content} alt={label} className="max-w-full rounded-lg border border-gray-200" />
      ) : (
        <div className="border-2 border-dashed border-gray-200 rounded-lg min-h-[120px] flex flex-col items-center justify-center bg-neutral5">
          <svg className="w-10 h-10 text-neutral3 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          <span className="text-sm text-neutral3">Gambar</span>
        </div>
      )}
    </div>
  );
}

function VideoPreview({ label, content }: { label: string; content?: string }) {
  const isYoutube = content?.includes("youtube.com") || content?.includes("youtu.be");
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label}</p>
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        {content ? (
          isYoutube ? (
            <iframe
              title={label}
              src={content.replace("watch?v=", "embed/").replace("youtu.be/", "www.youtube.com/embed/")}
              className="w-full h-48"
              allowFullScreen
            />
          ) : (
            <video src={content} controls className="w-full" />
          )
        ) : (
          <div className="h-40 flex items-center justify-center bg-neutral5">
            <svg className="w-12 h-12 text-neutral3" fill="currentColor" viewBox="0 0 24 24">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}

function RichTextPreview({ label, content }: { label: string; content?: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label}</p>
      <div className="border border-gray-200 rounded-lg p-4 bg-white min-h-[100px] prose prose-sm max-w-none">
        {content ? (
          <div dangerouslySetInnerHTML={{ __html: content }} />
        ) : (
          <p className="text-sm text-neutral3 italic">Konten rich text...</p>
        )}
      </div>
    </div>
  );
}

function FileUploadPreview({ label }: { label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label}</p>
      <div className="border-2 border-dashed border-gray-200 rounded-lg min-h-[120px] flex flex-col items-center justify-center bg-neutral5">
        <svg className="w-10 h-10 text-neutral3 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        <p className="text-sm text-neutral3">Upload file</p>
      </div>
    </div>
  );
}

function TugasFileUpload({ label }: { label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label || "Upload File"}</p>
      <div className="border-2 border-dashed border-gray-200 rounded-lg min-h-[120px] flex flex-col items-center justify-center bg-neutral5">
        <svg className="w-10 h-10 text-neutral3 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        <p className="text-sm font-medium text-neutral1 mb-1">Drag & drop file di sini</p>
        <p className="text-xs text-neutral3">atau klik untuk memilih file</p>
      </div>
    </div>
  );
}

// ==================== MAIN PREVIEW PAGE ====================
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
    // Initialize mock data on first load
    initMockData();

    if (!itemId) {
      setLoading(false);
      return;
    }

    console.log("[Preview] Loading item:", itemId, "category:", category);

    // Set title
    const savedTitle = localStorage.getItem(`saved_title_${itemId}`) || itemName;
    setTitle(savedTitle);

    if (category === "quiz") {
      // Try mock service first
      const mockData = getMockQuizData(itemId);
      if (mockData?.questions) {
        setQuestions(mockData.questions);
      } else {
        // Fallback to localStorage
        const quizDataByItem = localStorage.getItem(`quiz_builder_${itemId}`);
        const quizDataByCourse = localStorage.getItem(`quiz_builder_${courseId}`);
        const quizData = quizDataByItem || quizDataByCourse;
        if (quizData) {
          try {
            const parsed = JSON.parse(quizData);
            setQuestions(parsed.questions || parsed || []);
          } catch (e) {
            console.error("Failed to parse quiz:", e);
          }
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
          } catch (e) {
            console.error("Failed to parse tugas:", e);
          }
        }
      }
    } else {
      // article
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
          } catch (e) {
            console.error("Failed to parse article:", e);
          }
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
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="h-8 bg-gray-100 rounded animate-pulse mb-4 w-1/3" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-lg animate-pulse" />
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
              Component = <SingleChoicePreview label={q.question || "Pertanyaan"} options={q.options} />;
              break;
            case "multiple_choice":
              Component = <MultipleChoicePreview label={q.question || "Pertanyaan"} options={q.options} />;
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
              <div className="flex-1 bg-white border border-gray-100 rounded-lg p-4 shadow-sm">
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
              Component = <TugasFileUpload label={block.uploadInstruction || block.label || "Upload File"} />;
              break;
            case "long_text":
              Component = (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-neutral1">Instruksi</p>
                  <div className="border border-gray-200 rounded-lg p-3 bg-neutral5 min-h-[80px]">
                    <p className="text-sm text-neutral3">{block.content || "Tidak ada instruksi"}</p>
                  </div>
                </div>
              );
              break;
            case "rich_text":
              Component = <RichTextPreview label="Teks" content={block.content} />;
              break;
            case "image":
              Component = <ImagePreview label="Gambar" content={block.content} />;
              break;
            case "video":
              Component = <VideoPreview label="Video" content={block.content} />;
              break;
            default:
              Component = <div className="text-sm text-neutral3">Unknown: {block.type}</div>;
          }
          return (
            <div key={block.id || index} className="bg-white border border-gray-100 rounded-lg p-4 shadow-sm">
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
              Component = <RichTextPreview label="Teks Artikel" content={block.content} />;
              break;
            case "image":
              Component = <ImagePreview label="Gambar" content={block.content} />;
              break;
            case "video":
              Component = <VideoPreview label="Video" content={block.content} />;
              break;
            case "file_upload":
              Component = <FileUploadPreview label={block.uploadInstruction || "Upload File"} />;
              break;
            default:
              Component = <div className="text-sm text-neutral3">Unknown: {block.type}</div>;
          }
          return (
            <div key={block.id || index} className="bg-white border border-gray-100 rounded-lg p-4 shadow-sm">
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
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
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
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-semibold text-neutral1">{title || "Preview"}</h1>
                <CategoryBadge type={category} />
              </div>
              {/* Breadcrumb */}
              <div className="flex items-center gap-2 text-sm text-neutral3 mt-0.5">
                <span>Dashboard</span>
                <span>/</span>
                <span>Kursus</span>
                <span>/</span>
                <span>Section</span>
                <span>/</span>
                <span>Sub Section</span>
                <span>/</span>
                <span className="text-neutral2">{title}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Preview Mode Banner */}
      <div className="bg-blue-50 border-b border-blue-100">
        <div className="max-w-3xl mx-auto px-4 py-2 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" height="16" width="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <span className="text-sm font-medium text-blue-700">Preview Mode - Tampilan siswa</span>
        </div>
      </div>

      {/* Preview Content */}
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="bg-neutral5 rounded-xl p-6">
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
    </div>
  );
}