import { cookies } from "next/headers";
import { LessonContent } from "@/features/student/course";
import LegacyLessonPage from "./_LegacyLessonPage";

export default async function Page() {
  const session = await cookies();
  return session.get("user_role")?.value === "student" ? <LessonContent /> : <LegacyLessonPage />;
}
