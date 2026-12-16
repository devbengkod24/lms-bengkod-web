import { ClassroomAssignment } from "@/features/student/classroom-assignment";

export default async function StudentAssignmentPage({ params }: {
  params: Promise<{ "id-classroom": string; "id-assignment": string }>;
}) {
  const { "id-classroom": classroomId, "id-assignment": assignmentId } = await params;
  return <ClassroomAssignment key={`${classroomId}-${assignmentId}`} classroomId={classroomId} assignmentId={assignmentId} />;
}
