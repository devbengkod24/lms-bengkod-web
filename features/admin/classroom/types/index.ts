import type { SelectLecture, SelectPath } from "@/app/interface/SelectData";
import type { ClassroomCategoryResponse } from "@/app/interface/ClasroomCategory";

export interface AssistantItem {
  id: number;
  name: string;
  nim?: string;
}

interface BaseClassForm {
  name: string;
  path_id: number | undefined;
  start_class: string;
  end_class: string;
  description: string;
  course_percent: number | undefined;
  assignment_percent: number | undefined;
}

export interface FreeClassForm extends BaseClassForm {
  is_free: true;
}

export interface PremiumClassForm extends BaseClassForm {
  is_free: false;
  class_category_id: number | undefined;
  lecture_id: number | undefined;
  day: number | undefined;
  time_start: string;
  time_end: string;
  room: string;
  quota: number | undefined;
  start_date: string;
  max_absent: number | undefined;
  task_percent: number | undefined;
  uts_percent: number | undefined;
  uas_percent: number | undefined;
  assistants: number[];
  total_class_session: number | undefined;
}

export type ClassroomForm = FreeClassForm | PremiumClassForm;

export interface PremiumOptions {
  paths: SelectPath[];
  lectures: SelectLecture[];
  categories: ClassroomCategoryResponse[];
}
