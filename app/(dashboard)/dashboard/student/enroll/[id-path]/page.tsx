import { EnrollClassroom } from "@/features/student/enrollment";

export default async function EnrollClassroomPage({ params }: {
  params: Promise<{ "id-path": string }>;
}) {
  const { "id-path": pathId } = await params;
  return <EnrollClassroom key={pathId} pathId={Number(pathId)} />;
}
