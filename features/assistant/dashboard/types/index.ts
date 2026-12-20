export interface AssistantDashboardData {
  profile: AssistantProfile;
  this_week_meetings: ThisWeekMeeting[];
  upcoming_assignments: UpcomingAssignmentAssistant[];
  student_attention: StudentAttention[];
  presence_report: PresenceReport;
  last_courses: LastCourse[];
}

export interface AssistantProfile {
  id: number;
  name: string;
  identity_code: string;
  image_url: string | null;
}

export interface ThisWeekMeeting {
  presence_id: number;
  classroom_name: string;
  room: string;
  presence_date: string;
  time_start: string;
  time_end: string;
  status: string;
}

export interface UpcomingAssignmentAssistant {
  id: number;
  classroom_name: string;
  title: string;
  deadline: string;
  classroom_id: number;
  student: {
    total_submitted: number;
    student_need_to_submit: number;
  };
}

export interface StudentAttention {
  student_name: string;
  alpha_count: number;
  classroom_name: string;
}

export interface PresenceReport {
  waiting_approval: WaitingApproval[];
  alpha_anomaly: AlphaAnomaly[];
}

export interface WaitingApproval {
  student_name: string;
  reason: string;
  classroom_name: string;
}

export interface AlphaAnomaly {
  student_name: string;
  alpha_count: number;
  classroom_name: string;
}

export interface LastCourse {
  id: number;
  first_article_id: number | null;
  image_url?: string | null;
  course_name: string;
  classroom_name: string[];
}

export interface DashboardProfile {
  role: string;
  name: string;
  identity_code: string;
  image?: string;
}

export interface AssistedClassPage {
  data: { id: number; name: string; student_count: number | null }[];
  meta: { pagination: { total_pages: number } };
}
