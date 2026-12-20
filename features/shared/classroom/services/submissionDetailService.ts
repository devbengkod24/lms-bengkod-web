import { createRequest } from "@/app/api/request";
import type { StudentSubmission, SubmissionField } from "../types/submissionDetail";

export { gradeSubmission, gradeSubmissionWithStatus } from "@/app/api/kursus";

export async function fetchSubmissionDetail(courseId: string, itemType: string, assignmentId: string, submissionId: string) {
  const path = `/api/v3/courses/${courseId}/${itemType}/${assignmentId}`;
  const [moduleResponse, submissionResponse] = await Promise.all([
    createRequest(path), createRequest(`${path}/submissions`),
  ]);
  const detail = moduleResponse.data || moduleResponse;
  const fields: SubmissionField[] = detail.builder_fields || [];
  const submissions: StudentSubmission[] = submissionResponse.data?.submissions || submissionResponse.submissions || [];
  const submission = submissions.find(item => String(item.id) === submissionId) ?? null;
  // Pertahankan urutan dan penggantian ID duplikat dari pemetaan halaman lama.
  const byId: Record<number, SubmissionField> = {};
  fields.forEach(field => { byId[field.id] = field; });
  return { title: String(detail.title || ""), questions: Object.values(byId), submission };
}
