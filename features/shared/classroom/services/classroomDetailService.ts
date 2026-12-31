import { normalizeStudents } from "../utils/classroomStudents";
import { createRequest } from "@/app/api/request";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { getAdminDropdownStudents } from "@/app/api/admin/dropdown-select/dropdown";
import { getAllClassroom } from "@/app/api/kelas";
import type { ClassroomData, Assistant } from "@/app/interface/Kelas";
import { getDetailClassroom, getDetailClassroomV3 } from "@/app/api/detailClassroom";
import { getAssigmentAdmin, getAssigmentAssistant } from "@/app/api/penugasan";
import { findAssistantData, getAllStudentData } from "@/app/api/manageUser";

export { deleteAssignmentAdmin, deleteAssignmentAssistant, getQuizListByCourse } from "@/app/api/penugasan";
export { addPresence, deletePresence, updatePresence } from "@/app/api/presensi";

export {
  addStudentClassroom, deleteAssistant, deleteFinalScore, deleteStudentClassroom,
  exportGradesAndAttendance, postAssistant, postFinalScore, updateStudentClassroom,
} from "@/app/api/kelas";
export { deleteInformation, postInformation, updateInformation } from "@/app/api/information";
export { getClassroomWeights, getAssistantClassroomGrades, updateClassroomWeights } from "@/app/api/weights";
export type { AssistantStudentGrade, ClassroomWeights, ClassroomWeightsPayload } from "@/app/api/weights";

export function requestClassroomDetail(
  classroomId: string, role: string | undefined, search: string, page: number, limit: number,
) {
  if (role === "lecture") {
    // Only load tasks after the lecturer's access to the detail has been confirmed.
    return { detail: getDetailClassroom(classroomId, role), assignments: null };
  }
  const assignments = role === "admin"
    ? getAssigmentAdmin(classroomId, search, page, limit)
    : getAssigmentAssistant(classroomId, search, page, limit);
  const detail = role === "admin" || role === "superadmin"
    ? getDetailClassroomV3(classroomId)
    : getDetailClassroom(classroomId, role as string);
  return { assignments, detail };
}

export async function loadLectureAssignments(classroomId: string, search: string, page: number, limit: number) {
  const params = new URLSearchParams({ search, page: String(page), per_page: String(limit) });
  const response = await createRequest(`/api/v3/assistant/classrooms/${classroomId}/assignments?${params}`);
  const totalPages = response?.meta?.pagination?.total_pages;
  if (!Array.isArray(response?.data) || !Number.isInteger(totalPages)) {
    throw new Error("Respons tugas dosen tidak valid");
  }
  return { rows: response.data, totalPages, total: response.meta.pagination.total ?? response.data.length };
}

export function lectureDetailError(error: unknown) {
  const status = error && typeof error === "object" && "status" in error ? error.status : undefined;
  const reason = getApiErrorMessage(error, "").trim().toLowerCase();
  if (reason.includes("kelas sudah tidak aktif")) return "Kelas sudah tidak aktif.";
  if (status === 404 || reason.includes("kelas tidak ditemukan")) return "Kelas tidak ditemukan.";
  if (status === 403) return "Anda tidak memiliki akses ke kelas ini.";
  return "Detail kelas gagal dimuat. Silakan coba lagi.";
}

export async function mapClassroomDetail(rawData: any): Promise<ClassroomData> {
  const classroom = rawData.classroom ?? rawData;
  // Resolve assistants: kalau backend hanya kirim array ID (number),
  // fetch detail tiap ID via findAssistantData supaya dapat name/nim/image.
  const rawAssistants: any[] = rawData.assistants || [];
  const isIdsOnly =
    rawAssistants.length > 0 &&
    typeof rawAssistants[0] !== "object";

  let assistants: Assistant[] = [];

  if (isIdsOnly) {
    const fetched = await Promise.all(
      rawAssistants.map(async (id: number | string) => {
        try {
          const res = await findAssistantData(String(id));
          const d = res?.data?.data ?? res?.data ?? res;
          if (!d) return null;
          return {
            id: String(d.id ?? id),
            name: d.name ?? "",
            nim: d.nim ?? "",
            image: d.image,
          } as Assistant;
        } catch (e) {
          return null;
        }
      }),
    );
    assistants = fetched.filter(
      (a): a is Assistant => a !== null && !!a.name,
    );
  } else {
    assistants = rawAssistants.map((a: any) => ({
      id: a.id !== undefined ? String(a.id) : undefined,
      name: a.name ?? "",
      nim: a.nim ?? "",
      image: a.image,
    }));
  }

  return {
    classroom,
    lecture: classroom.lecture || { name: "", npp: "", image: "" },
    assistants,
    presences: rawData.presences || [],
    students: rawData.students || [],
    courses: rawData.courses || [],
    class_informations: rawData.class_informations || [],
    assignments: rawData.assignments || [],
  };
}

export async function searchClassroomStudents(term: string) {
  try {
    const dropdown = await getAdminDropdownStudents(term);
    const results = normalizeStudents(dropdown?.data);
    if (results.length) return results;
  } catch {
    // The legacy list also supports searches when the dropdown is unavailable.
  }
  const list = await getAllStudentData(term, 1, 5);
  return normalizeStudents(list?.data);
}

export async function searchTransferClasses(term: string, role: string | undefined, currentId?: number) {
  const response = await getAllClassroom(term, 1, 4, role, "all", "latest", "all");
  return Array.isArray(response.data)
    ? response.data.filter((item: { id: number }) => item.id !== currentId)
    : [];
}
