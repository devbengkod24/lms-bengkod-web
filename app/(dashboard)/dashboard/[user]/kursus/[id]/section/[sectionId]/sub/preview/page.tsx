"use client";
import React, { useState, useEffect } from "react";
import { useSearchParams, useParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { marked } from "marked";
import { layoutImageProps, renderLayoutImage } from "@/app/lib/imageLayout";
import hljs from "highlight.js";
import "highlight.js/styles/github-dark.css";
import {
  getAdminDetailSection,
  getAdminDetailSubSection,
  getAdminDetailSubSubSection,
} from "@/app/api/admin/course";
import { escapeHtml, sanitizeHtml } from "@/app/lib/sanitizeHtml";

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
    article: { label: "ARTICLE", bg: "bg-[#E8F0FE]", text: "text-[#1A73E8]" },
    tugas: { label: "ASSIGNMENT", bg: "bg-orange-100", text: "text-orange-700" },
    quiz: { label: "QUIZ", bg: "bg-purple-100", text: "text-purple-700" },
  };
  const { label, bg, text } = config[type] ?? config.article;
  return (
    <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase ${bg} ${text}`}>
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

// ── Custom renderer (sama persis dengan /kursus) ──────────────────────────
const copyIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;

const articleRenderer = new marked.Renderer();
articleRenderer.code = ({ text, lang }) => {
  let language = "plaintext";
  let title: string | null = null;
  if (lang) {
    const match = lang.match(/^\w+/);
    if (match) language = hljs.getLanguage(match[0]) ? match[0] : "plaintext";
    const titleMatch = lang.match(/title="(.+?)"/);
    if (titleMatch) title = titleMatch[1];
  }
  let highlighted = "";
  try { highlighted = hljs.highlight(text, { language }).value; }
  catch { highlighted = hljs.highlightAuto(text).value; }
  const encoded = encodeURIComponent(text);
  const cleanText = text.trim().toLowerCase();
  const cliKeywords = ["npm", "yarn", "pnpm", "brew", "sudo"];
  const isCLI = ["bash", "shell", "sh"].includes(language) || cliKeywords.some(cmd => cleanText.includes(cmd));
  if (isCLI || title) {
    return `<div class="terminal-block"><div class="terminal-header"><div class="terminal-left"><span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span><span class="title">${title ? escapeHtml(title) : "Terminal"}</span></div><button class="copy-btn" data-code="${encoded}">${copyIcon}</button></div><pre><code class="hljs language-${language}">${highlighted}</code></pre></div>`;
  }
  return `<div class="code-block"><button class="copy-btn" data-code="${encoded}">${copyIcon}</button><pre><code class="hljs language-${language}">${highlighted}</code></pre></div>`;
};

const articleImageRenderer = new marked.Renderer();
articleImageRenderer.code = articleRenderer.code;
articleImageRenderer.image = renderLayoutImage;

const parseYoutubePreview = (md: string) => {
  if (!md) return "";
  return md.replace(
    /(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11}))/g,
    (_match, _url, id) =>
      `<div style="position:relative;width:100%;padding-bottom:56.25%;margin-top:16px;margin-bottom:16px;"><iframe src="https://www.youtube.com/embed/${id}" style="position:absolute;top:0;left:0;width:100%;height:100%;border-radius:8px;" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`
  );
};

function RichTextPreview({ content, withImageLayout = false }: { content?: string; withImageLayout?: boolean }) {
  useEffect(() => {
    const handleCopy = (e: any) => {
      const target = e.target.closest(".copy-btn");
      if (!target) return;
      const code = decodeURIComponent(target.getAttribute("data-code"));
      navigator.clipboard.writeText(code);
      target.innerHTML = "✅";
      setTimeout(() => { target.innerHTML = copyIcon; }, 1000);
    };
    document.addEventListener("click", handleCopy);
    return () => document.removeEventListener("click", handleCopy);
  }, []);

  if (!content) return <p className="text-sm text-neutral3 italic">Konten rich text...</p>;
  const html = marked.parse(parseYoutubePreview(content), {
    renderer: withImageLayout ? articleImageRenderer : articleRenderer,
    breaks: true,
    gfm: true,
  }) as string;
  return (
    <div
      className="markdown-preview prose prose-sm max-w-none"
      dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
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
  const params = useParams();
  const router = useRouter();

  const rawCategory = searchParams.get("category") || "article";
  const category = (rawCategory === "assignment" ? "tugas" : rawCategory) as CategoryType;
  const itemId = searchParams.get("itemId") || "";
  const itemName = searchParams.get("name") || "Untitled";
  const courseId = searchParams.get("courseId") || "";
  const subSectionId = searchParams.get("subSectionId") || "";
  const sectionId = (params.sectionId as string) || searchParams.get("sectionId") || "";
  const userRole = searchParams.get("userRole") || "admin";
  const parentSectionId = searchParams.get("parentSectionId") || "";
  const isSectionLevel = searchParams.get("isSectionLevel") === "true";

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
    let isMounted = true;

    async function loadData() {
      if (!itemId) {
        setLoading(false);
        return;
      }

      const savedTitle = localStorage.getItem(`saved_title_${itemId}`) || itemName;
      if (savedTitle && savedTitle !== "Untitled") {
        setTitle(savedTitle);
      }

      let hasLocalData = false;

      if (category === "quiz") {
        const quizData = localStorage.getItem(`quiz_builder_${itemId}`);
        if (quizData) {
          try {
            const parsed = JSON.parse(quizData);
            // QuizFormBuilder saves as direct array, not {questions: []}
            const loadedQuestions = Array.isArray(parsed) ? parsed : (parsed.questions || []);
            if (Array.isArray(loadedQuestions) && loadedQuestions.length > 0) {
              setQuestions(loadedQuestions);
              hasLocalData = true;
            }
          } catch { }
        }
        // Load quiz config
        const configData = localStorage.getItem(`quiz_config_${itemId}`);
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
          localStorage.getItem(`assignment_builder_${itemId}`);
        if (tugasDataBySaved) {
          try {
            const parsed = JSON.parse(tugasDataBySaved);
            const loadedBlocks = parsed.blocks || (Array.isArray(parsed) ? parsed : []);
            if (Array.isArray(loadedBlocks) && loadedBlocks.length > 0) {
              setBlocks(loadedBlocks);
              hasLocalData = true;
            }
            // Load schedule data (startTime and deadline)
            if (parsed.startTime) setStartTime(parsed.startTime);
            if (parsed.deadline) setDeadline(parsed.deadline);
          } catch { }
        }
      } else {
        const blocksData = localStorage.getItem(`article_builder_${itemId}`);
        if (blocksData) {
          try {
            const parsed = JSON.parse(blocksData);
            const loadedBlocks = parsed.blocks || (Array.isArray(parsed) ? parsed : []);
            if (Array.isArray(loadedBlocks) && loadedBlocks.length > 0) {
              setBlocks(loadedBlocks);
              hasLocalData = true;
            }
          } catch { }
        }
      }

      // Fallback: If no data in localStorage and itemId is valid numeric ID, fetch from backend API
      const numericItemId = Number(itemId);
      if (!hasLocalData && !isNaN(numericItemId) && numericItemId > 0) {
        try {
          let fetchFn: (id: number) => Promise<any>;
          if (isSectionLevel) {
            fetchFn = getAdminDetailSection;
          } else if (parentSectionId) {
            fetchFn = getAdminDetailSubSubSection;
          } else {
            fetchFn = getAdminDetailSubSection;
          }

          const res = await fetchFn(numericItemId);
          if (!isMounted) return;

          const data = res?.data?.data || res?.data || res;
          if (data) {
            if (data.title) {
              setTitle(data.title);
            }

            const rawFields = data.builder_fields || [];
            if (category === "quiz") {
              const loadedQuestions: QuizQuestion[] = rawFields.map((f: any, idx: number) => {
                const isChoiceType = ["single", "single_choice", "multiple", "multiple_choice"].includes(f.type);
                const options = isChoiceType
                  ? (f.options || []).map((opt: any, optIdx: number) => ({
                      id: opt.id ? String(opt.id) : `opt_${idx}_${optIdx}`,
                      text: opt.label || opt.text || "",
                      is_correct: opt.is_correct === true || opt.is_correct === 1,
                    }))
                  : undefined;

                let correctAnswer: any = undefined;
                if (isChoiceType && options) {
                  if (["multiple", "multiple_choice"].includes(f.type)) {
                    correctAnswer = options.filter((o: any) => o.is_correct).map((o: any) => o.id);
                  } else {
                    const correctOpt = options.find((o: any) => o.is_correct);
                    correctAnswer = correctOpt ? correctOpt.id : undefined;
                  }
                } else {
                  correctAnswer = f.correct_answer_text || f.correct_answer || f.correctAnswer;
                }

                return {
                  id: f.id ? String(f.id) : `q_${Date.now()}_${idx}`,
                  type: f.type,
                  question: f.question || f.content || "",
                  options,
                  points: f.points ?? 0,
                  correctAnswer,
                };
              });
              setQuestions(loadedQuestions);

              if (data.configuration) {
                setQuizConfig({
                  max_attempts: data.configuration.max_attempts ?? null,
                  duration_minutes: data.configuration.duration_minutes ?? null,
                  passing_grade: data.configuration.passing_grade ?? null,
                });
              }
            } else if (category === "tugas") {
              const loadedBlocks: ArticleBlock[] = rawFields.map((f: any, idx: number) => ({
                id: f.id ? `block_${f.id}` : `block_${Date.now()}_${idx}`,
                type: f.type,
                content: f.content ?? "",
                uploadInstruction: f.upload_instruction || f.uploadInstruction,
                is_locked: f.is_locked ?? true,
                points: f.points ?? 0,
              }));
              setBlocks(loadedBlocks);

              if (data.configuration) {
                if (data.configuration.start_time) setStartTime(data.configuration.start_time);
                if (data.configuration.end_time || data.configuration.deadline) {
                  setDeadline(data.configuration.end_time || data.configuration.deadline);
                }
              }
            } else {
              const loadedBlocks: ArticleBlock[] = rawFields.map((f: any, idx: number) => ({
                id: f.id ? `block_${f.id}` : `block_${Date.now()}_${idx}`,
                type: f.type,
                content: f.content ?? "",
                uploadInstruction: f.upload_instruction || f.uploadInstruction,
                is_locked: f.is_locked ?? true,
                points: f.points ?? 0,
              }));
              setBlocks(loadedBlocks);
            }
          }
        } catch (err) {
          console.error("Failed to fetch preview from API:", err);
        }
      }

      if (isMounted) {
        setLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [itemId, category, itemName, courseId, parentSectionId, isSectionLevel]);

  const getBackUrl = () => {
    const parentSectionIdParam = parentSectionId ? `&parentSectionId=${parentSectionId}` : "";
    const isSectionLevelParam = isSectionLevel ? `&isSectionLevel=true&fromSection=true` : "";
    return `/dashboard/${userRole}/kursus/${courseId}/section/${sectionId}/sub/form-builder?itemId=${itemId}&category=${category}&courseId=${courseId}&subSectionId=${subSectionId}&userRole=${userRole}&sectionId=${sectionId}&fromPreview=true${parentSectionIdParam}${isSectionLevelParam}`;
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
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <CategoryBadge type={category} />
          </div>
          <h2 className="text-2xl font-bold text-[#0F172A] mb-1">{title || "Tanpa Judul"}</h2>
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
    <div>
      {/* Header: sama persis dengan /kursus */}
      <div className="flex items-center gap-2 mb-3">
        <span className="px-2.5 py-0.5 bg-[#E8F0FE] text-[#1A73E8] text-[10px] font-bold tracking-wider rounded uppercase">
          ARTICLE
        </span>
      </div>

      {/* Blocks */}
      <div className="space-y-8">
        {blocks.length === 0 ? (
          <p className="text-neutral3 italic">Belum ada konten</p>
        ) : (
          blocks.map((block, index) => {
            let Component: React.ReactNode = null;
            switch (block.type as any) {
              case "rich_text":
              case "richtext":
                Component = <RichTextPreview content={block.content} withImageLayout />;
                break;
              case "image":
                Component = block.content ? (
                  <img {...layoutImageProps(block.content)} alt="" />
                ) : (
                  <ImagePreview />
                );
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
              <div key={block.id || index}>
                {Component}
              </div>
            );
          })
        )}
      </div>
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
    <div className="w-full space-y-3">

      {/* Konten — dibungkus white card persis seperti /kursus */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-4 md:p-6">
        {renderPreview()}
      </div>
    </div>
  );
}