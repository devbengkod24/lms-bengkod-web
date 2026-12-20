import type { ClassroomDetailModel } from "../hooks/useClassroomDetail";
import type { ClassroomData } from "@/app/interface/Kelas";

export interface UseClassroomOptions {
  classroomId: string;
  role_user: string | undefined;
  access: string | undefined;
}

export interface ActionContext extends UseClassroomOptions {
  kelas: ClassroomData[];
  fetchClassrooms: () => Promise<void>;
}

export type ModuleType = "QUIZ" | "ASSIGNMENT";

export interface ModuleItem {
  id: number;
  title: string;
  type: "section" | "sub-section" | "sub-sub-section";
  builder_fields: { needs_manual_grading: boolean; is_auto_graded: boolean }[];
  submission_summary: {
    total_students: number;
    submitted: number;
    pending_grading: number;
    graded: number;
  };
}

export interface ModuleCourse {
  course_id: number;
  course_name: string;
  items: ModuleItem[];
}

export interface ModuleListResponse {
  courses: ModuleCourse[];
}

export interface DetailProps {
  model: ClassroomDetailModel;
  item: ClassroomData;
}
