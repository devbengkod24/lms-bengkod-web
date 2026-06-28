"use client";
import { useKursusContext } from "@/app/component/kursus/KursusContext";
import { getSubSubSectionDetail, getSubSectionDetail, submitQuizAnswer, getQuizSubmission, markContentComplete, MySubmissionResponse } from "@/app/api/kursus";
import { uploadFile } from "@/app/api/request";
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
import Modal from "@/app/component/general/Modal";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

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
  const { courseId, sections, setCurrentArticle, addCompletedItem, isClassExpired } = useKursusContext();
  const router = useRouter();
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
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File | null>>({});

  // Assignment submission state
  const [isAssignmentSubmitted, setIsAssignmentSubmitted] = useState(false);
  const [assignmentSubmissionStatus, setAssignmentSubmissionStatus] = useState("");
  const [assignmentSubmittedAt, setAssignmentSubmittedAt] = useState("");
  const [assignmentSubmittedAnswers, setAssignmentSubmittedAnswers] = useState<{ builder_field_id: number; value_text: string; score?: string | number }[]>([]);
  const [assignmentScore, setAssignmentScore] = useState<number>(0);
  const [isAssignmentSubmitting, setIsAssignmentSubmitting] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  // Get user role from cookie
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
            if (currentItemFound && !parentSectionPublished && checkData.first_published_sub_section_id) {
              router.push(`/kursus/${idKursus}/sub-section/${checkData.first_published_sub_section_id}`);
              return;
            }
          }
        } catch (e) {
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

        const allItems: { id: number; name: string; type: string }[] = [];
        sections.forEach((section: any) => {
          (section.sub_sections || []).forEach((sub: any) => {
            allItems.push({ id: sub.id, name: sub.title, type: "SUB_SECTION" });
            (sub.sub_sub_sections || []).forEach((subSub: any) => {
              allItems.push({ id: subSub.id, name: subSub.title, type: "SUB_SUB_SECTION" });
            });
          });
        });

        const currentTypeFilter = contentType === "sub-section" ? "SUB_SECTION" : "SUB_SUB_SECTION";
        const currentIndex = allItems.findIndex((a) => a.id === contentId && a.type === currentTypeFilter);
        const prevItem = currentIndex > 0 ? allItems[currentIndex - 1] : null;
        const nextItem = currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

        // ── helper: apply assignment submission data ──
        const applyAssignmentSubmission = (submissionData: any) => {
          setAssignmentSubmissionStatus(submissionData.status || "");
          setAssignmentSubmittedAt(submissionData.last_attempted_at || "");
          setAssignmentSubmittedAnswers(submissionData.answers || []);
          setAssignmentScore(submissionData.score ?? 0);
          setIsAssignmentSubmitted(true);
        };

        if (contentType === "sub-section") {
          const responseDetail = await getSubSectionDetail(idKursus, contentId);
          const detailData = responseDetail.data || responseDetail;
          const itemType = detailData.item_type || "ARTICLE";
          setItemType(itemType);

          if (itemType === "QUIZ") {
            setQuizQuestions(detailData.builder_fields || []);
            setQuizTitle(detailData.title || "Quiz");
            if (isStudent) {
              try {
                const submissionData = await getQuizSubmission(idKursus, contentType, contentId);
                if (submissionData.submission_id) {
                  setSubmittedAnswers(submissionData.answers || []);
                  setSubmittedAt(submissionData.last_attempted_at || submissionData.attempted_at || "");
                  setQuizScore(String(submissionData.score ?? "0"));
                  setQuizTotalPoints(submissionData.total_points || 0);
                  setQuizStatusApi(submissionData.status || "");
                  setQuizStatusApi(submissionData.status || "");
                  setQuizStatus("submitted");
                  setAttemptState(submissionData);
                  setCurrentArticle({ id: detailData.id, title: detailData.title, type: "SUB_SECTION", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
                  return;
                }
              } catch {
                setQuizStatus("start");
                setAttemptState(null);
                setCurrentArticle({ id: detailData.id, title: detailData.title, type: "SUB_SECTION", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
                return;
              }
            } else {
              setQuizStatus("taking");
            }
          } else if (itemType === "ASSIGNMENT") {
            setAssignmentBlocks(detailData.builder_fields || []);
            setContentTitle(detailData.title || "Tugas");
            if (isStudent) {
              try {
                const submissionData = await getQuizSubmission(idKursus, contentType, contentId);
                if (submissionData.submission_id) applyAssignmentSubmission(submissionData);
              } catch { /* belum ada submission */ }
            }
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
                  if (videoId) blocks.push({ type: "video", content: videoId, sort_order: field.sort_order });
                } else if (field.type === "image" && field.content) {
                  blocks.push({ type: "image", content: field.content, sort_order: field.sort_order });
                }
              });
              blocks.sort((a, b) => a.sort_order - b.sort_order);
              setContentBlocks(blocks);
            }
          }
          setCurrentArticle({ id: detailData.id, title: detailData.title, type: "SUB_SECTION", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
          setContent("");
        } else {
          const responseDetail = await getSubSubSectionDetail(idKursus, contentId);
          const detailData = responseDetail.data || responseDetail;
          const itemType = detailData.item_type || "ARTICLE";
          setItemType(itemType);

          if (itemType === "QUIZ") {
            setQuizQuestions(detailData.builder_fields || []);
            setQuizTitle(detailData.title || "Quiz");
            if (isStudent) {
              try {
                const submissionData = await getQuizSubmission(idKursus, contentType, contentId);
                if (submissionData.submission_id) {
                  setSubmittedAnswers(submissionData.answers || []);
                  setSubmittedAt(submissionData.last_attempted_at || submissionData.attempted_at || "");
                  setQuizScore(String(submissionData.score ?? "0"));
                  setQuizTotalPoints(submissionData.total_points || 0);
                  setQuizStatusApi(submissionData.status || "");
                  setQuizStatusApi(submissionData.status || "");
                  setQuizStatus("submitted");
                  setAttemptState(submissionData);
                  setCurrentArticle({ id: detailData.id, title: detailData.title, type: "SUB_SUB_SECTION", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
                  return;
                }
              } catch {
                setQuizStatus("start");
                setAttemptState(null);
                setCurrentArticle({ id: detailData.id, title: detailData.title, type: "SUB_SUB_SECTION", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
                return;
              }
            } else {
              setQuizStatus("taking");
            }
          } else if (itemType === "ASSIGNMENT") {
            setAssignmentBlocks(detailData.builder_fields || []);
            setContentTitle(detailData.title || "Tugas");
            if (isStudent) {
              try {
                const submissionData = await getQuizSubmission(idKursus, contentType, contentId);
                if (submissionData.submission_id) applyAssignmentSubmission(submissionData);
              } catch { /* belum ada submission */ }
            }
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
                  if (videoId) blocks.push({ type: "video", content: videoId, sort_order: field.sort_order });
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

  useEffect(() => {
    if (!isStudent) return;
    if (itemType !== "ARTICLE") return;
    if (isClassExpired) return; 
    const markAsComplete = async () => {
      try {
        const apiType = contentType === "sub-section" ? "sub-section" : "sub-sub-section";
        await markContentComplete(idKursus, apiType, contentId);
        addCompletedItem(contentId);
      } catch (error) {
        console.error("❌ Error marking content complete:", error);
      }
    };
    markAsComplete();
  }, [isStudent, itemType, contentType, contentId, idKursus, isClassExpired]);

  const handleAssignmentSubmit = async () => {
    setIsAssignmentSubmitting(true);
    try {
      const answers: { builder_field_id: number; value_text: string }[] = [];
      for (const block of assignmentBlocks) {
        if (block.is_locked) continue;
        const blockKey = String(block.id);
        if (block.type === "file") {
          const file = uploadedFiles[blockKey];
          if (file) {
            const uploadData = await uploadFile(file);
            answers.push({ builder_field_id: block.id, value_text: uploadData.url });
          }
        }
        if (block.type === "longtext") {
          const textarea = document.querySelector<HTMLTextAreaElement>(`textarea[data-block-id="${block.id}"]`);
          if (textarea?.value) {
            answers.push({ builder_field_id: block.id, value_text: textarea.value });
          }
        }
      }
      const classroomId = Number(Cookies.get("current_classroom_id") ?? 0);
      await submitQuizAnswer(idKursus, contentType, contentId, answers, classroomId);
      const submissionData = await getQuizSubmission(idKursus, contentType, contentId);
      setAssignmentSubmissionStatus(submissionData.status || "");
      setAssignmentSubmittedAt(submissionData.last_attempted_at || "");
      setAssignmentSubmittedAnswers(submissionData.answers || []);
      setAssignmentScore(submissionData.score ?? 0);
      setIsAssignmentSubmitted(true);
      addCompletedItem(contentId);
      toast.success("Jawaban berhasil dikirim!");
    } catch (error) {
      console.error("Submit error:", error);
      toast.error("Gagal mengirim jawaban. Silakan coba lagi.");
    } finally {
      setIsAssignmentSubmitting(false);
    }
  };

  const getAssignmentSubmittedAnswer = (blockId: number) =>
    assignmentSubmittedAnswers.find((a) => a.builder_field_id === blockId)?.value_text || "";

  const getAssignmentSubmittedScore = (blockId: number) =>
    assignmentSubmittedAnswers.find((a) => a.builder_field_id === blockId)?.score ?? 0;

  const isAssignmentPendingGrading = assignmentSubmissionStatus === "PENDING_GRADING";

  const formatAssignmentDate = (dateString: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
    });
  };

  const html = useMemo(() => {
    if (!content) return "";
    return marked.parse(parseYoutube(content), { renderer, breaks: true, gfm: true }) as string;
  }, [content]);

  return (
    <>
      <style>{`
        .markdown-preview img { max-width: 720px !important; width: 100% !important; display: block !important; margin-left: auto !important; margin-right: auto !important; }
        .quiz-radio { width: 18px; height: 18px; border-radius: 50%; border: 2px solid #d1d5db; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: all 0.15s; }
        .quiz-radio.correct { border-color: #185FA5; }
        .quiz-radio.correct::after { content: ''; width: 10px; height: 10px; border-radius: 50%; background-color: #185FA5; }
        .quiz-checkbox { width: 18px; height: 18px; border-radius: 4px; border: 2px solid #d1d5db; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: all 0.15s; }
        .quiz-checkbox.correct { border-color: #185FA5; background-color: #185FA5; }
        .quiz-checkbox.correct::after { content: '✓'; color: white; font-size: 12px; }
      `}</style>
      <div className="max-w-6xl mx-auto px-6 py-6">

        {/* ── QUIZ ── */}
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
                isClassExpired={isClassExpired}
              />
            )}
            {quizStatus === "taking" && (
              <QuizForm
                questions={quizQuestions}
                isAdminOrAsisten={isAdminOrAsisten}
                quizTitle={quizTitle}
                onSubmit={async (answers) => {
                  try {
                    const classroomId = Number(Cookies.get("current_classroom_id") ?? 0);
                    await submitQuizAnswer(idKursus, contentType, contentId, answers, classroomId);
                    const submissionData = await getQuizSubmission(idKursus, contentType, contentId);
                    setAttemptState(submissionData);
                    setSubmittedAnswers(submissionData.answers || []);
                    setSubmittedAt(submissionData.last_attempted_at || submissionData.attempted_at || "");
                    setQuizScore(String(submissionData.score ?? "0"));
                    setQuizTotalPoints(submissionData.total_points || 0);
                    setQuizStatusApi(submissionData.status || "");
                    setQuizStatus("submitted");
                    let detailResponse;
                    if (contentType === "sub-section") {
                      detailResponse = await getSubSectionDetail(idKursus, contentId);
                    } else {
                      detailResponse = await getSubSubSectionDetail(idKursus, contentId);
                    }
                    const detailData = detailResponse.data || detailResponse;
                    setQuizQuestions(detailData.builder_fields || []);
                    if (
                      contentType === "sub-section" ||
                      contentType === "sub-sub-section"
                    ) {
                      addCompletedItem(contentId);
                    }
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
                isClassExpired={isClassExpired}
              />
            )}
          </>
        )}

        {/* ── ASSIGNMENT ── */}
        {itemType === "ASSIGNMENT" && (
          <div className="space-y-6">
            {/* Header */}
            {isAssignmentSubmitted ? (
              <div className=" px-5 py-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-neutral1 mb-1">{contentTitle}</h2>
                    <p className="text-sm text-neutral2">
                      Terkumpul pada {formatAssignmentDate(assignmentSubmittedAt)}
                    </p>
                  </div>
                  {isAssignmentPendingGrading ? (
                    <div className="text-right flex-shrink-0">
                      <div className="flex items-center justify-end gap-2 text-amber-600">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                        <span className="font-medium text-sm">Menunggu Dinilai</span>
                      </div>
                      <p className="text-xs text-neutral3 mt-1">Asisten akan segera menilai</p>
                    </div>
                  ) : (
                    <div className="text-right flex-shrink-0">
                      <div className="flex items-baseline justify-end gap-0.5">
                        <span className="text-3xl font-semibold text-green-600">{assignmentScore}</span>
                        <span className="text-lg text-neutral3">/ 100</span>
                      </div>
                      <p className="text-xs text-neutral3 mt-1">Sudah Dinilai</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <h2 className="text-xl font-semibold text-neutral1 mb-1 pt-4 pl-4">{contentTitle}</h2>
            )}

            {/* Blocks */}
            {assignmentBlocks.map((block, index) => {
              if (block.type === "longtext") {
                const isLocked = block.is_locked ?? true;
                if (isLocked) {
                  return (
                    <div key={block.id || index} className="border-l-4 border-blue-500 bg-white pl-4 pr-4 py-3 rounded-r-lg">
                      <p className="text-[11px] font-semibold tracking-widest text-blue-500 uppercase mb-1.5 m-0">Penugasan</p>
                      <p className="text-[14px] text-gray-800 leading-relaxed m-0 whitespace-pre-wrap">{block.content || "Tidak ada instruksi"}</p>
                    </div>
                  );
                } else {
                  return (
                    <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                      <div className="flex items-center mb-3">
                        <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                          Jawaban
                        </p>
                        {block.points && (
                          <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
                            {isAssignmentSubmitted ? `${Number(getAssignmentSubmittedScore(block.id))} / ${block.points} poin` : `${block.points} poin`}
                          </span>
                        )}
                      </div>
                      {isStudent ? (
                        isAssignmentSubmitted ? (
                          <div className="w-full border border-gray-200 px-3 py-2.5 text-[14px] text-gray-800 bg-gray-50 rounded-lg min-h-[96px] whitespace-pre-wrap">
                            {getAssignmentSubmittedAnswer(block.id) || <span className="text-gray-400 italic">Tidak ada jawaban</span>}
                          </div>
                        ) : (
                          <textarea
                            rows={4}
                            data-block-id={block.id}
                            placeholder="Klik jawaban di sini..."
                            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[14px] text-gray-800 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 resize-y bg-gray-50"
                          />
                        )
                      ) : (
                        <div className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[14px] text-gray-400 bg-gray-50 min-h-[96px] italic">
                          Belum ada jawaban
                        </div>
                      )}
                    </div>
                  );
                }
              }

              if (block.type === "file") {
                const isLocked = block.is_locked ?? true;
                if (isLocked) {
                  const fileConfig = block.content ? JSON.parse(block.content) : {};
                  const hasFile = fileConfig.uploadedFileName;
                  return (
                    <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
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
                          <a href={fileConfig.uploadedFileUrl || "#"} target="_blank" rel="noopener noreferrer" className="text-[13px] text-blue-600 font-medium flex items-center gap-1 hover:underline">
                            Lihat
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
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
                  const blockKey = String(block.id || index);
                  const uploadedFile = uploadedFiles[blockKey] ?? null;
                  return (
                    <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                      <div className="flex items-center mb-3">
                        <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
                          Upload jawaban
                        </p>
                        {block.points && (
                          <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
                            {isAssignmentSubmitted ? `${Number(getAssignmentSubmittedScore(block.id))} / ${block.points} poin` : `${block.points} poin`}
                          </span>
                        )}
                      </div>
                      {isStudent ? (
                        isAssignmentSubmitted ? (
                          (() => {
                            const fileUrl = getAssignmentSubmittedAnswer(block.id);
                            const fileName = fileUrl ? fileUrl.split("/").pop() || "File jawaban" : null;
                            return fileUrl ? (
                              <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                                <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center flex-shrink-0">
                                  <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                                </div>
                                <span className="flex-1 text-[13px] font-medium text-gray-800 truncate">{fileName}</span>
                                <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="text-[13px] text-blue-600 font-medium flex items-center gap-1 hover:underline flex-shrink-0">
                                  Lihat
                                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
                                </a>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                                <span className="text-[13px] text-gray-400 italic">Tidak ada file jawaban</span>
                              </div>
                            );
                          })()
                        ) : (
                          <>
                            <input type="file" id={fileInputId} className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) setUploadedFiles(prev => ({ ...prev, [blockKey]: file })); }} />
                            {!uploadedFile ? (
                              <label htmlFor={fileInputId} className="border-2 border-dashed border-gray-200 rounded-lg min-h-[100px] flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
                                <svg className="w-6 h-6 text-gray-400 mb-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" /></svg>
                                <p className="text-[13px] text-gray-500">Drag & drop file di sini</p>
                                <span className="text-[12px] text-gray-400">atau klik untuk memilih file</span>
                              </label>
                            ) : (
                              <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                                <svg className="w-7 h-7 text-blue-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                                <span className="text-[13px] text-gray-700 truncate flex-1">{uploadedFile.name}</span>
                                <button type="button" onClick={() => { setUploadedFiles(prev => ({ ...prev, [blockKey]: null })); const input = document.getElementById(fileInputId) as HTMLInputElement; if (input) input.value = ""; }} className="text-gray-400 hover:text-gray-600 transition-colors">
                                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                                </button>
                              </div>
                            )}
                          </>
                        )
                      ) : (
                        <div className="border-2 border-dashed border-gray-100 rounded-lg min-h-[100px] flex flex-col items-center justify-center bg-gray-50">
                          <svg className="w-6 h-6 text-gray-300 mb-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" /></svg>
                          <p className="text-[13px] text-gray-300">Belum ada file jawaban</p>
                        </div>
                      )}
                    </div>
                  );
                }
              }

              if (block.type === "richtext") {
                return <div key={block.id || index} className="prose prose-sm max-w-none px-5" dangerouslySetInnerHTML={{ __html: block.content || "" }} />;
              }

              if (block.type === "image") {
                return (
                  <div key={block.id || index} style={{ display: "flex", justifyContent: "center" }}>
                    <img src={block.content} alt="" style={{ maxWidth: "720px", width: "100%", borderRadius: "8px" }} />
                  </div>
                );
              }

              if (block.type === "video" && block.content) {
                return (
                  <div key={block.id || index} style={{ display: "flex", justifyContent: "center" }}>
                    <div style={{ width: "100%", maxWidth: "720px" }}>
                      {block.content.includes("youtube.com") || block.content.includes("youtu.be") ? (
                        <iframe src={block.content.replace("watch?v=", "embed/").replace("youtu.be/", "www.youtube.com/embed/")} style={{ width: "100%", aspectRatio: "16/9", borderRadius: "8px" }} allowFullScreen />
                      ) : (
                        <video src={block.content} controls className="w-full rounded-lg" />
                      )}
                    </div>
                  </div>
                );
              }

              return null;
            })}

            {/* Submit Button - only for student and not yet submitted */}
            {isStudent && !isAssignmentSubmitted && (
              <div className="mt-8 flex justify-end">
                <button
                  onClick={() => setShowSubmitModal(true)}
                  disabled={isAssignmentSubmitting}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors text-sm ${isAssignmentSubmitting
                    ? "bg-neutral4 text-neutral2 cursor-not-allowed"
                    : "bg-primary1 hover:bg-primary2 text-white"
                    }`}
                >
                  {isAssignmentSubmitting ? "Mengirim..." : "Kirim Jawaban"}
                </button>
              </div>
            )}
            <Modal
              isOpen={showSubmitModal}
              onClose={() => setShowSubmitModal(false)}
              title="Konfirmasi Pengiriman"
            >
              <div className="py-4">
                <p className="text-sm text-gray-600 mb-1">Pastikan jawabanmu sudah benar sebelum mengirim.</p>
                <p className="text-sm text-amber-600 font-medium">Jawaban yang sudah dikirim tidak dapat diubah.</p>
              </div>
              <div className="flex justify-end gap-3 pt-2 border-t">
                <button
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Periksa Lagi
                </button>
                <button
                  onClick={() => {
                    setShowSubmitModal(false);
                    handleAssignmentSubmit();
                  }}
                  disabled={isAssignmentSubmitting}
                  className="px-4 py-2 text-sm font-medium text-white bg-primary1 hover:bg-primary2 rounded-lg transition-colors disabled:bg-neutral4"
                >
                  Ya, Kirim Sekarang
                </button>
              </div>
            </Modal>

          </div>
        )}

        {/* ── ARTICLE ── */}
        {itemType === "ARTICLE" && (
          <>
            <h1 className="text-xl font-semibold text-neutral1 mb-6 pt-4 pl-4">{contentTitle}</h1>
            <div className="space-y-8">
              {contentBlocks.map((block, index) => (
                <div key={index}>
                  {block.type === "richtext" && (
                    <div className="prose prose-sm max-w-none px-5" dangerouslySetInnerHTML={{ __html: marked.parse(block.content || "") as string }} />
                  )}
                  {block.type === "video" && block.content && (
                    <div style={{ display: "flex", justifyContent: "center" }}>
                      <div style={{ width: "100%", maxWidth: "720px" }}>
                        <iframe src={`https://www.youtube.com/embed/${block.content}`} style={{ width: "100%", aspectRatio: "16/9", borderRadius: "8px", display: "block" }} frameBorder="0" allowFullScreen />
                      </div>
                    </div>
                  )}
                  {block.type === "image" && (
                    <img src={block.content} alt="" style={{ maxWidth: "720px", width: "100%", display: "block", margin: "0 auto", borderRadius: "8px" }} />
                  )}
                  {(block.type === "file_upload" || block.type === "file") && (
                    <div className="border-2 border-dashed border-gray-200 rounded-lg min-h-[120px] flex flex-col items-center justify-center bg-neutral5">
                      <svg className="w-10 h-10 text-neutral3 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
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
      <ToastContainer />
    </>
  );
}
