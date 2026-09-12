"use client";
import { useKursusContext } from "@/app/component/kursus/KursusContext";
import { getSubSubSectionDetail, getSubSectionDetail, getContentDetail, submitQuizAnswer, getQuizSubmission, markContentComplete, MySubmissionResponse } from "@/app/api/kursus";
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
import AssignmentView from "@/app/component/kursus/assignment/AssignmentView";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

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

  let contentType: "sub-section" | "sub-sub-section" | "quiz" | "assignment";
  let contentId: number;
  if (segment3 === "sub-section" && segment4) {
    contentType = "sub-section";
    contentId = Number(segment4);
  } else if (segment3 === "sub-sub-section" && segment4) {
    contentType = "sub-sub-section";
    contentId = Number(segment4);
  } else if (segment3 === "quiz" && segment4) {
    contentType = "quiz";
    contentId = Number(segment4);
  } else if (segment3 === "assignment" && segment4) {
    contentType = "assignment";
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
    let ignore = false;
    setCurrentArticle(null);
    const fetchArticleContent = async () => {
      try {
        let parentSectionPublished = true;
        let currentItemFound = true;

        try {
          const checkResponse = await fetch(
            `/api/check-section-publish?course_id=${idKursus}&sub_section_id=${contentId}`
          );
          if (ignore) return;
          if (checkResponse.ok) {
            const checkData = await checkResponse.json();
            if (ignore) return;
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
          if (section.type && section.type !== "SECTION") {
            // Section top-level yang bukan container (mis. QUIZ/ASSIGNMENT langsung di top-level),
            // jadi dia sendiri yang navigable — bukan isi sub_sections-nya.
            allItems.push({ id: section.id, name: section.name ?? section.title, type: section.type });
            return;
          }
          (section.sub_sections || []).forEach((sub: any) => {
            const hasSubSub = sub.sub_sub_sections && sub.sub_sub_sections.length > 0;
            if (!hasSubSub) {
              allItems.push({ id: sub.id, name: sub.title, type: "SUB_SECTION" });
            } else {
              (sub.sub_sub_sections || []).forEach((subSub: any) => {
                allItems.push({ id: subSub.id, name: subSub.title, type: "SUB_SUB_SECTION" });
              });
            }
          });
        });

        const currentTypeFilter =
          contentType === "sub-section"
            ? "SUB_SECTION"
            : contentType === "quiz"
              ? "QUIZ"
              : contentType === "assignment"
                ? "ASSIGNMENT"
                : "SUB_SUB_SECTION";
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
          // Jika sub-section ini punya child sub-sub-section (berfungsi sebagai container/folder),
          // redirect langsung ke child pertama
          let matchedSub: any = null;
          sections.forEach((section: any) => {
            (section.sub_sections || []).forEach((sub: any) => {
              if (sub.id === contentId) matchedSub = sub;
            });
          });
          if (matchedSub && matchedSub.sub_sub_sections && matchedSub.sub_sub_sections.length > 0) {
            const firstSubSub = matchedSub.sub_sub_sections[0];
            if (firstSubSub?.id) {
              router.replace(`/kursus/${idKursus}/sub-sub-section/${firstSubSub.id}`);
              return;
            }
          }

          const responseDetail = await getSubSectionDetail(idKursus, contentId);
          if (ignore) return;
          const detailData = responseDetail.data || responseDetail;
          const itemType = detailData.item_type || "ARTICLE";
          setItemType(itemType);

          if (itemType === "QUIZ") {
            setQuizQuestions(detailData.builder_fields || []);
            setQuizTitle(detailData.title || "Quiz");
            if (isStudent) {
              try {
                const submissionData = await getQuizSubmission(idKursus, contentType, contentId);
                if (ignore) return;
                if (submissionData.submission_id) {
                  setSubmittedAnswers(submissionData.answers || []);
                  setSubmittedAt(submissionData.last_attempted_at || submissionData.attempted_at || "");
                  setQuizScore(String(submissionData.score ?? "0"));
                  setQuizTotalPoints(submissionData.total_points || 0);
                  setQuizStatusApi(submissionData.status || "");
                  setQuizStatus("submitted");
                  setAttemptState(submissionData);
                  setCurrentArticle({ id: detailData.id, title: detailData.title, type: "QUIZ", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
                  return;
                }
              } catch {
                if (ignore) return;
                setQuizStatus("start");
                setAttemptState(null);
                setCurrentArticle({ id: detailData.id, title: detailData.title, type: "QUIZ", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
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
                if (ignore) return;
                if (submissionData.submission_id) applyAssignmentSubmission(submissionData);
              } catch { /* belum ada submission */ }
            }
          } else {
            setQuizQuestions([]);
            setAssignmentBlocks([]);
            setContentTitle(detailData.title || "");
            const blocks: { type: string; content: string; sort_order: number }[] = [];
            const rawFields = detailData.builder_fields || detailData.blocks || [];
            if (rawFields && rawFields.length > 0) {
              rawFields.forEach((field: any, idx: number) => {
                const order = field.sort_order ?? field.order ?? (idx + 1);
                if (field.type === "video" && field.content) {
                  const videoId = field.content.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=|youtu.be\/)([a-zA-Z0-9_-]{11})/)?.[1] || field.content;
                  blocks.push({ type: "video", content: videoId, sort_order: order });
                } else if (field.type === "image" && field.content) {
                  blocks.push({ type: "image", content: field.content, sort_order: order });
                } else if (field.type === "file_upload" || field.type === "file") {
                  blocks.push({ type: "file_upload", content: field.content || "", sort_order: order });
                } else if (field.content) {
                  blocks.push({ type: "richtext", content: field.content, sort_order: order });
                }
              });
            } else if (detailData.content || detailData.body) {
              blocks.push({ type: "richtext", content: detailData.content || detailData.body, sort_order: 1 });
            } else if (typeof window !== "undefined") {
              const localData =
                localStorage.getItem(`article_builder_${contentId}`) ||
                localStorage.getItem(`saved_article_${contentId}`) ||
                localStorage.getItem(`article_builder_${idKursus}`);
              if (localData) {
                try {
                  const parsed = JSON.parse(localData);
                  const loadedBlocks = parsed.blocks || (Array.isArray(parsed) ? parsed : []);
                  loadedBlocks.forEach((b: any, idx: number) => {
                    blocks.push({
                      type: b.type || "richtext",
                      content: b.content || "",
                      sort_order: b.order || b.sort_order || (idx + 1),
                    });
                  });
                } catch {}
              }
            }
            blocks.sort((a, b) => a.sort_order - b.sort_order);
            setContentBlocks(blocks);
          }
          setCurrentArticle({ id: detailData.id, title: detailData.title, type: itemType === "QUIZ" ? "QUIZ" : "SUB_SECTION", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
          setContent("");
        } else if (contentType === "quiz" || contentType === "assignment") {
          // Final quiz / final assignment (top-level section)
          const responseDetail = await getContentDetail(idKursus, contentType, contentId);
          if (ignore) return;
          const detailData = responseDetail.data || responseDetail;
          const itemType = detailData.item_type || (contentType === "quiz" ? "QUIZ" : "ASSIGNMENT");
          setItemType(itemType);

          if (itemType === "QUIZ") {
            setQuizQuestions(detailData.builder_fields || []);
            setQuizTitle(detailData.title || "Quiz");
            if (isStudent) {
              try {
                const submissionData = await getQuizSubmission(idKursus, "sub-sub-section", contentId);
                if (ignore) return;
                if (submissionData.submission_id) {
                  setSubmittedAnswers(submissionData.answers || []);
                  setSubmittedAt(submissionData.last_attempted_at || submissionData.attempted_at || "");
                  setQuizScore(String(submissionData.score ?? "0"));
                  setQuizTotalPoints(submissionData.total_points || 0);
                  setQuizStatusApi(submissionData.status || "");
                  setQuizStatus("submitted");
                  setAttemptState(submissionData);
                  setCurrentArticle({ id: detailData.id, title: detailData.title, type: "QUIZ", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
                  return;
                }
              } catch {
                if (ignore) return;
                setQuizStatus("start");
                setAttemptState(null);
                setCurrentArticle({ id: detailData.id, title: detailData.title, type: "QUIZ", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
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
                const submissionData = await getQuizSubmission(idKursus, "sub-sub-section", contentId);
                if (ignore) return;
                if (submissionData.submission_id) applyAssignmentSubmission(submissionData);
              } catch { /* belum ada submission */ }
            }
            setCurrentArticle({ id: detailData.id, title: detailData.title, type: "ASSIGNMENT", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
            setContent("");
          } else {
            setContentTitle(detailData.title || "");
            setCurrentArticle({ id: detailData.id, title: detailData.title, type: contentType === "quiz" ? "QUIZ" : "ASSIGNMENT", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
            setContent("");
          }
        } else {
          const responseDetail = await getSubSubSectionDetail(idKursus, contentId);
          if (ignore) return;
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
                  setQuizStatus("submitted");
                  setAttemptState(submissionData);
                  setCurrentArticle({ id: detailData.id, title: detailData.title, type: "QUIZ", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
                  return;
                }
              } catch {
                setQuizStatus("start");
                setAttemptState(null);
                setCurrentArticle({ id: detailData.id, title: detailData.title, type: "QUIZ", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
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
            const blocks: { type: string; content: string; sort_order: number }[] = [];
            const rawFields = detailData.builder_fields || detailData.blocks || [];
            if (rawFields && rawFields.length > 0) {
              rawFields.forEach((field: any, idx: number) => {
                const order = field.sort_order ?? field.order ?? (idx + 1);
                if (field.type === "video" && field.content) {
                  const videoId = field.content.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=|youtu.be\/)([a-zA-Z0-9_-]{11})/)?.[1] || field.content;
                  blocks.push({ type: "video", content: videoId, sort_order: order });
                } else if (field.type === "image" && field.content) {
                  blocks.push({ type: "image", content: field.content, sort_order: order });
                } else if (field.type === "file_upload" || field.type === "file") {
                  blocks.push({ type: "file_upload", content: field.content || "", sort_order: order });
                } else if (field.content) {
                  blocks.push({ type: "richtext", content: field.content, sort_order: order });
                }
              });
            } else if (detailData.content || detailData.body) {
              blocks.push({ type: "richtext", content: detailData.content || detailData.body, sort_order: 1 });
            } else if (typeof window !== "undefined") {
              const localData =
                localStorage.getItem(`article_builder_${contentId}`) ||
                localStorage.getItem(`saved_article_${contentId}`) ||
                localStorage.getItem(`article_builder_${idKursus}`);
              if (localData) {
                try {
                  const parsed = JSON.parse(localData);
                  const loadedBlocks = parsed.blocks || (Array.isArray(parsed) ? parsed : []);
                  loadedBlocks.forEach((b: any, idx: number) => {
                    blocks.push({
                      type: b.type || "richtext",
                      content: b.content || "",
                      sort_order: b.order || b.sort_order || (idx + 1),
                    });
                  });
                } catch {}
              }
            }
            blocks.sort((a, b) => a.sort_order - b.sort_order);
            setContentBlocks(blocks);
          }
          setCurrentArticle({ id: detailData.id, title: detailData.title, type: itemType === "QUIZ" ? "QUIZ" : "SUB_SUB_SECTION", prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null, next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null });
          setContent("");
        }
      } catch (error) {
        
      }
    };
    fetchArticleContent();
    return () => {
      ignore = true;
    };
  }, [idKursus, contentType, contentId, sections]);

  useEffect(() => {
    if (!isStudent) return;
    if (itemType !== "ARTICLE") return;
    if (isClassExpired) return;
    const markAsComplete = async () => {
      try {
        const apiType = contentType === "sub-section" ? "sub-section" : "sub-sub-section";
        await markContentComplete(idKursus, apiType, contentId);
        addCompletedItem(contentId, apiType === "sub-section" ? "sub_section" : "sub_sub_section");
      } catch (error) {
        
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
      const classroomIdCookie = Cookies.get("current_classroom_id");
      const classroomId = classroomIdCookie ? Number(classroomIdCookie) : undefined;
      const response = await submitQuizAnswer(idKursus, contentType, contentId, answers, classroomId);
      const submissionData = await getQuizSubmission(idKursus, contentType, contentId);
      setAssignmentSubmissionStatus(submissionData.status || "");
      setAssignmentSubmittedAt(submissionData.last_attempted_at || "");
      setAssignmentSubmittedAnswers(submissionData.answers || []);
      setAssignmentScore(submissionData.score ?? 0);
      setIsAssignmentSubmitted(true);
      const completedLevel =
        contentType === "sub-section"
          ? "sub_section"
          : contentType === "sub-sub-section"
            ? "sub_sub_section"
            : "section";
      addCompletedItem(contentId, completedLevel);
      toast.success(getApiSuccessMessage(response, "Jawaban berhasil dikirim!"));
    } catch (error: any) {
      
      toast.error(getApiErrorMessage(error, "Gagal mengirim jawaban. Silakan coba lagi."));
    } finally {
      setIsAssignmentSubmitting(false);
    }
  };

  const getAssignmentSubmittedAnswer = (blockId: number) =>
    assignmentSubmittedAnswers.find((a) => a.builder_field_id === blockId)?.value_text || "";

  const getAssignmentSubmittedScore = (blockId: number) =>
    assignmentSubmittedAnswers.find((a) => a.builder_field_id === blockId)?.score ?? 0;

  const isAssignmentPendingGrading = assignmentSubmissionStatus === "PENDING_GRADING";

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
      <div className="w-full">

        {/* ── QUIZ ── */}
        {itemType === "QUIZ" && (
          <>
            {quizStatus === "loading" && (
              <div className="flex justify-center py-12">
                <div className="animate-pulse text-neutral2">Loading...</div>
              </div>
            )}
            {quizStatus !== "loading" && quizQuestions.length === 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 md:p-8 flex-1 flex flex-col">
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2.5 py-0.5 bg-purple-100 text-purple-700 text-[10px] font-bold tracking-wider rounded uppercase">
                    QUIZ
                  </span>
                  <span className="px-2.5 py-0.5 bg-[#F1F5F9] text-[#64748B] text-[10px] font-bold tracking-wider rounded uppercase">
                    ID {contentId}
                  </span>
                </div>

                <div className="min-h-[200px] flex flex-col items-center justify-center text-center px-4">
                  <svg className="w-12 h-12 text-neutral3 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" />
                  </svg>
                  <p className="text-sm font-medium text-neutral2">Materi belum tersedia</p>
                  <p className="text-xs text-neutral3 mt-1">Konten untuk quiz ini belum ditambahkan.</p>
                </div>
              </div>
            )}
            {quizStatus === "start" && quizQuestions.length > 0 && (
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
                contentId={contentId}
              />
            )}
            {quizStatus === "taking" && quizQuestions.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 md:p-8 flex-1 flex flex-col">
                <QuizForm
                  itemId={contentId}
                  questions={quizQuestions}
                  isAdminOrAsisten={isAdminOrAsisten}
                  quizTitle={quizTitle}
                  onSubmit={async (answers) => {
                    try {
                      const classroomIdCookie = Cookies.get("current_classroom_id");
                      const classroomId = classroomIdCookie ? Number(classroomIdCookie) : undefined;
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
                      } else if (contentType === "quiz" || contentType === "assignment") {
                        detailResponse = await getContentDetail(idKursus, contentType, contentId);
                      } else {
                        detailResponse = await getSubSubSectionDetail(idKursus, contentId);
                      }
                      const detailData = detailResponse.data || detailResponse;
                      setQuizQuestions(detailData.builder_fields || []);
                      if (
                        contentType === "sub-section" ||
                        contentType === "sub-sub-section" ||
                        contentType === "quiz" ||
                        contentType === "assignment"
                      ) {
                        const completedLevel =
                          contentType === "sub-section"
                            ? "sub_section"
                            : contentType === "sub-sub-section"
                              ? "sub_sub_section"
                              : "section";
                        addCompletedItem(contentId, completedLevel);
                      }
                    } catch (error) {
                      
                      toast.error(getApiErrorMessage(error, "Gagal submitting quiz. Silakan coba lagi."));
                    }
                  }}
                />
              </div>
            )}
            {quizStatus === "submitted" && (
              <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 md:p-8 flex-1 flex flex-col">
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
                  contentId={contentId}
                />
              </div>
            )}
          </>
        )}

        {/* ── ASSIGNMENT ── */}
        {itemType === "ASSIGNMENT" && (
          <AssignmentView
            title={contentTitle}
            blocks={assignmentBlocks}
            isStudent={isStudent}
            isSubmitted={isAssignmentSubmitted}
            submittedAt={assignmentSubmittedAt}
            isPendingGrading={isAssignmentPendingGrading}
            score={assignmentScore}
            getSubmittedAnswer={getAssignmentSubmittedAnswer}
            getSubmittedScore={getAssignmentSubmittedScore}
            uploadedFiles={uploadedFiles}
            setUploadedFiles={setUploadedFiles}
            isSubmitting={isAssignmentSubmitting}
            showSubmitModal={showSubmitModal}
            setShowSubmitModal={setShowSubmitModal}
            onConfirmSubmit={handleAssignmentSubmit}
            contentId={contentId}
          />
        )}

        {/* ── ARTICLE ── */}
        {itemType === "ARTICLE" && (
          <>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2.5 py-0.5 bg-[#E8F0FE] text-[#1A73E8] text-[10px] font-bold tracking-wider rounded uppercase">
                ARTICLE
              </span>
              <span className="px-2.5 py-0.5 bg-[#F1F5F9] text-[#64748B] text-[10px] font-bold tracking-wider rounded uppercase">
                ID {contentId}
              </span>
            </div>

            {contentBlocks.length === 0 ? (
              <div className="min-h-[200px] flex flex-col items-center justify-center text-center px-4">
                <svg className="w-12 h-12 text-neutral3 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" />
                </svg>
                <p className="text-sm font-medium text-neutral2">Materi belum tersedia</p>
                <p className="text-xs text-neutral3 mt-1">Konten untuk artikel ini belum ditambahkan.</p>
              </div>
            ) : (
            <div className="space-y-8">
              {contentBlocks.map((block, index) => (
                <div key={index}>
                  {block.type === "richtext" && (
                    <div className="markdown-preview prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: marked.parse(parseYoutube(block.content || ""), { renderer, breaks: true, gfm: true }) as string }} />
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
            )}
          </>
        )}
      </div>
      <ToastContainer />
    </>
  );
}