import { cookies } from "next/headers";
import { StudentDiscussion } from "@/features/student/discussion";
import LegacyDiscussionPage from "./_LegacyDiscussionPage";

export default async function Page({ params, searchParams }: {
  params: Promise<{ "id-kursus": string }>;
  searchParams: Promise<{ article?: string }>;
}) {
  const [session, { "id-kursus": courseId }, { article }] = await Promise.all([cookies(), params, searchParams]);
  if (session.get("user_role")?.value === "student") {
    return <StudentDiscussion key={courseId} courseId={Number(courseId)} initialArticle={article ?? ""} />;
  }
  return <LegacyDiscussionPage />;
}
