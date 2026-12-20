import {
  getAssignmentDetailAssistant,
  getSubmissionsAssistant,
  gradeSubmissionByFieldsAssistant,
} from "@/app/api/penugasan";
import type { AssignmentSubmission } from "../types/assignmentSubmission";
import type { Scores, SubmissionField } from "../types/submissionDetail";
import { assignmentScorePayload } from "../utils/assignmentSubmission";

export async function loadAssignmentSubmission(classroomId: string, assignmentId: string, submissionId: string) {
  const [assignment, submissions] = await Promise.all([
    getAssignmentDetailAssistant(classroomId, assignmentId),
    getSubmissionsAssistant(classroomId, assignmentId),
  ]);
  const detail = assignment.data?.data ?? assignment.data;
  const builderFields: SubmissionField[] = detail?.builder_fields || [];
  const students: AssignmentSubmission[] = submissions.data?.students ?? submissions.data?.data?.students ?? [];
  return {
    title: String(detail?.title || ""),
    type: String(detail?.type || ""),
    builderFields,
    submission: students.find(student => student.id === Number(submissionId)),
  };
}

export async function saveAssignmentScores(classroomId: string, assignmentId: string, submissionId: string, scores: Scores) {
  const response = await gradeSubmissionByFieldsAssistant(
    classroomId, assignmentId, submissionId, assignmentScorePayload(scores)
  );
  const total = response?.data?.data?.total_score ?? response?.data?.total_score;
  const status = response?.data?.data?.status ?? response?.data?.status;
  return { response, total, status };
}
