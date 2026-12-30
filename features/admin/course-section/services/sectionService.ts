import {
  deleteAdminSectionCourses,
  deleteAdminSubSection,
  deleteAdminSubSubSection,
  getAdminSectionCourse,
  patchReorderSections,
  patchReorderSubSections,
  patchReorderSubSubSections,
  postAdminSectionCourses,
  postAdminSubSection,
  postAdminSubSubSection,
  putAdminSectionCourses,
  putAdminSectionPublish,
} from "@/app/api/admin/course";
import { getApiSuccessMessage } from "@/app/lib/apiErrors";
import { readCourseTitle } from "@/features/shared/kursus/form-builder/course-material";
import type { OrderEntry, SectionTree } from "../types";
import type { DragPlan } from "../utils/sectionDrag";

type Created = { data?: { id?: number }; id?: number } | undefined;

// Galat diteruskan apa adanya: halaman membaca status 404 sebagai kosong.
export async function loadSectionTree(courseId: string): Promise<SectionTree> {
  const response = await getAdminSectionCourse(courseId);
  return {
    courseTitle: readCourseTitle(response),
    finalQuizSectionId: response.data?.final_quiz_section_id ?? null,
    apiSections: response.data.sections,
  };
}

export async function createSection(payload: { course_id: number; title: string; type: string; is_final_quiz?: boolean }) {
  const response = await postAdminSectionCourses(payload);
  return { message: getApiSuccessMessage(response, "Section berhasil ditambahkan"), id: (response as Created)?.id };
}

export async function renameSection(id: number, title: string) {
  return getApiSuccessMessage(await putAdminSectionCourses(id, { title }), "Section berhasil diperbarui");
}

export async function publishSection(id: number, published: boolean) {
  const response = await putAdminSectionPublish(id, published);
  return getApiSuccessMessage(response, published ? "Section berhasil dipublikasi" : "Section berhasil disembunyikan");
}

export async function removeSection(id: number) {
  return getApiSuccessMessage(await deleteAdminSectionCourses(id), "Section berhasil dihapus");
}

export async function removeSubSection(id: number) {
  return getApiSuccessMessage(await deleteAdminSubSection(id), "Sub section berhasil dihapus");
}

export async function removeContent(id: number) {
  return getApiSuccessMessage(await deleteAdminSubSubSection(id), "Konten berhasil dihapus");
}

const createdId = (response: Created) => response?.data?.id ?? response?.id;

export async function createSubSection(payload: { section_id: number; title: string; type: string }) {
  const response: Created = await postAdminSubSection(payload);
  return { message: getApiSuccessMessage(response, "Sub section berhasil ditambahkan"), realId: createdId(response) };
}

export async function createContent(payload: { section_id: number | null; sub_section_id: number; title: string; type: string }) {
  const response: Created = await postAdminSubSubSection(payload);
  return { message: getApiSuccessMessage(response, "Konten berhasil ditambahkan"), realId: createdId(response) };
}

export async function reorderSections(courseId: number, order: OrderEntry[]) {
  return getApiSuccessMessage(await patchReorderSections(courseId, order), "Urutan section berhasil diperbarui");
}

export async function reorderSubSections(sectionId: number, order: OrderEntry[]) {
  return getApiSuccessMessage(await patchReorderSubSections(sectionId, order), "Urutan sub section berhasil diperbarui");
}

export async function reorderContent(subSectionId: number, order: OrderEntry[]) {
  return getApiSuccessMessage(await patchReorderSubSubSections(subSectionId, order), "Urutan item berhasil diperbarui");
}

export async function persistOrder(type: string, changes: DragPlan["changes"]) {
  const reorder = type === "SECTION" ? reorderSections
    : type === "SUBSECTION" ? reorderSubSections : reorderContent;
  let saved = 0;
  let message = "";
  try {
    for (const change of changes) {
      message = await reorder(change.parent, change.order);
      saved++;
    }
    return { ok: true as const, message };
  } catch (error) {
    const status = error?.response?.status ?? error?.status;
    const partial = saved > 0;
    return { ok: false as const, error, status, partial, reload: partial || !status || status === 404 };
  }
}
