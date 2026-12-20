import { getQuizStudentList } from "@/app/api/penugasan";
import type { ModuleStudentList } from "../types/moduleGrading";

export function getModuleStudents(assignmentId: string, itemType: string, classroomId: string): Promise<ModuleStudentList> {
  return getQuizStudentList(assignmentId, itemType, classroomId || undefined);
}
