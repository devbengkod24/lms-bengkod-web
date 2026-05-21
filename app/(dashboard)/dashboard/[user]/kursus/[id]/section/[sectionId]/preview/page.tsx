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
  TugasFormData,
  QuestionOption,
  QuizQuestion,
  ArticleBlock,
} from "@/services/mockFormService";

type CategoryType = "article" | "tugas" | "quiz";

// ==================== CATEGORY BADGE ====================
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

// ==================== QUIZ PREVIEW COMPONENTS ====================
function SingleChoicePreview({ label, options }: { label: string; options?: QuestionOption[] }) {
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

function MultipleChoicePreview({ label, options }: { label: string; options?: QuestionOption[] }) {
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

// ==================== ARTIKEL PREVIEW COMPONENTS ====================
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

// ==================== TUGAS PREVIEW COMPONENTS ====================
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

// ==================== TYPES ====================
interface SubSection {
  id: number;
  name: string;
  category: CategoryType | null;
  sort_order: number;
  items: ContentItem[];
}

interface ContentItem {
  id: number;
  title: string;
  type: CategoryType;
  sort_order: number;
}

interface Section {
  id: number;
  name: string;
  sort_order: number;
  subSections: SubSection[];
}

// ==================== MAIN PREVIEW PAGE ====================
export default function SectionPreviewPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const courseId = searchParams.get("courseId") || "";
  const sectionId = searchParams.get("sectionId") || "";
  const userRole = searchParams.get("userRole") || "admin";

  const [section, setSection] = useState<Section | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize mock data on first load
    initMockData();

    if (!sectionId || !courseId) {
      setLoading(false);
      return;
    }

    // Load section list from localStorage
    const stored = localStorage.getItem(`section_list_${courseId}`);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        const sections: Section[] = parsed.sections || [];
        const found = sections.find((s) => String(s.id) === String(sectionId));
        if (found) {
          setSection(found);
        }
      } catch (e) {
        console.error("Failed to parse section data:", e);
      }
    }
    setLoading(false);
  }, [sectionId, courseId]);

  const handleBack = () => {
    router.push(`/dashboard/${userRole}/kursus/${courseId}/section`);
  };

  // ==================== RENDER QUESTION ====================
  const renderQuestion = (q: QuizQuestion, index: number) => {
    let Component: React.ReactNode = null;
    switch (q.type) {
      case "single_choice":
        Component = <SingleChoicePreview label={q.question} options={q.options} />;
        break;
      case "multiple_choice":
        Component = <MultipleChoicePreview label={q.question} options={q.options} />;
        break;
      case "short_text":
        Component = <ShortTextPreview label={q.question} />;
        break;
      case "long_text":
        Component = <LongTextPreview label={q.question} />;
        break;
      case "number":
        Component = <NumberPreview label={q.question} />;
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
  };

  // ==================== RENDER BLOCK ====================
  const renderBlock = (block: ArticleBlock, index: number, category: CategoryType) => {
    let Component: React.ReactNode = null;
    switch (block.type) {
      case "rich_text":
        Component = <RichTextPreview label="Teks" content={block.content} />;
        break;
      case "image":
        Component = <ImagePreview label="Gambar" content={block.content} />;
        break;
      case "video":
        Component = <VideoPreview label="Video" content={block.content} />;
        break;
      case "file_upload":
        if (category === "tugas") {
          Component = <TugasFileUpload label={block.uploadInstruction || "Upload File"} />;
        } else {
          Component = <FileUploadPreview label={block.uploadInstruction || "Upload File"} />;
        }
        break;
      default:
        Component = <div className="text-sm text-neutral3">Unknown: {block.type}</div>;
    }
    return (
      <div key={block.id || index} className="bg-white border border-gray-100 rounded-lg p-4 shadow-sm">
        {Component}
      </div>
    );
  };

  // ==================== RENDER CONTENT ITEM ====================
  const renderContentItem = (item: ContentItem) => {
    // Try to get data from localStorage first (form builder data)
    let quizData: QuizFormData | null = null;
    let articleData: ArticleFormData | null = null;
    let tugasData: TugasFormData | null = null;

    if (item.type === "quiz") {
      quizData = getMockQuizData(String(item.id));
      // Also check localStorage directly
      const localQuiz = localStorage.getItem(`quiz_builder_${item.id}`);
      if (localQuiz) {
        try {
          const parsed = JSON.parse(localQuiz);
          quizData = { id: String(item.id), title: item.title, type: "QUIZ", questions: parsed };
        } catch {}
      }
    } else if (item.type === "article") {
      articleData = getMockArticleData(String(item.id));
      const localArticle = localStorage.getItem(`article_builder_${item.id}`);
      if (localArticle) {
        try {
          const parsed = JSON.parse(localArticle);
          articleData = { id: String(item.id), title: item.title, type: "ARTIKEL", blocks: parsed };
        } catch {}
      }
    } else if (item.type === "tugas") {
      tugasData = getMockTugasData(String(item.id));
      const localTugas = localStorage.getItem(`tugas_builder_${item.id}`);
      if (localTugas) {
        try {
          const parsed = JSON.parse(localTugas);
          tugasData = { id: String(item.id), title: item.title, type: "TUGAS", blocks: parsed.blocks || parsed };
        } catch {}
      }
    }

    if (item.type === "quiz") {
      const questions = quizData?.questions || [];
      return (
        <div key={item.id} className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <h3 className="text-lg font-semibold text-neutral1">{item.title}</h3>
            <CategoryBadge type="quiz" />
          </div>
          <div className="space-y-5">
            {questions.length === 0 ? (
              <p className="text-neutral3 italic">Belum ada soal</p>
            ) : (
              questions.map((q, i) => renderQuestion(q, i))
            )}
          </div>
        </div>
      );
    }

    if (item.type === "tugas") {
      const blocks = tugasData?.blocks || [];
      return (
        <div key={item.id} className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <h3 className="text-lg font-semibold text-neutral1">{item.title}</h3>
            <CategoryBadge type="tugas" />
          </div>
          <div className="space-y-4">
            {blocks.length === 0 ? (
              <p className="text-neutral3 italic">Belum ada komponen</p>
            ) : (
              blocks.map((block, i) => renderBlock(block, i, "tugas"))
            )}
          </div>
        </div>
      );
    }

    // Article
    const blocks = articleData?.blocks || [];
    return (
      <div key={item.id} className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <h3 className="text-lg font-semibold text-neutral1">{item.title}</h3>
          <CategoryBadge type="article" />
        </div>
        <div className="space-y-4">
          {blocks.length === 0 ? (
            <p className="text-neutral3 italic">Belum ada konten</p>
          ) : (
            blocks.map((block, i) => renderBlock(block, i, "article"))
          )}
        </div>
      </div>
    );
  };

  // ==================== RENDER SUB SECTION ====================
  const renderSubSection = (subSection: SubSection) => {
    if (!subSection.items || subSection.items.length === 0) {
      return null;
    }
    return (
      <div key={subSection.id} className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <h2 className="text-xl font-semibold text-neutral1">{subSection.name}</h2>
          {subSection.category && <CategoryBadge type={subSection.category} />}
        </div>
        <div className="space-y-6">
          {subSection.items.map((item) => renderContentItem(item))}
        </div>
      </div>
    );
  };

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

  if (!section) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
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
          <h1 className="text-xl font-semibold text-neutral1">Section Preview</h1>
        </div>
        <p className="text-neutral3 italic">Section tidak ditemukan</p>
      </div>
    );
  }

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
                <h1 className="text-xl font-semibold text-neutral1">{section.name}</h1>
              </div>
              {/* Breadcrumb */}
              <div className="flex items-center gap-2 text-sm text-neutral3 mt-0.5">
                <span>Dashboard</span>
                <span>/</span>
                <span>Kursus</span>
                <span>/</span>
                <span>Section</span>
                <span>/</span>
                <span className="text-neutral2">{section.name}</span>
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

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-6">
        {(!section.subSections || section.subSections.length === 0) ? (
          <p className="text-neutral3 italic">Belum ada sub section</p>
        ) : (
          section.subSections.map((sub) => renderSubSection(sub))
        )}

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