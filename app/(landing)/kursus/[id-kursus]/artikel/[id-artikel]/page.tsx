import { cookies } from "next/headers";
import { StudentCourseArticle } from "@/features/student/course";
import LegacyArticlePage from "./_LegacyArticlePage";

export default async function Page({ params }: { params: Promise<{ "id-kursus": string; "id-artikel": string }> }) {
  const [session, { "id-kursus": courseId, "id-artikel": articleId }] = await Promise.all([cookies(), params]);
  if (session.get("user_role")?.value === "student") {
    return <StudentCourseArticle courseId={Number(courseId)} articleId={Number(articleId)} />;
  }
  return <LegacyArticlePage />;
}
