import { getAssignmentDetailAssistant, getSubmissionsAssistant, postForceSubmit } from "@/app/api/penugasan";
import { createRequestDownload } from "@/app/api/request";
import { getRolePath } from "@/app/lib/getRolePath";
import type { AssignmentSubmissionsResponse } from "../types/assignmentGrading";
import { readAssignmentSubmissions } from "../utils/assignmentGrading";

export async function listAssignmentStudents(
  classroomId: string, assignmentId: string, search: string, page: number, limit: number
) {
  const response: AssignmentSubmissionsResponse = await getSubmissionsAssistant(
    classroomId, assignmentId, search, page, limit
  );
  if (!response) return null;
  const data = response.data;
  const source = Array.isArray(data?.students) ? data : data?.data;
  const overview = {
    assignment_title: source?.assignment_title,
    assignment_type: source?.assignment_type,
    submission_summary: source?.submission_summary,
  };
  return { ...readAssignmentSubmissions(response), overview };
}

export async function getAssignmentDeadline(classroomId: string, assignmentId: string): Promise<string | null> {
  const response = await getAssignmentDetailAssistant(classroomId, assignmentId);
  return response.data?.end_time ?? null;
}

export function downloadAssignmentFiles(classroomId: string, assignmentId: string, role: string) {
  return createRequestDownload(
    `/api/v1/${role}/classrooms/${classroomId}/assignments/${assignmentId}/tasks/download-zip`
  );
}

export function forceSubmitAssignment(classroomId: string, assignmentId: string, id: number, role: string) {
  return postForceSubmit(classroomId, assignmentId, String(id), getRolePath(role));
}
