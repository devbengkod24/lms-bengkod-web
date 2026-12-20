import { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useDashboardRouteRole } from "@/app/lib/useDashboardRouteRole";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { loadAssignmentSubmission, saveAssignmentScores } from "../services/assignmentSubmissionService";
import type { AssignmentSubmission } from "../types/assignmentSubmission";
import type { Scores, SubmissionField } from "../types/submissionDetail";
import { assignmentScores } from "../utils/assignmentSubmission";

export function useAssignmentSubmission() {
  const params = useParams();
  const searchParams = useSearchParams();
  const submissionId = String(params["submissionId"]);
  const classroomId = searchParams.get("idClassroom") || "";
  const assignmentId = searchParams.get("idAssignment") || "";
  const assistant = useDashboardRouteRole() === "asisten";
  const [assignment, setAssignment] = useState({ title: "", type: "" });
  const [failed, setFailed] = useState(false);
  const [submissionData, setSubmissionData] = useState<AssignmentSubmission | null>(null);
  const [builderFields, setBuilderFields] = useState<SubmissionField[]>([]);
  const [scores, setScores] = useState<Scores>({});
  const [isSaving, setIsSaving] = useState(false);
  const [totalScore, setTotalScore] = useState<string | number>("0.00");
  const [loading, setLoading] = useState(true);

  const fetchDetail = useCallback(async () => {
    if (assistant) {
      setLoading(true);
      setFailed(false);
    }
    try {
      const result = await loadAssignmentSubmission(classroomId, assignmentId, submissionId);
      if (assistant) setAssignment({ title: result.title, type: result.type });
      setBuilderFields(result.builderFields);
      if (result.submission) {
        setSubmissionData(result.submission);
        setTotalScore(result.submission.total_score ?? "0.00");
        setScores(assignmentScores(result.submission));
      } else if (assistant) {
        setSubmissionData(null);
      }
    } catch (error) {
      if (assistant) setFailed(true);
      toast.error(getApiErrorMessage(error, "Gagal memuat data."));
    } finally {
      setLoading(false);
    }
  }, [assistant, classroomId, assignmentId, submissionId]);

  useEffect(() => {
    void fetchDetail();
  }, [fetchDetail]);

  const handleScoreChange = (fieldId: number, value: number) => {
    setScores(prev => ({ ...prev, [fieldId]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { response, total, status } = await saveAssignmentScores(classroomId, assignmentId, submissionId, scores);
      if (total != null) setTotalScore(String(total));
      if (assistant) {
        setSubmissionData(current => current && ({
          ...current,
          status: status ?? current.status,
          total_score: total ?? current.total_score,
        }));
      }
      toast.success(getApiSuccessMessage(response, "Berhasil menyimpan nilai!"));
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menyimpan nilai."));
    } finally {
      setIsSaving(false);
    }
  };

  return {
    assistant, classroomId, assignmentId, assignment, failed, reload: fetchDetail,
    submissionData, builderFields, scores, totalScore, loading, isSaving, handleScoreChange, handleSave,
  };
}
