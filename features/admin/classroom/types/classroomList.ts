import type { Classroom } from "@/features/shared/classroom";

export interface DeleteModalState {
  open: boolean;
  classroomId: number | null;
  classroomName: string;
}

export interface ClassroomActions {
  canDelete: boolean;
  onDelete: (classroom: Classroom) => void;
}
