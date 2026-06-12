"use client";
import { useKursusContext } from "@/app/component/kursus/KursusContext";
import { getSubSubSectionDetail, getSubSectionDetail, submitQuizAnswer, getQuizSubmission, markContentComplete, MySubmissionResponse } from "@/app/api/kursus";
import { marked } from "marked";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import hljs from "highlight.js";
import "highlight.js/styles/github-dark.css";
import Cookies from "js-cookie";
import StartAttemptScreen from "@/app/component/kursus/quiz/StartAttemptScreen";
import QuizForm from "@/app/component/kursus/quiz/QuizForm";
import QuizResult from "@/app/component/kursus/quiz/QuizResult";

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
  const { courseId, sections, setCurrentArticle, addCompletedItem } = useKursusContext();
  const router = useRouter();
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
  const [contentBlocks, setContentBlocks] = useState<{ type: string; content: string; sort_order: number }[]>([]);
  const [itemType, setItemType] = useState<string>("");
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [assignmentBlocks, setAssignmentBlocks] = useState<any[]>([]);
  const [contentTitle, setContentTitle] = useState("");

  // Quiz attempt state
  const [quizStatus, setQuizStatus] = useState<"loading" | "start" | "taking" | "submitted">("loading");
  const [quizTitle, setQuizTitle] = useState("");
  const [submittedAnswers, setSubmittedAnswers] = useState<{ builder_field_id: number; value_text: string }[]>([]);
  const [submittedAt, setSubmittedAt] = useState("");
  const [quizScore, setQuizScore] = useState<string>("");
  const [quizTotalPoints, setQuizTotalPoints] = useState<number>(0);
  const [quizStatusApi, setQuizStatusApi] = useState<string>("");
  const [attemptState, setAttemptState] = useState<MySubmissionResponse | null>(null);

  // Get user role from cookie (normalize assistant/lecture to asisten/dosen)
  let userRole = Cookies.get("user_role") || "unknown";
  if (userRole === "assistant") userRole = "asisten";
  if (userRole === "lecture") userRole = "dosen";
  const isStudent = userRole === "student";
  const isAdminOrAsisten = ["admin", "asisten", "dosen"].includes(userRole);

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
        // Check if parent section is published via API proxy (to avoid CORS)
        let parentSectionPublished = true;
        let currentItemFound = true;

        try {
          const checkResponse = await fetch(
            `/api/check-section-publish?course_id=${idKursus}&sub_section_id=${contentId}`
          );
          if (checkResponse.ok) {
            const checkData = await checkResponse.json();
            parentSectionPublished = checkData.parent_section_published;
            currentItemFound = checkData.sub_section_found;

            // If parent section not published, redirect to first published sub-section
            if (currentItemFound && !parentSectionPublished && checkData.first_published_sub_section_id) {
              router.push(`/kursus/${idKursus}/sub-section/${checkData.first_published_sub_section_id}`);
              return;
            }
          }
        } catch (e) {
          // If API call fails, try to check from sections context
          console.log("API check failed, falling back to context check");
          sections.forEach((section: any) => {
            (section.sub_sections || []).forEach((sub: any) => {
              if (sub.id === contentId) {
                currentItemFound = true;
                parentSectionPublished = section.is_published === 1 || section.is_published === true;
              }
              (sub.sub_sub_sections || []).forEach((subSub: any) => {
                if (subSub.id === contentId) {
                  currentItemFound = true;
                  parentSectionPublished = section.is_published === 1 || section.is_published === true;
                }
              });
            });
          });
        }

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
            setQuizTitle(detailData.title || "Quiz");

            if (isStudent) {
              // Check if already submitted via my-submission endpoint
              try {
                const submissionRes = await getQuizSubmission(idKursus, contentType, contentId);
                const submissionData = submissionRes.data || submissionRes;
                if (submissionData.submission_id) {
                  setSubmittedAnswers(submissionData.answers || []);
                  setSubmittedAt(submissionData.last_attempted_at || submissionData.attempted_at || "");
                  setQuizScore(String(submissionData.score ?? "0"));
                  setQuizTotalPoints(submissionData.total_points || 0);
                  setQuizStatusApi(submissionData.status || "");
                  setQuizStatus("submitted");
                  setAttemptState(submissionData);
                  setCurrentArticle({ id: detailData.id, title: detailData.title, type: "SUB_SECTION", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
                  return;
                }
              } catch {
                // Not submitted yet - show start attempt
                setQuizStatus("start");
                setAttemptState(null);
                setCurrentArticle({ id: detailData.id, title: detailData.title, type: "SUB_SECTION", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
                return;
              }
            } else {
              // Admin/Asisten/Dosen - show quiz directly with correct answers
              setQuizStatus("taking");
            }

            articleContent = "";
          } else if (itemType === "ASSIGNMENT") {
            // Assignment: builder_fields contains blocks
            setAssignmentBlocks(detailData.builder_fields || []);
            setContentTitle(detailData.title || "Tugas");
            articleContent = "";
          } else {
            // Article: handle richtext, video, image
            setQuizQuestions([]);
            setAssignmentBlocks([]);
            setContentTitle(detailData.title || "");
            if (detailData.builder_fields && detailData.builder_fields.length > 0) {
              console.log("🔍 builder_fields from API:", JSON.stringify(detailData.builder_fields, null, 2));
              const blocks: { type: string; content: string; sort_order: number }[] = [];
              detailData.builder_fields.forEach((field: any) => {
                if (field.type === "richtext" && field.content) {
                  blocks.push({ type: "richtext", content: field.content, sort_order: field.sort_order });
                } else if (field.type === "video" && field.content) {
                  const videoId = field.content.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=|youtu.be\/)([a-zA-Z0-9_-]{11})/)?.[1];
                  if (videoId) {
                    blocks.push({ type: "video", content: videoId, sort_order: field.sort_order });
                  }
                } else if (field.type === "image" && field.content) {
                  blocks.push({ type: "image", content: field.content, sort_order: field.sort_order });
                }
              });
              blocks.sort((a, b) => a.sort_order - b.sort_order);
              setContentBlocks(blocks);
              console.log("🔍 contentBlocks:", blocks.map(b => ({ type: b.type, sort: b.sort_order })));
            }
          }
          setCurrentArticle({ id: detailData.id, title: detailData.title, type: "SUB_SECTION", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
          setContent("");
        } else {
          const responseDetail = await getSubSubSectionDetail(idKursus, contentId);
          const detailData = responseDetail.data || responseDetail;
          const itemType = detailData.item_type || "ARTICLE";
          setItemType(itemType);

          let articleContent = "";
          const media: { type: string; content: string }[] = [];

          if (itemType === "QUIZ") {
            setQuizQuestions(detailData.builder_fields || []);
            setQuizTitle(detailData.title || "Quiz");

            if (isStudent) {
              // Check if already submitted via my-submission endpoint
              try {
                const submissionRes = await getQuizSubmission(idKursus, contentType, contentId);
                const submissionData = submissionRes.data || submissionRes;
                if (submissionData.submission_id) {
                  setSubmittedAnswers(submissionData.answers || []);
                  setSubmittedAt(submissionData.last_attempted_at || submissionData.attempted_at || "");
                  setQuizScore(String(submissionData.score ?? "0"));
                  setQuizTotalPoints(submissionData.total_points || 0);
                  setQuizStatusApi(submissionData.status || "");
                  setQuizStatus("submitted");
                  setAttemptState(submissionData);
                  setCurrentArticle({ id: detailData.id, title: detailData.title, type: "SUB_SUB_SECTION", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
                  return;
                }
              } catch {
                // Not submitted yet - show start attempt
                setQuizStatus("start");
                setAttemptState(null);
                setCurrentArticle({ id: detailData.id, title: detailData.title, type: "SUB_SUB_SECTION", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
                return;
              }
            } else {
              // Admin/Asisten/Dosen - show quiz directly with correct answers
              setQuizStatus("taking");
            }
          } else if (itemType === "ASSIGNMENT") {
            setAssignmentBlocks(detailData.builder_fields || []);
            setContentTitle(detailData.title || "Tugas");
          } else {
            setQuizQuestions([]);
            setAssignmentBlocks([]);
            setContentTitle(detailData.title || "");
            if (detailData.builder_fields && detailData.builder_fields.length > 0) {
              const blocks: { type: string; content: string; sort_order: number }[] = [];
              detailData.builder_fields.forEach((field: any) => {
                if (field.type === "richtext" && field.content) {
                  blocks.push({ type: "richtext", content: field.content, sort_order: field.sort_order });
                } else if (field.type === "video" && field.content) {
                  const videoId = field.content.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=|youtu.be\/)([a-zA-Z0-9_-]{11})/)?.[1];
                  if (videoId) {
                    blocks.push({ type: "video", content: videoId, sort_order: field.sort_order });
                  }
                } else if (field.type === "image" && field.content) {
                  blocks.push({ type: "image", content: field.content, sort_order: field.sort_order });
                }
              });
              blocks.sort((a, b) => a.sort_order - b.sort_order);
              setContentBlocks(blocks);
            }
          }
          setCurrentArticle({ id: detailData.id, title: detailData.title, type: "SUB_SUB_SECTION", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
          setContent("");
        }
      } catch (error) {
        console.error("Error fetching article:", error);
      }
    };
    fetchArticleContent();
  }, [idKursus, contentType, contentId, sections]);

  // DEBUG: Auto-complete article when viewed by student
  useEffect(() => {
    console.log("🔵 [DEBUG] useEffect fired", {
      isStudent,
      itemType,
      contentType,
      contentId,
      idKursus,
      url: pathname
    });
    if (!isStudent) return;
    if (itemType !== "ARTICLE") return;

    const markAsComplete = async () => {
      try {
        const apiType = contentType === "sub-section" ? "sub-section" : "sub-sub-section";
        console.log("🚀 Calling markContentComplete:", { idKursus, apiType, contentId });
        const response = await markContentComplete(idKursus, apiType, contentId);
        console.log("✅ markContentComplete response:", response);
        addCompletedItem(contentId);
      } catch (error) {
        console.error("❌ Error marking content complete:", error);
        // Try to parse error response
        if (error instanceof Response) {
          const text = await error.text();
          console.error("Response body:", text);
        }
      }
    };

    markAsComplete();
  }, [isStudent, itemType, contentType, contentId, idKursus]);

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
        {/* Render QUIZ - Role-based rendering */}
        {itemType === "QUIZ" && (
          <>
            {quizStatus === "loading" && (
              <div className="flex justify-center py-12">
                <div className="animate-pulse text-neutral2">Loading...</div>
              </div>
            )}

            {quizStatus === "start" && (
              <StartAttemptScreen
                quizTitle={quizTitle}
                questionCount={quizQuestions.length}
                quizQuestions={quizQuestions}
                onStart={() => setQuizStatus("taking")}
                isUnlimitedAttempt={contentType === "sub-section" || contentType === "sub-sub-section"}
                attemptsUsed={attemptState?.attempts_used ?? 0}
                attemptsLeft={attemptState?.attempts_left ?? null}
                maxAttempts={attemptState?.max_attempts ?? null}
                passingGrade={attemptState?.passing_grade ?? null}
              />
            )}

            {quizStatus === "taking" && (
              <QuizForm
                questions={quizQuestions}
                isAdminOrAsisten={isAdminOrAsisten}
                quizTitle={quizTitle}
                onSubmit={async (answers) => {
                  try {
                    const response = await submitQuizAnswer(
                      idKursus,
                      contentType,
                      contentId,
                      answers
                    );
                    // Re-fetch my-submission untuk dapat answers + updated attempt state
                    const mySubmission = await getQuizSubmission(idKursus, contentType, contentId);
                    const submissionData = mySubmission.data || mySubmission;
                    setAttemptState(submissionData);
                    setSubmittedAnswers(submissionData.answers || []);
                    setSubmittedAt(submissionData.last_attempted_at || submissionData.attempted_at || "");
                    setQuizScore(String(submissionData.score ?? "0"));
                    setQuizTotalPoints(submissionData.total_points || 0);
                    setQuizStatusApi(submissionData.status || "");
                    setQuizStatus("submitted");

                    // Re-fetch content detail to get updated is_correct values
                    let detailResponse;
                    if (contentType === "sub-section") {
                      detailResponse = await getSubSectionDetail(idKursus, contentId);
                    } else {
                      detailResponse = await getSubSubSectionDetail(idKursus, contentId);
                    }
                    const detailData = detailResponse.data || detailResponse;
                    setQuizQuestions(detailData.builder_fields || []);

                    // Update sidebar progress
                    addCompletedItem(contentId);
                  } catch (error) {
                    console.error("Error submitting quiz:", error);
                    alert("Gagal submitting quiz. Silakan coba lagi.");
                  }
                }}
              />
            )}

            {quizStatus === "submitted" && (
              <QuizResult
                quizTitle={quizTitle}
                questions={quizQuestions}
                answers={submittedAnswers}
                submittedAt={submittedAt}
                score={quizScore}
                totalPoints={quizTotalPoints}
                status={quizStatusApi}
                onReAttempt={() => setQuizStatus("start")}
                attemptsUsed={attemptState?.attempts_used}
                attemptsLeft={attemptState?.attempts_left}
                bestScore={attemptState?.best_score}
              />
            )}
          </>
        )}

        {/* Render ASSIGNMENT */}
        {itemType === "ASSIGNMENT" && (
          <div className="space-y-6">
            <h1 className="text-xl font-semibold text-neutral1 mb-1 pt-4 pl-4">{contentTitle}</h1>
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
                  <img src={block.content} alt="" style={{ maxWidth: "720px", margin: "0 auto", borderRadius: "8px" }} />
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
            <h1 className="text-xl font-semibold text-neutral1 mb-6 pt-4 pl-4">{contentTitle}</h1>
            <div className="space-y-8">
              {contentBlocks.map((block, index) => (
                <div key={index}>
                  {block.type === "richtext" && (
                    <div
                      className="prose prose-sm max-w-none px-5"
                      dangerouslySetInnerHTML={{ __html: marked.parse(block.content || "") as string }}
                    />
                  )}
                  {block.type === "video" && block.content && (
                    <div style={{ display: "flex", justifyContent: "center" }}>
                      <div style={{ width: "100%", maxWidth: "720px" }}>
                        <iframe
                          src={`https://www.youtube.com/embed/${block.content}`}
                          style={{ width: "100%", aspectRatio: "16/9", borderRadius: "8px", display: "block" }}
                          frameBorder="0"
                          allowFullScreen
                        />
                      </div>
                    </div>
                  )}
                  {block.type === "image" && (
                    <img src={block.content} alt="" style={{ maxWidth: "720px", width: "100%", display: "block", margin: "0 auto", borderRadius: "8px" }} />
                  )}
                  {(block.type === "file_upload" || block.type === "file") && (
                    <div className="border-2 border-dashed border-gray-200 rounded-lg min-h-[120px] flex flex-col items-center justify-center bg-neutral5">
                      <svg className="w-10 h-10 text-neutral3 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                      <p className="text-sm text-neutral3">File upload</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}