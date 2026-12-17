import { getStudentClassroomsV2, getStudentDashboardV3 } from "@/app/api/student/dashboard";
import { getClassroomDetail3 } from "@/app/api/student/course";
import type { ClassInformation, StudentNotificationsResult } from "../types/studentNotifications";

type ClassroomCategory = { classrooms?: { id: number }[] };
type DashboardResponse = { data?: { informations?: ClassInformation[] }; meta?: { sections?: { informations?: { ok: boolean } } } };

const REQUEST_BATCH_SIZE = 4;
const READ_OPTIONS = { handleMaintenanceLocally: true };

export async function getStudentNotifications(isActive: () => boolean): Promise<StudentNotificationsResult> {
  const [classrooms, dashboard] = await Promise.allSettled([
    getStudentClassroomsV2(READ_OPTIONS),
    getStudentDashboardV3(undefined, READ_OPTIONS),
  ]);
  const categories = classrooms.status === "fulfilled" && Array.isArray(classrooms.value.data)
    ? classrooms.value.data as ClassroomCategory[]
    : null;
  const recent = dashboard.status === "fulfilled" ? dashboard.value as DashboardResponse : null;
  const dashboardAvailable = recent?.meta?.sections?.informations?.ok !== false && Array.isArray(recent?.data?.informations);
  let hasFailure = categories === null || !dashboardAvailable;
  let hasSuccessfulSource = dashboardAvailable;

  const ids = [...new Set((categories ?? []).flatMap(({ classrooms }) =>
    (Array.isArray(classrooms) ? classrooms : []).map(({ id }) => Number(id)).filter((id) => Number.isInteger(id) && id > 0)
  ))];
  if (categories !== null && ids.length === 0) hasSuccessfulSource = true;

  const items = new Map<string, ClassInformation>();
  if (dashboardAvailable) {
    for (const item of recent.data.informations) items.set(`${item.classroom_id}-${item.id}`, item);
  }

  for (let offset = 0; offset < ids.length && isActive(); offset += REQUEST_BATCH_SIZE) {
    const batch = await Promise.allSettled(ids.slice(offset, offset + REQUEST_BATCH_SIZE).map(async (classroomId) => {
      const { data } = await getClassroomDetail3(classroomId, READ_OPTIONS);
      const announcements: ClassInformation[] | null = Array.isArray(data?.class_informations) ? data.class_informations : null;
      return { classroomId, announcements };
    }));
    for (const source of batch) {
      if (source.status === "rejected" || source.value.announcements === null) {
        hasFailure = true;
        continue;
      }
      hasSuccessfulSource = true;
      const { classroomId, announcements } = source.value;
      for (const item of announcements) {
        const key = `${classroomId}-${item.id}`;
        items.set(key, {
          ...item,
          classroom_id: classroomId,
          created_at: item.created_at ?? items.get(key)?.created_at,
        });
      }
    }
  }

  return {
    items: [...items.values()].sort((first, second) => Number(second.id) - Number(first.id)),
    status: !hasSuccessfulSource ? "failed" : hasFailure ? "partial" : "complete",
  };
}
