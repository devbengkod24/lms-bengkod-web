"use client";
import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";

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

// ==================== PREVIEW COMPONENTS ====================

// Quiz Components
function SingleChoicePreview({ label }: { label: string }) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-neutral1">{label}</p>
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
      <p className="text-sm font-medium text-neutral1">{label}</p>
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
      <p className="text-sm font-medium text-neutral1">{label}</p>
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
      <p className="text-sm font-medium text-neutral1">{label}</p>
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
      <p className="text-sm font-medium text-neutral1">{label}</p>
      <input
        type="number"
        placeholder="0"
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-neutral1 bg-white placeholder-neutral3/50 outline-none focus:border-primary1 transition-colors"
        disabled
      />
    </div>
  );
}

// Article Components
function ImagePreview({ label }: { label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label}</p>
      <div className="border-2 border-dashed border-gray-200 rounded-lg min-h-[120px] flex flex-col items-center justify-center bg-neutral5">
        <svg className="w-10 h-10 text-neutral3 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        <span className="text-sm text-neutral3">Gambar</span>
      </div>
    </div>
  );
}

function VideoPreview({ label }: { label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label}</p>
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="h-40 flex items-center justify-center bg-[#f0f5fe]">
          <svg className="w-12 h-12 text-neutral3" fill="currentColor" viewBox="0 0 24 24">
            <polygon points="5 3 19 12 5 21 5 3" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function RichTextPreview({ label }: { label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral1">{label}</p>
      <div className="border border-gray-200 rounded-lg p-4 bg-neutral5 min-h-[100px]">
        <p className="text-sm text-neutral3 italic">Konten rich text...</p>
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

// ==================== MAIN PREVIEW PAGE ====================
export default function SubSectionPreviewPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const category = (searchParams.get("category") as CategoryType) || "article";
  const itemId = searchParams.get("itemId") || "";

  const [title, setTitle] = useState("");
  const [blocks, setBlocks] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (itemId) {
      // Load SAVED data (not draft)
      const savedArticle = localStorage.getItem(`saved_article_${itemId}`);
      const savedQuiz = localStorage.getItem(`saved_quiz_${itemId}`);
      const savedTugas = localStorage.getItem(`saved_tugas_${itemId}`);
      const savedTitle = localStorage.getItem(`saved_title_${itemId}`);

      if (savedTitle) {
        setTitle(savedTitle);
      }

      if (category === "article" && savedArticle) {
        try {
          const parsed = JSON.parse(savedArticle);
          setBlocks(parsed.blocks || []);
        } catch (e) {
          console.error("Failed to parse article:", e);
        }
      } else if (category === "quiz" && savedQuiz) {
        try {
          const parsed = JSON.parse(savedQuiz);
          setQuestions(parsed.questions || []);
        } catch (e) {
          console.error("Failed to parse quiz:", e);
        }
      } else if (category === "tugas" && savedTugas) {
        try {
          const parsed = JSON.parse(savedTugas);
          setBlocks(parsed.blocks || []);
        } catch (e) {
          console.error("Failed to parse tugas:", e);
        }
      }
    }
    setLoading(false);
  }, [itemId, category]);

  const getBackUrl = () => {
    const courseId = searchParams.get("courseId") || "";
    const userRole = searchParams.get("userRole") || "admin";
    return `/dashboard/${userRole}/kursus/${courseId}/section/${searchParams.get("sectionId") || ""}/sub/form-builder?itemId=${itemId}&category=${category}`;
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

  const renderPreview = () => {
    if (category === "quiz") {
      return (
        <div className="space-y-5">
          {questions.length === 0 ? (
            <p className="text-neutral3 italic">Belum ada soal</p>
          ) : (
            questions.map((q: any, index: number) => {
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
                  <div className="flex-1 bg-white border border-gray-100 rounded-lg p-4 shadow-sm">
                    {Component}
                  </div>
                </div>
              );
            })
          )}
        </div>
      );
    }

    if (category === "tugas") {
      return (
        <div className="space-y-4">
          {blocks.length === 0 ? (
            <p className="text-neutral3 italic">Belum ada komponen</p>
          ) : (
            blocks.map((block: any, index: number) => {
              let Component: React.ReactNode = null;
              switch (block.type) {
                case "file_upload":
                  Component = <FileUploadPreview label={block.content?.label || "Upload File"} />;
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
    }

    // Article
    return (
      <div className="space-y-4">
        {blocks.length === 0 ? (
          <p className="text-neutral3 italic">Belum ada konten</p>
        ) : (
          blocks.map((block: any, index: number) => {
            let Component: React.ReactNode = null;
            switch (block.type) {
              case "rich_text":
                Component = <RichTextPreview label="Teks Artikel" />;
                break;
              case "image":
                Component = <ImagePreview label="Gambar" />;
                break;
              case "video":
                Component = <VideoPreview label="Video" />;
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
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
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
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-primary1">{title || "Preview"}</h1>
            <CategoryBadge type={category} />
          </div>
        </div>
      </div>

      <hr className="border-gray-100 mb-6" />

      {/* Preview Content */}
      <div className="bg-neutral5 rounded-xl p-6">
        {renderPreview()}
      </div>
    </div>
  );
}