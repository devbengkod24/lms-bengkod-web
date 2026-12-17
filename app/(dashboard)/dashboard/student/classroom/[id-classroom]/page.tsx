import { ClassroomDetail } from "@/features/student/classroom";

export default async function StudentClassroomPage({ params, searchParams }: {
  params: Promise<{ "id-classroom": string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const [{ "id-classroom": classroomId }, { tab }] = await Promise.all([params, searchParams]);
  const initialAnnouncement = tab === "pengumuman";
  return <ClassroomDetail key={`${classroomId}-${initialAnnouncement}`} classroomId={classroomId} initialAnnouncement={initialAnnouncement} />;
}
