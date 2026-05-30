"use client";
import { useKursusContext } from "@/app/component/kursus/KursusContext";
import { getSubSubSectionDetail, getSubSectionDetail } from "@/app/api/kursus";
import { marked } from "marked";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import hljs from "highlight.js";
import "highlight.js/styles/github-dark.css";

const copyIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;

const renderer = new marked.Renderer();
renderer.code = ({ text, lang }) => {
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
    return `<div class="terminal-block"><div class="terminal-header"><div class="terminal-left"><span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span><span class="title">${title ?? "Terminal"}</span></div><button class="copy-btn" data-code="${encoded}">${copyIcon}</button></div><pre><code class="hljs language-${language}">${highlighted}</code></pre></div>`;
  }
  return `<div class="code-block"><button class="copy-btn" data-code="${encoded}">${copyIcon}</button><pre><code class="hljs language-${language}">${highlighted}</code></pre></div>`;
};

const parseYoutube = (md: string) => {
  if (!md) return "";
  return md.replace(/(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11}))/g, (match, url, id) => {
    return `<div style="position:relative;width:100%;padding-bottom:56.25%;margin-top:16px;margin-bottom:16px;"><iframe src="https://www.youtube.com/embed/${id}" style="position:absolute;top:0;left:0;width:100%;height:100%;border-radius:8px;" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
  });
};

const MarkdownRenderer = dynamic(() => import("@/app/component/general/MarkdownRenderer"), { ssr: false });

export default function ContentPage() {
  const { courseId, sections, setCurrentArticle } = useKursusContext();
  console.log("ContentPage render, courseId:", courseId, "sections:", sections);
  const pathname = usePathname();
  const pathParts = pathname.split("/");
  const idKursus = Number(pathParts[2]);
  const segment3 = pathParts[3] || "";
  const segment4 = pathParts[4];

  let contentType: "sub-section" | "sub-sub-section";
  let contentId: number;
  if (segment3 === "sub-section" && segment4) {
    contentType = "sub-section";
    contentId = Number(segment4);
  } else if (segment3 === "sub-sub-section") {
    contentType = "sub-sub-section";
    contentId = Number(segment4);
  } else {
    contentType = "sub-sub-section";
    contentId = Number(segment3) || 0;
  }

  const [content, setContent] = useState("");
  const [mediaBlocks, setMediaBlocks] = useState<{ type: string; content: string }[]>([]);
  const [itemType, setItemType] = useState<string>("ARTICLE");
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [assignmentBlocks, setAssignmentBlocks] = useState<any[]>([]);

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

  useEffect(() => {
    const fetchArticleContent = async () => {
      try {
        // Build navigation from sections (which are already fetched in layout)
        const allItems: { id: number; name: string; type: string }[] = [];
        console.log("Building nav from sections:", JSON.stringify(sections, null, 2));
        sections.forEach((section: any) => {
          console.log("Section:", section.name, "subs:", section.sub_sections?.length);
          (section.sub_sections || []).forEach((sub: any) => {
            console.log("  Sub:", sub.id, sub.title, "subsubs:", sub.sub_sub_sections?.length);
            allItems.push({ id: sub.id, name: sub.title, type: "SUB_SECTION" });
            (sub.sub_sub_sections || []).forEach((subSub: any) => {
              console.log("    SubSub:", subSub.id, subSub.title);
              allItems.push({ id: subSub.id, name: subSub.title, type: "SUB_SUB_SECTION" });
            });
          });
        });
        console.log("All items for nav:", allItems.map(i => ({id: i.id, name: i.name, type: i.type})));

        const currentTypeFilter = contentType === "sub-section" ? "SUB_SECTION" : "SUB_SUB_SECTION";
        const currentIndex = allItems.findIndex((a) => a.id === contentId && a.type === currentTypeFilter);
        console.log("Current contentId:", contentId, "found at index:", currentIndex);
        const prevItem = currentIndex > 0 ? allItems[currentIndex - 1] : null;
        const nextItem = currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;
        console.log("Prev:", prevItem, "Next:", nextItem);

        if (contentType === "sub-section") {
          console.log("Calling getSubSectionDetail:", { idKursus, contentId });
          const responseDetail = await getSubSectionDetail(idKursus, contentId);
          console.log("getSubSectionDetail response:", responseDetail);
          const detailData = responseDetail.data || responseDetail;
          const itemType = detailData.item_type || "ARTICLE";
          setItemType(itemType);

          let articleContent = detailData.content || "";
          const media: { type: string; content: string }[] = [];

          if (itemType === "QUIZ") {
            // Quiz: builder_fields contains questions
            setQuizQuestions(detailData.builder_fields || []);
            articleContent = "";
          } else if (itemType === "ASSIGNMENT") {
            // Assignment: builder_fields contains blocks
            setAssignmentBlocks(detailData.builder_fields || []);
            articleContent = "";
          } else {
            // Article: handle richtext, video, image
            setQuizQuestions([]);
            setAssignmentBlocks([]);
            if (detailData.builder_fields && detailData.builder_fields.length > 0) {
              articleContent = "";
              detailData.builder_fields.forEach((field: any) => {
                if (field.type === "richtext" && field.content) {
                  articleContent += field.content + "\n";
                } else if (field.type === "video" && field.content) {
                  const videoId = field.content.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/)?.[1];
                  if (videoId) {
                    media.push({ type: "video", content: videoId });
                  }
                } else if (field.type === "image" && field.content) {
                  media.push({ type: "image", content: field.content });
                }
              });
            }
          }
          setCurrentArticle({ id: detailData.id, title: detailData.title, type: "SUB_SECTION", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
          setContent(articleContent);
          setMediaBlocks(media);
        } else {
          const responseDetail = await getSubSubSectionDetail(idKursus, contentId);
          const detailData = responseDetail.data || responseDetail;
          const itemType = detailData.item_type || "ARTICLE";
          setItemType(itemType);

          let articleContent = "";
          const media: { type: string; content: string }[] = [];

          if (itemType === "QUIZ") {
            setQuizQuestions(detailData.builder_fields || []);
          } else if (itemType === "ASSIGNMENT") {
            setAssignmentBlocks(detailData.builder_fields || []);
          } else {
            setQuizQuestions([]);
            setAssignmentBlocks([]);
            if (detailData.builder_fields && detailData.builder_fields.length > 0) {
              detailData.builder_fields.forEach((field: any) => {
                if (field.type === "richtext" && field.content) {
                  articleContent += field.content + "\n";
                } else if (field.type === "video" && field.content) {
                  const videoId = field.content.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/)?.[1];
                  if (videoId) {
                    media.push({ type: "video", content: videoId });
                  }
                } else if (field.type === "image" && field.content) {
                  media.push({ type: "image", content: field.content });
                }
              });
            }
          }
          setCurrentArticle({ id: detailData.id, title: detailData.title, type: "SUB_SUB_SECTION", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
          setContent(articleContent);
          setMediaBlocks(media);
        }
      } catch (error) {
        console.error("Error fetching article:", error);
      }
    };
    fetchArticleContent();
  }, [idKursus, contentType, contentId, sections]);

  const html = useMemo(() => {
    if (!content) return "";
    return marked.parse(parseYoutube(content), { renderer, breaks: true, gfm: true }) as string;
  }, [content]);

  return (
    <>
      <style>{`
        .markdown-preview img {
          max-width: 720px !important;
          width: 100% !important;
          display: block !important;
          margin-left: auto !important;
          margin-right: auto !important;
        }
        .quiz-radio {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          border: 2px solid #d1d5db;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.15s;
        }
        .quiz-radio.correct {
          border-color: #185FA5;
        }
        .quiz-radio.correct::after {
          content: '';
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background-color: #185FA5;
        }
        .quiz-checkbox {
          width: 18px;
          height: 18px;
          border-radius: 4px;
          border: 2px solid #d1d5db;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.15s;
        }
        .quiz-checkbox.correct {
          border-color: #185FA5;
          background-color: #185FA5;
        }
        .quiz-checkbox.correct::after {
          content: '✓';
          color: white;
          font-size: 12px;
        }
      `}</style>
      <div className="max-w-6xl mx-auto px-6 py-6">
        {/* Render QUIZ */}
        {itemType === "QUIZ" && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-neutral1 mb-4">Quiz</h2>
            {quizQuestions.map((q, index) => (
              <div key={q.id || index} className="py-3">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-lg font-medium text-neutral1">{index + 1}. {q.content || "Pertanyaan"}</span>
                  <span className="text-xs text-neutral3">· {q.points || 0} poin</span>
                </div>
                <div className="ml-6 space-y-1.5">
                  {q.type === "single" && q.options && (
                    <div className="space-y-1">
                      {q.options.map((opt: any, i: number) => (
                        <div key={opt.id || i} className="flex items-center gap-2">
                          <div className={`quiz-radio ${opt.is_correct ? 'correct' : ''}`} />
                          <span className="text-base text-neutral1">{opt.content || `Opsi ${String.fromCharCode(65 + i)}`}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {q.type === "multiple" && q.options && (
                    <div className="space-y-1">
                      {q.options.map((opt: any, i: number) => (
                        <div key={opt.id || i} className="flex items-center gap-2">
                          <div className={`quiz-checkbox ${opt.is_correct ? 'correct' : ''}`} />
                          <span className="text-base text-neutral1">{opt.content || `Opsi ${String.fromCharCode(65 + i)}`}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {q.type === "shorttext" && (
                    <input type="text" placeholder="Jawaban singkat..." className="w-full border border-neutral4 rounded px-3 py-2 text-base outline-none focus:border-primary1 mt-1" disabled />
                  )}
                  {q.type === "longtext" && (
                    <textarea placeholder="Jawaban panjang..." rows={3} className="w-full border border-neutral4 rounded px-3 py-2 text-base outline-none focus:border-primary1 resize-none mt-1" disabled />
                  )}
                  {q.type === "number" && (
                    <input type="number" placeholder="0" className="w-full border border-neutral4 rounded px-3 py-2 text-base outline-none focus:border-primary1 mt-1" disabled />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Render ASSIGNMENT */}
        {itemType === "ASSIGNMENT" && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-neutral1">Tugas</h2>
            {assignmentBlocks.map((block, index) => (
              <div key={block.id || index} className="border border-neutral4 rounded-lg p-4 bg-white">
                {block.type === "longtext" && (
                  <div className="prose prose-sm">
                    <p className="text-sm text-neutral1">{block.content || "Tidak ada instruksi"}</p>
                  </div>
                )}
                {block.type === "file" && (
                  <div className="border-2 border-dashed border-neutral4 rounded-lg min-h-[120px] flex flex-col items-center justify-center bg-neutral5">
                    <svg className="w-10 h-10 text-neutral3 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <p className="text-sm font-medium text-neutral1 mb-1">Drag & drop file di sini</p>
                    <p className="text-xs text-neutral3">atau klik untuk memilih file</p>
                  </div>
                )}
                {block.type === "richtext" && (
                  <div className="prose prose-sm" dangerouslySetInnerHTML={{ __html: block.content || "" }} />
                )}
                {block.type === "image" && (
                  <img src={block.content} alt="" className="max-w-full rounded-lg" style={{ maxWidth: "720px", margin: "0 auto" }} />
                )}
                {block.type === "video" && block.content && (
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <div style={{ width: "100%", maxWidth: "720px" }}>
                      {block.content.includes("youtube.com") || block.content.includes("youtu.be") ? (
                        <iframe
                          src={block.content.replace("watch?v=", "embed/").replace("youtu.be/", "www.youtube.com/embed/")}
                          style={{ width: "100%", aspectRatio: "16/9", borderRadius: "8px" }}
                          allowFullScreen
                        />
                      ) : (
                        <video src={block.content} controls className="w-full rounded-lg" />
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Render ARTICLE */}
        {itemType === "ARTICLE" && (
          <>
            <div className="markdown-preview prose prose-slate">
              <MarkdownRenderer content={html} />
            </div>
            {mediaBlocks.map((block, index) => (
              <div key={index} style={{ display: "flex", justifyContent: "center" }}>
                {block.type === "video" ? (
                  <div style={{ width: "100%", maxWidth: "720px", margin: "16px auto" }}>
                    <iframe
                      src={`https://www.youtube.com/embed/${block.content}`}
                      style={{ width: "100%", aspectRatio: "16/9", borderRadius: "8px", display: "block" }}
                      frameBorder="0"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <img
                    src={block.content}
                    alt=""
                    style={{ maxWidth: "720px", width: "100%", display: "block", margin: "0 auto" }}
                  />
                )}
              </div>
            ))}
          </>
        )}
      </div>
    </>
  );
}