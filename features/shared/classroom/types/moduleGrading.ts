import type { ModuleType } from "./classroomDetail";

export interface ModuleStudent {
  id: number | null;
  student_id: number;
  student_name: string;
  classroom_id: number;
  classroom_name?: string | null;
  is_cross_classroom?: boolean;
  status: "SUBMITTED" | "PENDING_GRADING" | "GRADED" | null;
  total_score: number | null;
  submitted_at: string | null;
  updated_at?: string | null;
  last_attempted_at?: string | null;
  attempted_at?: string | null;
}

export interface ModuleStudentList {
  title?: string;
  course_id?: number;
  builder_fields?: { needs_manual_grading?: boolean }[];
  students: ModuleStudent[];
}

export interface GradingContext {
  type: ModuleType;
  user: string;
  classroomId: string;
  assignmentId: string;
  itemType: string;
  courseId: string | number;
}
