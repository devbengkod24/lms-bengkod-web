import { ExamResult } from "@/features/student/exam";

export default async function CourseExamResultPage({ params }: {
  params: Promise<{ "id-kursus": string }>;
}) {
  const { "id-kursus": courseId } = await params;
  return <ExamResult key={courseId} courseId={Number(courseId)} />;
}
