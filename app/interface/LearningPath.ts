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
  path: Path;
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

export interface DetailPathResponse {
  id: number;
  name: string;
  description: string;
  type_path: string;
  image: string;
  last_course: LastCourse;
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
  course_progress: number;
  total_article: number;
  last_article_id: number;
}

export interface PivotCourseResponse {
  id: number;
  title: string;
  description: string;
  sort_order: number;
  course: CourseDetails;
}
