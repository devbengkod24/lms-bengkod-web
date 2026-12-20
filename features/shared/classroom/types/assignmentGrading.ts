export interface AssignmentStudent {
  classroom_name?: string;
  student_id: number;
  student_name: string;
  id: number | null;
  status: string | null;
  total_score: number | null;
  submitted_at: string | null;
  updated_at?: string | null;
  // The legacy force-submit check requires explicit nulls, not missing fields.
  task_id?: number | null;
  submit_date?: string | null;
}

interface AssignmentMeta {
  pagination?: { total_pages?: number };
}

export interface AssignmentOverview {
  assignment_title?: string;
  assignment_type?: string;
  submission_summary?: { total_students: number; submitted: number };
}

export interface AssignmentList extends AssignmentOverview {
  students?: AssignmentStudent[];
}

export interface AssignmentSubmissionsResponse {
  data?: AssignmentList & {
    data?: AssignmentList;
    meta?: AssignmentMeta;
  };
  meta?: AssignmentMeta;
}
