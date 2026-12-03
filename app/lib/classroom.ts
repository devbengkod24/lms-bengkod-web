import Cookies from "js-cookie";
import { getStudentClassroomsV2 } from "@/app/api/student/dashboard";
import { getClassroomDetail3 } from "@/app/api/student/course";

const COOKIE = "current_classroom_id";

type ClassroomCheck = { contains: boolean; expired: boolean };

// Hasil cek per pasangan kelas+kursus, disimpan di memori selama tab hidup (hilang saat reload).
// Di level modul karena KursusProvider di-remount setiap ganti tipe konten.
const checks = new Map<string, Promise<ClassroomCheck | null>>();

// null = tidak bisa dipastikan (jaringan/format respons), cookie dibiarkan apa adanya.
const checkClassroom = (classroomId: number, courseId: number): Promise<ClassroomCheck | null> => {
  const key = `${classroomId}:${courseId}`;
  const cached = checks.get(key);
  if (cached) return cached;

  const pending = getClassroomDetail3(classroomId)
    .then((res) => {
      const detail = res.data as { courses?: ({ id: number } | null)[]; end_class_status?: string };
      if (!Array.isArray(detail?.courses)) {
        checks.delete(key);
        return null;
      }
      return {
        contains: detail.courses.some((c) => c?.id === courseId),
        expired: detail.end_class_status === "expired",
      };
    })
    .catch((err: unknown) => {
      const status = (err as { status?: number } | null)?.status;
      if (status === 403 || status === 404) return { contains: false, expired: false };
      checks.delete(key);
      return null;
    });
  checks.set(key, pending);
  return pending;
};

export type ResolvedClassroom = { id: number | null; expired: boolean };

// Pastikan cookie kelas berisi kelas aktif mahasiswa yang path-nya memuat kursus ini.
// force: abaikan hasil cek sebelumnya untuk cookie saat ini (dipakai setelah submit 403).
export const resolveClassroomId = async (
  courseId: number,
  pathId: number | null = null,
  force = false,
): Promise<ResolvedClassroom> => {
  const existing = Number(Cookies.get(COOKIE)) || 0;
  if (force && existing) checks.delete(`${existing}:${courseId}`);

  const current = existing ? await checkClassroom(existing, courseId) : null;
  if (existing && (current === null || (current.contains && !current.expired))) {
    return { id: existing, expired: false };
  }

  let rooms: { id: number; path_id?: number | null }[] = [];
  try {
    const res = await getStudentClassroomsV2();
    const categories = (res?.data ?? []) as { classrooms?: { id: number; path_id?: number | null }[] }[];
    rooms = categories.flatMap((cat) => cat.classrooms ?? []);
  } catch {
    return { id: existing || null, expired: !!current?.expired };
  }
  if (pathId) rooms.sort((a, b) => Number(b.path_id === pathId) - Number(a.path_id === pathId));

  for (const room of rooms) {
    if (room.id === existing) continue;
    const check = await checkClassroom(room.id, courseId);
    if (check?.contains && !check.expired) {
      Cookies.set(COOKIE, String(room.id), { path: "/" });
      return { id: room.id, expired: false };
    }
  }

  // Tidak ada kelas aktif lain: kelas lama yang sudah berakhir tetap dipakai supaya banner "kelas berakhir" tampil.
  if (current?.contains) return { id: existing, expired: true };
  if (existing) Cookies.remove(COOKIE);
  return { id: null, expired: false };
};
