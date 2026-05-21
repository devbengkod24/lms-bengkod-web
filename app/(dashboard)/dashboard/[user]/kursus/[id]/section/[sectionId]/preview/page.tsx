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

// ==================== ARTICLE COMPONENTS ====================
function ArticleImage({ src }: { src?: string }) {
  if (!src) {
    return (
      <div className="w-full border-2 border-dashed border-gray-200 rounded-xl min-h-[150px] flex flex-col items-center justify-center bg-gray-50">
        <svg className="w-10 h-10 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        <span className="text-sm text-gray-400">Gambar</span>
      </div>
    );
  }
  return <img src={src} alt="" className="w-full rounded-xl border border-gray-200" />;
}

function ArticleVideo({ src }: { src?: string }) {
  if (!src) {
    return (
      <div className="w-full border-2 border-dashed border-gray-200 rounded-xl min-h-[150px] flex items-center justify-center bg-gray-50">
        <svg className="w-10 h-10 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
      </div>
    );
  }
  const isYoutube = src.includes("youtube.com") || src.includes("youtu.be");
  return (
    <div className="w-full rounded-xl overflow-hidden border border-gray-200">
      {isYoutube ? (
        <iframe src={src.replace("watch?v=", "embed/").replace("youtu.be/", "www.youtube.com/embed/")} className="w-full h-48" allowFullScreen />
      ) : (
        <video src={src} controls className="w-full" />
      )}
    </div>
  );
}

function ArticleRichText({ content }: { content?: string }) {
  if (!content) return null;
  return (
    <div className="prose prose-base max-w-none">
      <div dangerouslySetInnerHTML={{ __html: content }} />
    </div>
  );
}

function ArticleFileUpload() {
  return (
    <div className="border-2 border-dashed border-gray-200 rounded-xl min-h-[80px] flex flex-col items-center justify-center bg-gray-50">
      <svg className="w-8 h-8 text-gray-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
      <p className="text-xs text-gray-500">Upload file</p>
    </div>
  );
}

// ==================== QUIZ COMPONENTS ====================
function QuizOptionCard({ letter, text, selected }: { letter: string; text: string; selected: boolean }) {
  return (
    <div className={`flex items-center gap-3 p-3 border-2 rounded-xl transition-all ${selected ? "border-blue-500 bg-blue-50 font-medium" : "border-gray-200 bg-gray-50"}`}>
      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${selected ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-600"}`}>
        {letter}
      </div>
      <span className="text-sm text-gray-700">{text}</span>
    </div>
  );
}

function SingleChoiceDisplay({ options }: { options?: { id: string; text: string }[] }) {
  const optionList = options?.length ? options : [
    { id: "1", text: "Opsi A" },
    { id: "2", text: "Opsi B" },
    { id: "3", text: "Opsi C" },
    { id: "4", text: "Opsi D" },
  ];
  const letters = ["A", "B", "C", "D", "E", "F"];
  return (
    <div className="space-y-2">
      {optionList.map((opt, i) => (
        <QuizOptionCard key={opt.id || i} letter={letters[i]} text={opt.text || `Opsi ${letters[i]}`} selected={false} />
      ))}
    </div>
  );
}

function MultipleChoiceDisplay({ options }: { options?: { id: string; text: string }[] }) {
  const optionList = options?.length ? options : [
    { id: "1", text: "Opsi A" },
    { id: "2", text: "Opsi B" },
    { id: "3", text: "Opsi C" },
    { id: "4", text: "Opsi D" },
  ];
  const letters = ["A", "B", "C", "D", "E", "F"];
  return (
    <div className="space-y-2">
      {optionList.map((opt, i) => (
        <QuizOptionCard key={opt.id || i} letter={letters[i]} text={opt.text || `Opsi ${letters[i]}`} selected={false} />
      ))}
    </div>
  );
}

function ShortTextDisplay() {
  return <input type="text" placeholder="Jawaban singkat..." className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50" disabled />;
}

function LongTextDisplay() {
  return <textarea rows={3} placeholder="Jawaban panjang..." className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50 resize-none" disabled />;
}

function NumberDisplay() {
  return <input type="number" placeholder="0" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50" disabled />;
}

function QuizQuestionDisplay({ question, index }: { question: QuizQuestion; index: number }) {
  const typeLabels: Record<string, string> = {
    single_choice: "Pilihan Ganda",
    multiple_choice: "Checkbox",
    short_text: "Jawaban Singkat",
    long_text: "Essay",
    number: "Angka",
  };

  let AnswerComponent: React.ReactNode = null;
  switch (question.type) {
    case "single_choice":
      AnswerComponent = <SingleChoiceDisplay options={question.options} />;
      break;
    case "multiple_choice":
      AnswerComponent = <MultipleChoiceDisplay options={question.options} />;
      break;
    case "short_text":
      AnswerComponent = <ShortTextDisplay />;
      break;
    case "long_text":
      AnswerComponent = <LongTextDisplay />;
      break;
    case "number":
      AnswerComponent = <NumberDisplay />;
      break;
    default:
      AnswerComponent = <div className="text-sm text-gray-400">Unknown type</div>;
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {/* Card Header */}
      <div className="bg-gradient-to-r from-[#1e3a5f] to-[#2d4a6f] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-sm">
            {index + 1}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 bg-white/20 rounded-full text-white text-xs font-medium">
            {typeLabels[question.type] || question.type}
          </span>
          <span className="flex items-center gap-1 text-white/80 text-xs">
            <span className="text-yellow-300">⭐</span>
            {question.points} poin
          </span>
        </div>
      </div>

      {/* Question Content */}
      <div className="p-6">
        <p className="text-base font-medium text-gray-800 mb-4">{question.question || "Pertanyaan"}</p>
        {AnswerComponent}
      </div>
    </div>
  );
}

// ==================== TUGAS COMPONENTS ====================
function TugasFileUpload() {
  return (
    <div className="border-2 border-dashed border-gray-200 rounded-xl min-h-[100px] flex flex-col items-center justify-center bg-gray-50">
      <svg className="w-10 h-10 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
      <p className="text-sm font-medium text-gray-600 mb-1">Drag & drop file di sini</p>
      <p className="text-xs text-gray-400">atau klik untuk memilih file</p>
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
    initMockData();

    if (!sectionId || !courseId) {
      setLoading(false);
      return;
    }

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
    return <QuizQuestionDisplay key={q.id || index} question={q} index={index} />;
  };

  // ==================== RENDER BLOCK ====================
  const renderBlock = (block: ArticleBlock, index: number, category: CategoryType) => {
    let Component: React.ReactNode = null;
    switch (block.type) {
      case "rich_text":
        Component = <ArticleRichText content={block.content} />;
        break;
      case "image":
        Component = <ArticleImage src={block.content} />;
        break;
      case "video":
        Component = <ArticleVideo src={block.content} />;
        break;
      case "file_upload":
        if (category === "tugas") {
          Component = <TugasFileUpload />;
        } else {
          Component = <ArticleFileUpload />;
        }
        break;
      default:
        Component = <div className="text-sm text-gray-400">Unknown: {block.type}</div>;
    }
    return (
      <div key={block.id || index} className="bg-white rounded-xl border border-gray-200 p-6">
        {Component}
      </div>
    );
  };

  // ==================== RENDER CONTENT ITEM ====================
  const renderContentItem = (item: ContentItem) => {
    let quizData: QuizFormData | null = null;
    let articleData: ArticleFormData | null = null;
    let tugasData: TugasFormData | null = null;

    if (item.type === "quiz") {
      quizData = getMockQuizData(String(item.id));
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
            <h3 className="text-lg font-semibold text-gray-800">{item.title}</h3>
            <CategoryBadge type="quiz" />
          </div>
          <div className="space-y-4">
            {questions.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-6 text-center text-gray-400">Belum ada soal</div>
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
            <h3 className="text-lg font-semibold text-gray-800">{item.title}</h3>
            <CategoryBadge type="tugas" />
          </div>
          <div className="space-y-4">
            {blocks.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-6 text-center text-gray-400">Belum ada komponen</div>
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
          <h3 className="text-lg font-semibold text-gray-800">{item.title}</h3>
          <CategoryBadge type="article" />
        </div>
        <div className="space-y-4">
          {blocks.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-6 text-center text-gray-400">Belum ada konten</div>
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
      <div key={subSection.id} className="mb-10">
        <div className="flex items-center gap-3 mb-5">
          <h2 className="text-xl font-bold text-gray-800">{subSection.name}</h2>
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
      <div className="min-h-screen bg-[#f1f5f9] flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-[#1e3a5f] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!section) {
    return (
      <div className="min-h-screen bg-[#f1f5f9]">
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
            <button onClick={handleBack} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
            </button>
            <h1 className="text-xl font-semibold text-gray-800">Section Preview</h1>
          </div>
        </div>
        <div className="max-w-4xl mx-auto px-6 py-10">
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">Section tidak ditemukan</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f5f9]">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={handleBack} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-gray-800">{section.name}</h1>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500 mt-0.5">
                <span>Dashboard</span>
                <span>/</span>
                <span>Kursus</span>
                <span>/</span>
                <span>Section</span>
                <span>/</span>
                <span className="text-gray-700">{section.name}</span>
              </div>
            </div>
          </div>
          <button onClick={handleBack} className="px-5 py-2.5 bg-[#1e3a5f] hover:bg-[#2d4a6f] text-white rounded-xl text-sm font-medium transition-colors">
            Kembali
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-10">
        {(!section.subSections || section.subSections.length === 0) ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">Belum ada sub section</div>
        ) : (
          section.subSections.map((sub) => renderSubSection(sub))
        )}
      </div>
    </div>
  );
}