export interface ClassroomAssignmentSummary {
  id: number;
  title: string;
  type?: string;
  start_time?: string;
  end_time?: string;
  deadline?: string;
  submission_id?: number;
  status?: string;
  is_uploaded?: boolean;
  tasks?: { is_submitted?: boolean } | null;
}
