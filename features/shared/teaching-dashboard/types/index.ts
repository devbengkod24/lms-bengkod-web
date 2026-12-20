import type { PresenceThisWeek, UpcomingAssignment } from "@/app/interface/DashBoardDosenAsisten";

export type TeachingRole = "asisten" | "dosen";

export interface DashboardProfile {
  role: string;
  name: string;
  identity_code: string;
  image?: string;
}

export interface TeachingClassPage {
  data: {
    id: number;
    name: string;
    student_count: number | null;
  }[];
  meta: { pagination: { total_pages: number; total?: number } };
}


export interface TeachingClassesModel {
  state: { status: "loading" | "error" } | { status: "ready"; result: TeachingClassPage };
  page: number;
  setCurrentPage: (next: number) => void;
  retry: () => void;
}

export interface TeachingView {
  rolePath: TeachingRole;
  header: { name: string; identityCode: string; image?: string | null; initials: string };
  meetings: (Omit<PresenceThisWeek, "meet" | "classroom_id"> & {
    classroom_id?: number;
    date?: string;
    meet?: string;
  })[];
  assignments: UpcomingAssignment[];
  attention: { name: string; detail: string; count: string }[];
  waiting: { student_name: string; classroom_name: string }[];
  waitingCount?: number;
  assignmentCount?: number;
  absences: { name: string; count: number; detail: string }[];
  courses: {
    id: number;
    title: string;
    description: string;
    href: string;
    image_url?: string | null;
  }[];
}
