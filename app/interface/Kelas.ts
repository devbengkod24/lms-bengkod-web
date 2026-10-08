export interface Kelas {
  id: number;
  path: number;
  name: string;
  lecture: string;
  period: string;
  class_category: string;
  description: string;
  time_start: string;
  time_end: string;
  day: string;
  room: string;
  quota: number;
  student_count: number;
  quota_left: number;
  task_percent: string;
  uts_percent: string;
  uas_percent: string;
  start_date: string;
  start_date_formatted: string;
  max_absent: number;
  total_session: number;
  total_attendance_count: number;
  total_absence_count: number;
  total_non_attendance_count: number;
  is_active: boolean;
}

interface Student {
  id: number;
  identity_code: string;
  name: string;
  email: string;
  semester?: number;
  task_score: number;
  uts_score: number;
  uas_score: number;
  course_score?: number | null;
  calculated_score: number;
  saved_score: number | null;
}

export interface Assistant {
  id?: string;
  name: string;
  nim: string;
  image?: string;
}

export interface Lecturer {
  name: string;
  npp?: string;
  image?: string;
}

export interface ClassroomData {
  students: Student[];
  assistants: Assistant[];
  lecture: Lecturer;
  classroom: Kelas;
  presences: Presence[];
  courses: Courses[];
  assignments: Assignment[];
  class_informations: ClassInformation[];
}

export interface ClassFormData {
  name: string;
  lecture_id?: number;
  path_id?: number;
  period_id?: number;
  class_category_id?: number;
  description: string;
  quota?: number;
  day?: number;
  time_start: string;
  time_end: string;
  room: string;
  task_percent?: number;
  uts_percent?: number;
  uas_percent?: number;
  start_date: string;
  end_class?: string;
  max_absent?: number;
  total_class_session?: number;
  // V3 free class fields
  is_free?: boolean;
  start_class?: string;
  course_percent?: number;
  assignment_percent?: number;
  // V3 premium class fields
  assistants?: number[];
}

// V3 list classroom response (GET /v3/admin/classrooom)
export interface KelasV3 {
  id: number;
  name: string;
  description: string;
  is_free: boolean;
  quota: number;
  day: number;
  day_label: string;
  time_start: string;
  time_end: string;
  room: string;
  start_date: string;
  start_date_formatted: string;
  start_class: string | null;
  end_class: string | null;
  task_percent: string;
  uts_percent: string;
  uas_percent: string;
  course_percent: number;
  assignment_percent: number;
  max_absent: number;
  is_active: boolean;
  student_count: number;
  quota_left: number;
  period_label: string;
  path_id: number;
  class_category_id: number;
  lecture_id: number;
  period_id: number;
  path?: { id: number; name: string };
  classroom_category?: { id: number; name: string };
  classroom_category_name?: string;
  lecture?: { id: number; name: string; npp?: string; image?: string };
  lecture_name?: string;
  period?: { id: number; year: string; semester: string; is_active: boolean };
  courses?: any[];
  presences?: any[];
  students?: any[];
  total_attendance_count?: number;
  total_absence_count?: number;
  total_non_attendance_count?: number;
  total_session?: number;
  created_at?: string;
  updated_at?: string;
  // V3 Classroom History (Phase V3-History)
  is_history?: boolean;
  end_class_status?: "active" | "expired" | "unknown";
}

export interface KelasV3Response {
  data: KelasV3[];
  meta: {
    status_code: number;
    success: boolean;
    message: string;
    pagination: {
      total: number;
      count: number;
      per_page: number;
      current_page: number;
      total_pages: number;
      last_page: number;
      links: { next: string | null; previous: string | null };
    };
  };
}

export interface Presence {
  id: number;
  lecture: {
    identity_code: string;
    name: string;
    role: string;
  };
  student_count: number;
  time_start: string;
  time_end: string;
  day: string;
  room: string;
  week: number;
  attendance_count: number;
  absence_count: number;
  presence_date: string;
  presence_date_formatted: string;
  is_enabled: number;
  is_enabled_label: string;
  qr_is_generated: number;
  qr_code: string;
  qr_generated_at: string;
  qr_expired_at: string;
}

export interface StudentAttendanceStatistic {
  totalPresence: number;
  attended: number;
  attended_percentage: number;
  absent: number;
  absent_percentage: number;
  unattended: number;
  unattended_percentage: number;
}

export interface StudentPresence extends Presence {
  attendance_status?: number;
  attendance_status_label?: string;
  non_attendance_count?: number;
}

export interface pagination {
  total: number;
  count: number;
  per_page: number;
  current_page: number;
  total_pages: number;
  links: {
    next: string | null;
    previous: string | null;
  };
}

export interface Assignment {
  id: string;
  title: string;
  type: string;
  description: string;
  start_time: string;
  end_time?: string; // v3 API uses end_time instead of deadline
  file?: string | null; // v3 belum mengirim berkas
  deadline: string;
  student?: {
    total_submitted: number;
    student_need_to_submit: number;
  };
  submission_summary?: {
    total_students: number;
    submitted: number;
    pending_grading: number;
    graded: number;
  };
}

export interface AssignmentResponse {
  data: Assignment[];
  meta: {
    status_code: number;
    success: boolean;
    message: string;
    pagination: pagination;
  };
}

export interface Courses {
  id: number;
  title: string;
  image: string;
  author: string;
  description: string;
  first_article_id: number;
}

export interface Meta {
  status_code: number;
  success: boolean;
  message: string;
  pagination: Pagination;
}

export interface Pagination {
  total: number;
  count: number;
  per_page: number;
  current_page: number;
  total_pages: number;
  links: Links;
}

export interface Links {
  next: string | null;
  previous: string | null;
}

export interface KelasRespon {
  data: Kelas[];
  meta: Meta;
}

export interface ClassRoomRespon {
  data: ClassroomData;
  meta: Meta;
}

export interface ClassInformation {
  id?: number;
  title: string;
  description: string;
}

export interface EditFormClassroom {
  name: string;
  lecture_id: number;
  period_id: number;
  path_id: number;
  class_category_id: number;
  description: string;
  day: number;
  time_start: string;
  time_end: string;
  room: string;
  quota: number;
  task_percent: number;
  uts_percent: number;
  uas_percent: number;
  max_absent: number;
  start_date: string;
  end_class?: string;
}

export interface EditFormClassroomResponse {
  data: EditFormClassroom[];
}

export interface Discussion {
  article_id: number;
  title: string;
  comment: string;
  images: File[];
}
export interface DiscussionReply {
  comment_reply: string;
  images: File[];
}
