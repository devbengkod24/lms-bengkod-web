export interface ClassInformation {
  id: number;
  classroom_id: number;
  title: string;
  description: string;
  created_at?: string;
}

export interface StudentNotificationsResult {
  items: ClassInformation[];
  status: "complete" | "partial" | "failed";
}
