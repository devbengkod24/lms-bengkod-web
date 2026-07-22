"use client";
import React, { useState, useEffect } from "react";
import { useSearchParams, useRouter, useParams } from "next/navigation";

type CategoryType = "article" | "tugas" | "quiz";

interface ArticleBlock {
  id: string;
  type: string;
  content?: string;
  uploadInstruction?: string;
  is_locked?: boolean;
  points?: number;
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

function RichTextPreview({ content }: { content?: string }) {
  if (!content) return <p className="text-sm text-neutral3 italic">Konten rich text...</p>;
  const isHtml = /<[a-z][\s\S]*>/i.test(content);
  return (
    <div
      className="prose prose-sm max-w-none px-5"
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}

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

export default function KelasTugasPreviewPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const params = useParams();

  const userRole = (params.user as string) || "asisten";
  const idClassroom = searchParams.get("idClassroom") || "";
  const idAssignment = searchParams.get("idAssignment") || "new";

  const [title, setTitle] = useState("");
  const [blocks, setBlocks] = useState<ArticleBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [startTime, setStartTime] = useState("");
  const [deadline, setDeadline] = useState("");

  useEffect(() => {
    if (!idAssignment) {
      setLoading(false);
      return;
    }

    const storageKey = `kelas_tugas_preview_${idAssignment}`;
    const titleKey = `kelas_tugas_preview_${idAssignment}_title`;

    const savedTitle = sessionStorage.getItem(titleKey);
    const savedData = sessionStorage.getItem(storageKey);

    if (savedTitle) {
      setTitle(savedTitle);
    }

    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        if (parsed.blocks && Array.isArray(parsed.blocks)) {
          setBlocks(parsed.blocks);
        }
        if (parsed.startTime) setStartTime(parsed.startTime);
        if (parsed.deadline) setDeadline(parsed.deadline);
      } catch (error) {
        console.error("Error parsing saved tugas data:", error);
      }
    }
    setLoading(false);
  }, [idAssignment]);

  const handleBack = () => {
    const isEdit = idAssignment && idAssignment !== "new";
    const backUrl = isEdit
      ? `/dashboard/${userRole}/kelas/${idClassroom}/edit-tugas?idClassroom=${idClassroom}&idAssignment=${idAssignment}&fromPreview=true`
      : `/dashboard/${userRole}/kelas/${idClassroom}/tambah-tugas?idClassroom=${idClassroom}&fromPreview=true`;
    router.push(backUrl);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const day = date.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const time = date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false }).replace(":", ".");
    return `${day} · ${time}`;
  };

  if (loading) {
    return (
      <div className="w-full px-4">
        {/* Back Button Skeleton */}
        <div className="mb-4">
          <div className="w-44 h-4 bg-gray-100 rounded animate-pulse" />
        </div>

        {/* Header Skeleton */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-16 h-6 bg-gray-100 rounded animate-pulse" />
            <div className="w-24 h-4 bg-gray-100 rounded animate-pulse" />
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="w-48 h-8 bg-gray-100 rounded-full animate-pulse" />
            <div className="w-48 h-8 bg-gray-100 rounded-full animate-pulse" />
          </div>
        </div>

        {/* Blocks Skeleton */}
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
              <div className="w-20 h-3 bg-gray-100 rounded animate-pulse mb-4" />
              <div className="w-full h-10 bg-gray-100 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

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

      {/* TASK HEADER */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-4">
          <h1 className="text-xl font-bold text-gray-900 m-0">
            {title || "Tanpa Judul"}
          </h1>
          <CategoryBadge type="tugas" />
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

      {/* BLOCKS */}
      {blocks.length > 0 && (
        <div className="space-y-3">
          {blocks.map((block, index) => {
            const isLocked = block.is_locked ?? true;
            let Component: React.ReactNode = null;

            switch (block.type as any) {
              case "file_upload":
              case "file":
                if (isLocked) {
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
                            </svg>
                          </a>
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
                        <p className="text-[13px] text-gray-500">Seret file di sini</p>
                        <span className="text-[12px] text-gray-400">atau klik untuk memilih file</span>
                      </label>
                      {uploadedFile && (
                        <div className="mt-2 flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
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
                  Component = (
                    <div className="border-l-4 border-blue-500 bg-white pl-4 pr-4 py-3 rounded-r-lg">
                      <p className="text-[11px] font-semibold tracking-widest text-blue-500 uppercase mb-1.5 m-0">
                        Penugasan
                      </p>
                      <p className="text-[14px] text-gray-800 leading-relaxed m-0 whitespace-pre-wrap">{block.content || "Tidak ada instruksi"}</p>
                    </div>
                  );
                } else {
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

      {blocks.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <p className="text-neutral3 italic">Belum ada komponen tugas</p>
        </div>
      )}
    </div>
  );
}
