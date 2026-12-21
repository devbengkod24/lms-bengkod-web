import { Suspense } from "react";
import { ClassroomDetail } from "@/features/student/classroom";

export default async function StudentClassroomPage({ params }: {
  params: Promise<{ "id-classroom": string }>;
}) {
  const { "id-classroom": classroomId } = await params;
  return (
    <Suspense fallback={null}>
      <ClassroomDetail key={classroomId} classroomId={classroomId} />
    </Suspense>
  );
}
