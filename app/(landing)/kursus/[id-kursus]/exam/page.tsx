import { Suspense } from "react";
import { RunningExam } from "@/features/student/exam";

export default async function CourseExamPage({ params }: {
  params: Promise<{ "id-kursus": string }>;
}) {
  const { "id-kursus": courseId } = await params;
  return <Suspense fallback={<p role="status" className="p-6 text-sm">Memuat ujian…</p>}>
    <RunningExam key={courseId} courseId={Number(courseId)} />
  </Suspense>;
}
