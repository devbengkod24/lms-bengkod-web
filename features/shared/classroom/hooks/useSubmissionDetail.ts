import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useDashboardRouteRole } from "@/app/lib/useDashboardRouteRole";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { fetchSubmissionDetail, gradeSubmission, gradeSubmissionWithStatus } from "../services/submissionDetailService";
import type { ModuleType } from "../types/classroomDetail";
import type { Scores, StudentSubmission, SubmissionField } from "../types/submissionDetail";
import { initialScores, manualScores } from "../utils/submissionGrading";

export function useSubmissionDetail(type: ModuleType) {
  const { assignmentId, submissionId, detail } = useParams<{
    assignmentId: string; submissionId: string; detail: string;
  }>();
  const assistant = useDashboardRouteRole() === "asisten";
  const searchParams = useSearchParams();
  const courseId = searchParams.get("courseId") || "";
  const itemType = searchParams.get("type") || "section";
  const [questions, setQuestions] = useState<SubmissionField[]>([]);
  const [submission, setSubmission] = useState<StudentSubmission | null>(null);
  const [scores, setScores] = useState<Scores>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");

  useEffect(() => {
    if (!courseId || !assignmentId) return;
    let active = true;
    setLoading(true);
    fetchSubmissionDetail(courseId, itemType, assignmentId, submissionId)
      .then(result => {
        if (!active) return;
        setTitle(result.title);
        setQuestions(result.questions);
        setSubmission(result.submission);
        setScores(initialScores(result.submission));
      })
      .catch(() => { if (active) setSubmission(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [courseId, itemType, assignmentId, submissionId]);

  function handleScoreChange(id: number, value: number) {
    setScores(prev => ({ ...prev, [id]: value }));
  }

  async function handleSave() {
    if (!submission || String(submission.id) !== submissionId) return;
    setSaving(true);
    try {
      const payload = manualScores(type, questions, submission, scores);
      const result = assistant
        ? await gradeSubmissionWithStatus(submissionId, payload)
        : { total: await gradeSubmission(submissionId, payload), status: undefined };
      setSubmission(prev => {
        if (!prev || prev.id !== submission.id) return prev;
        return { ...prev, total_score: result.total ?? prev.total_score, status: result.status ?? prev.status };
      });
      toast.success("Nilai berhasil disimpan");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal menyimpan nilai"));
    } finally {
      setSaving(false);
    }
  }

  return {
    assistant, type, title, classroomId: detail, assignmentId, itemType,
    questions, submission, scores, loading, saving, handleSave, handleScoreChange,
  };
}

export type SubmissionDetailModel = ReturnType<typeof useSubmissionDetail>;
