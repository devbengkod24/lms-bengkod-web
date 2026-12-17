import { getStudentClassroomsV2 } from "@/app/api/student/dashboard";
import { getClassroomDetail3 } from "@/app/api/student/course";

export type ResolvedClassroom = { id: number | null; expired: boolean };

type Classroom = { id: number; path_id?: number | null };
type ClassroomDetail = {
  courses?: ({ id: number } | null)[];
  path?: { id: number } | null;
  path_id?: number | null;
  end_class_status?: string;
  is_history?: boolean;
};

const unresolved: ResolvedClassroom = { id: null, expired: false };

export const chooseCourseClassroomMessage =
  "Kelas untuk kursus ini belum dapat dipastikan. Buka menu Kelas, pilih kelas yang sesuai, lalu buka kembali kursusnya.";

export function requireCourseClassroom(id: number | null): number {
  if (id === null) throw new Error(chooseCourseClassroomMessage);
  return id;
}

export function withCourseClassroom(
  href: string,
  { pathId, classroomId }: { pathId?: string | number | null; classroomId?: string | number | null },
): string {
  const query = new URLSearchParams();
  if (pathId != null) query.set("path_id", String(pathId));
  if (classroomId != null) query.set("classroom_id", String(classroomId));
  return query.size ? href + "?" + query : href;
}

// undefined berarti kelas tidak cocok. null berarti kecocokannya belum diketahui.
async function checkClassroom(room: Classroom, courseId: number, pathId: number | null) {
  try {
    const response = await getClassroomDetail3(room.id);
    const detail = response?.data as ClassroomDetail | undefined;
    if (!Array.isArray(detail?.courses)) return null;
    if (!detail.courses.some((course) => Number(course?.id) === courseId)) return undefined;

    const roomPath = detail.path?.id ?? detail.path_id ?? room.path_id;
    if (pathId !== null && roomPath == null) return null;
    if (pathId !== null && Number(roomPath) !== pathId) return undefined;

    return { id: room.id, expired: detail.is_history === true || detail.end_class_status === "expired" };
  } catch (error) {
    const status = (error as { status?: number } | null)?.status;
    return status === 403 || status === 404 ? undefined : null;
  }
}

export async function resolveClassroomId(
  courseId: number,
  pathId: number | null = null,
  classroomId: number | null = null,
): Promise<ResolvedClassroom> {
  if ([courseId, pathId, classroomId].some((id) => id !== null && (!Number.isSafeInteger(id) || id < 1))) {
    return unresolved;
  }

  if (classroomId !== null) {
    return (await checkClassroom({ id: classroomId }, courseId, pathId)) ?? unresolved;
  }

  try {
    const response = await getStudentClassroomsV2();
    const categories = response?.data as { classrooms?: Classroom[] }[] | undefined;
    if (!Array.isArray(categories)) return unresolved;

    const rooms = new Map<number, Classroom>();
    for (const room of categories.flatMap((category) => category.classrooms ?? [])) {
      if (pathId !== null && room.path_id != null && Number(room.path_id) !== pathId) continue;
      const id = Number(room.id);
      if (Number.isSafeInteger(id) && id > 0) rooms.set(id, { ...room, id });
    }

    const results = await Promise.all([...rooms.values()].map((room) => checkClassroom(room, courseId, pathId)));
    if (results.includes(null)) return unresolved;
    const matches = results.filter(Boolean);
    const active = matches.filter((room) => !room.expired);
    if (active.length === 1) return active[0];
    if (!active.length && matches.length === 1) return matches[0];
  } catch {
    return unresolved;
  }

  return unresolved;
}
