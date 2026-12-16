import { getStudentClassroomsV2, getStudentDashboardV3 } from "@/app/api/student/dashboard";
import { getClassroomDetail3 } from "@/app/api/student/course";
import type { ClassInformation } from "../types/studentNotifications";

type ClassroomCategory = { classrooms?: { id: number }[] };

const REQUEST_BATCH_SIZE = 4;

export async function getStudentNotifications(isActive: () => boolean): Promise<ClassInformation[]> {
  const [classrooms, dashboard] = await Promise.all([
    getStudentClassroomsV2(),
    // The dashboard only includes the most recent rows, but provides their timestamps.
    getStudentDashboardV3().catch(() => null),
  ]);
  const categories: ClassroomCategory[] = Array.isArray(classrooms.data) ? classrooms.data : [];
  const ids = [...new Set(categories.flatMap(({ classrooms }) =>
    (Array.isArray(classrooms) ? classrooms : []).map(({ id }) => Number(id)).filter((id) => Number.isInteger(id) && id > 0)
  ))];
  const items = new Map<string, ClassInformation>();
  const recent: ClassInformation[] = Array.isArray(dashboard?.data?.informations) ? dashboard.data.informations : [];
  for (const item of recent) items.set(`${item.classroom_id}-${item.id}`, item);

  for (let offset = 0; offset < ids.length && isActive(); offset += REQUEST_BATCH_SIZE) {
    await Promise.all(ids.slice(offset, offset + REQUEST_BATCH_SIZE).map(async (classroomId) => {
      const { data } = await getClassroomDetail3(classroomId);
      const announcements: ClassInformation[] = Array.isArray(data?.class_informations) ? data.class_informations : [];
      for (const item of announcements) {
        const key = `${classroomId}-${item.id}`;
        items.set(key, {
          ...item,
          classroom_id: classroomId,
          created_at: item.created_at ?? items.get(key)?.created_at,
        });
      }
    }));
  }

  return [...items.values()].sort((first, second) => Number(second.id) - Number(first.id));
}
