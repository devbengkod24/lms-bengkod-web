import { cookies } from "next/headers";
import { SectionAssignment } from "@/features/student/course";
import LegacyAssignmentPage from "./_LegacyAssignmentPage";

export default async function Page() {
  const session = await cookies();
  return session.get("user_role")?.value === "student" ? <SectionAssignment /> : <LegacyAssignmentPage />;
}
