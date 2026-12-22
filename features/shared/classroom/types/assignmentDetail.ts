export interface AssignmentField {
  id: number;
  type: string;
  is_locked: boolean;
  sort_order?: number;
  content?: string;
  file_url?: string;
  file_name?: string;
  points?: number | null;
}

export interface ClassroomAssignmentData {
  title: string;
  start_time?: string;
  end_time?: string;
  builder_fields?: AssignmentField[];
}

export interface SubmittedAnswer {
  builder_field_id: number;
  value_text: string;
  score?: number | string;
}

export type AssignmentDetailStatus = "archived" | "open" | "overdue" | "submitted" | "pending" | "graded";
