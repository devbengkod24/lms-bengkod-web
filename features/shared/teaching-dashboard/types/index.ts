import type { PresenceThisWeek, UpcomingAssignment } from "@/app/interface/DashBoardDosenAsisten";

export interface TeachingDashboardProps {
  loading: boolean;
  rolePath: string;
  header: { name: string; identityCode: string; image?: string | null; initials: string };
  meetings: (Omit<PresenceThisWeek, "meet"> & { meet: string | number })[];
  assignments: UpcomingAssignment[];
  attention: { name: string; initials: string; detail: string; count: string; label: string }[];
  waiting: { student_name: string; classroom_name: string }[];
  waitingCount: number;
  absences: { name: string; count: number; detail: string }[];
  courses: {
    id?: number;
    title: string;
    description: string;
    href?: string;
    image_url?: string | null;
    badge?: string;
    date?: string;
  }[];
}
