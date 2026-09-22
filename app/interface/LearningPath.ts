export interface Course {
  id: number;
  title: string;
  image: string;
  background_image: string;
  author: string;
  brief_description: string;
  description: string;
  level: string;
  rating: number;
  student_count: number;
  module_count: number;
}

export interface RoadmapStep {
  step: number;
  title: string;
  description: string;
  course: Course;
}

// Define the path interface
export interface Path {
  id: number;
  name: string;
  description: string;
}

// Define the data interface for the response
export interface DataPath {
  path: DetailPathResponse;
  roadmap: RoadmapStep[];
}

// Define the meta interface for the response
export interface Meta {
  status_code: number;
  success: boolean;
  message: string;
}

// kelas aktif
export interface ListKelasPath {
  id: number;
  name: string;
  lecture: string;
  period: string;
  description: string;
  time_start: string;
  time_end: string;
  day: string;
  room: string;
  quota: number;
  student_count: number;
}

export interface ListKelasPathResponse {
  data: ListKelasPath[];
}

// Define the main response interface
export interface PathResponse {
  data: DataPath;
}

export interface MenuPath {
  id: number;
  name: string;
}

export interface ResponMenuPath {
  data: MenuPath;
}
export interface LastReadArticle {
  id: number;
  title: string;
}

export interface LastCourse {
  id: number;
  title: string;
  image: string;
  last_read_article: LastReadArticle;
}

export interface PathCertificate {
  certificate_url: string;
  certificate_code: string;
}

export interface DetailPathResponse {
  id: number;
  name: string;
  description: string;
  short_description: string | null;
  type_path: "free" | "premium" | null;
  image: string;
  background_image: string | null;
  author: string | null;
  url_trailer: string | null;
  category: string | null;
  path_category?: {
    id: number;
    name: string;
  } | null;
  path_category_id?: number | null;
  is_enrolled: boolean;
  enrollment_path_status?:
    | "enrolled"
    | "available_free"
    | "available_premium"
    | "available_mixed"
    | "not_eligible";
  last_course: LastCourse | null;
  progress_percentage: number;
  certificate: PathCertificate | null;
  created_at: string;
  updated_at: string;
}

export interface Lecture {
  lecture_id: number;
  name: string;
}

export interface CourseDetails {
  id: number;
  lecture: Lecture;
  image: string;
  background_image: string;
  title: string;
  author: string;
  url_trailer: string;
  brief_description: string;
  tools: string;
  teaching_method: string;
  level: string;
  category: string;
  description: string;
  enrollment_status:
    | "enrolled"
    | "available_free"
    | "enrolled_other_path"
    | "requires_admin";
  has_enrolled_in_course: boolean;
  course_progress: number;
  total_article: number;
  last_article_id: number | null;
}

export interface PivotCourseResponse {
  id: number;
  title: string;
  description: string;
  short_description: string | null;
  sort_order: number;
  is_free_eligible: boolean;
  is_enrolled_by_path: boolean;
  background_image: string | null;
  author: string | null;
  url_trailer: string | null;
  category: string | null;
  course: CourseDetails;
}

// V3 Public Path Detail Interfaces
export interface CourseV3Item {
  id: number;
  image: string;
  level: string;
  title: string;
  rating: number;
  brief_description: string | null;
  description?: string | null;
  student_count: number;
  module_count?: number;
}

export interface PathCategoryV3 {
  id: number;
  name: string;
}

export interface PublicPathDetailV3Data {
  id: number;
  name: string;
  description: string;
  short_description: string | null;
  image: string;
  background_image: string | null;
  url_trailer: string | null;
  type_path: "free" | "premium" | null;
  path_category: PathCategoryV3 | null;
  course_count: number;
  classroom_count: number;
  student_count: number;
  courses: CourseV3Item[];
}

export interface PublicPathDetailV3Response {
  data: PublicPathDetailV3Data;
  meta: {
    status_code: number;
    success: boolean;
    message: string;
  };
}
