"use client";

import { useKursusContext } from "@/features/shared/kursus/KursusContext";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { contentLoadError, latestAttemptAnswers, latestAttemptScore } from "@/app/lib/quiz";
import { getQuizSubmission, getSubSectionDetail, getSubSubSectionDetail, submitQuizAnswer, markContentComplete, type MySubmissionResponse } from "../services/lesson";
import type { SubmitAnswer } from "@/app/lib/quiz";
import type { LessonAssignments, LessonBlock, LessonQuestions } from "../types/content";
import { courseNavigationItems } from "../../navigation/courseNavigationItems";
import { readLessonBlocks } from "../utils/lessonBlocks";
import { useLessonAssignment } from "./useLessonAssignment";

export function useLessonContent() {
  const { courseClassroom, sections, setCurrentArticle, addCompletedItem, isClassExpired, activeClassroomId, courseHref } = useKursusContext();
  const router = useRouter();
  const pathname = usePathname();
  const pathParts = pathname.split("/");
  const idKursus = Number(pathParts[2]);
  const segment3 = pathParts[3] || "";
  const segment4 = pathParts[4];

  // quiz/ dan assignment/ punya folder statis sendiri, jadi [type] hanya menerima dua level ini
  let contentType: "sub-section" | "sub-sub-section";
  let contentId: number;
  if (segment3 === "sub-section" && segment4) {
    contentType = "sub-section";
    contentId = Number(segment4);
  } else if (segment3 === "sub-sub-section" && segment4) {
    contentType = "sub-sub-section";
    contentId = Number(segment4);
  } else {
    contentType = "sub-sub-section";
    contentId = Number(segment3) || 0;
  }

  const [contentBlocks, setContentBlocks] = useState<LessonBlock[]>([]);
  const [loadedArticleId, setLoadedArticleId] = useState(0);
  const [itemType, setItemType] = useState<string>("");
  const [quizQuestions, setQuizQuestions] = useState<LessonQuestions>([]);
  const [assignmentBlocks, setAssignmentBlocks] = useState<LessonAssignments>([]);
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
  const [loadError, setLoadError] = useState<{ message: string; retry: boolean } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  // Get user role from cookie
  let userRole = Cookies.get("user_role") || "unknown";
  if (userRole === "assistant") userRole = "asisten";
  if (userRole === "lecture") userRole = "dosen";
  const isStudent = userRole === "student";
  const isAdminOrAsisten = ["admin", "asisten", "dosen"].includes(userRole);

  const assignment = useLessonAssignment(idKursus, contentType, contentId, assignmentBlocks);
  const { applyAssignmentSubmission } = assignment;

  useEffect(() => {
    if (isStudent && !courseClassroom) return;
    let active = true;
    const allItems = courseNavigationItems(sections);
    const matchingType = contentType === "sub-section" ? "SUB_SECTION" : "SUB_SUB_SECTION";
    const index = allItems.findIndex((item) => item.id === contentId && (item.routeType === contentType || item.type === matchingType));
    if (index < 0) {
      if (allItems[0]) router.replace(courseHref(`/kursus/${idKursus}/${allItems[0].routeType}/${allItems[0].id}`));
      else {
        setCurrentArticle(null);
        setContentBlocks([]);
        setItemType("ARTICLE");
      }
      return;
    }

    async function load() {
      try {
        const fetchDetail = contentType === "sub-section" ? getSubSectionDetail : getSubSubSectionDetail;
        const response = await fetchDetail(idKursus, contentId, courseClassroom?.id ?? undefined);
        if (!active) return;
        const data = response.data || response;
        const type = data.item_type || "ARTICLE";
        if (type === "QUIZ" || type === "ASSIGNMENT") {
          const submission: MySubmissionResponse | null = isStudent ? await getQuizSubmission(idKursus, contentType, contentId, courseClassroom?.id ?? null).catch((error) => {
            if (error?.status === 404) return null;
            throw error;
          }) : null;
          if (!active) return;
          if (type === "QUIZ") {
            setQuizQuestions(data.builder_fields || []);
            setQuizTitle(data.title || "Quiz");
            setAttemptState(submission?.submission_id ? submission : null);
            setQuizStatus(!isStudent ? "taking" : submission?.submission_id ? "submitted" : "start");
            if (submission?.submission_id) {
              setSubmittedAnswers(latestAttemptAnswers(submission));
              setSubmittedAt(submission.last_attempted_at || submission.attempted_at || "");
              setQuizScore(String(submission.score ?? "0"));
              setQuizTotalPoints(submission.total_points || 0);
              setQuizStatusApi(submission.status || "");
            }
          } else {
            setAssignmentBlocks(data.builder_fields || []);
            setContentTitle(data.title || "Tugas");
            if (submission?.submission_id) applyAssignmentSubmission(submission);
          }
        } else {
          setQuizQuestions([]);
          setAssignmentBlocks([]);
          setContentTitle(data.title || "");
          setContentBlocks(readLessonBlocks(data, contentId));
          setLoadedArticleId(contentId);
        }
        setItemType(type);
        setCurrentArticle({ id: data.id, title: data.title, type: type === "QUIZ" ? "QUIZ" : matchingType, urlType: contentType,
          prev: allItems[index - 1] ?? null, next: allItems[index + 1] ?? null });
      } catch (error) {
        if (active) setLoadError(contentLoadError(error));
      }
    }
    void load();
    return () => { active = false; };
  }, [courseClassroom, idKursus, contentType, contentId, sections, reloadKey, router, courseHref, setCurrentArticle, isStudent, applyAssignmentSubmission]);

  const completeItem = useRef(addCompletedItem);
  useEffect(() => { completeItem.current = addCompletedItem; }, [addCompletedItem]);

  useEffect(() => {
    if (!isStudent) return;
    if (itemType !== "ARTICLE" || loadedArticleId !== contentId) return;
    if (isClassExpired) return;
    const markAsComplete = async () => {
      try {
        const apiType = contentType === "sub-section" ? "sub-section" : "sub-sub-section";
        await markContentComplete(idKursus, apiType, contentId);
        completeItem.current(contentId, apiType === "sub-section" ? "sub_section" : "sub_sub_section");
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Materi gagal ditandai selesai. Progress belum tersimpan."));
      }
    };
    markAsComplete();
  }, [isStudent, itemType, contentType, contentId, idKursus, isClassExpired, loadedArticleId]);

  async function submitAnswers(answers: SubmitAnswer[]) {
    try {
      await submitQuizAnswer(idKursus, contentType, contentId, answers, activeClassroomId);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal submitting quiz. Silakan coba lagi."));
      return;
    }

    setSubmittedAnswers(answers);
    setQuizStatus("submitted");
    addCompletedItem(contentId, contentType === "sub-section" ? "sub_section" : "sub_sub_section");

    try {
      const submissionData = await getQuizSubmission(idKursus, contentType, contentId, activeClassroomId);
      setAttemptState(submissionData);
      setSubmittedAnswers(latestAttemptAnswers(submissionData));
      setSubmittedAt(submissionData.last_attempted_at || submissionData.attempted_at || "");
      setQuizScore(String(submissionData.score ?? "0"));
      setQuizTotalPoints(submissionData.total_points || 0);
      setQuizStatusApi(submissionData.status || "");
      const detailResponse =
        contentType === "sub-section"
          ? await getSubSectionDetail(idKursus, contentId, activeClassroomId ?? undefined)
          : await getSubSubSectionDetail(idKursus, contentId, activeClassroomId ?? undefined);
      const detailData = detailResponse.data || detailResponse;
      setQuizQuestions(detailData.builder_fields || []);
    } catch {
      toast.warning("Jawaban terkirim, tapi nilai belum bisa dimuat. Muat ulang halaman.");
    }

  }

  return { itemType, contentBlocks, quizQuestions, assignmentBlocks, contentTitle, quizStatus, setQuizStatus, quizTitle, submittedAnswers, submittedAt, quizScore, quizTotalPoints, quizStatusApi, attemptState, loadError, setLoadError, setReloadKey, isStudent, isAdminOrAsisten, isClassExpired, contentId, submitAnswers, assignment };
}
