import { cookies } from "next/headers";
import { SectionQuiz } from "@/features/student/course";
import LegacyQuizPage from "./_LegacyQuizPage";

export default async function Page() {
  const session = await cookies();
  return session.get("user_role")?.value === "student" ? <SectionQuiz /> : <LegacyQuizPage />;
}
