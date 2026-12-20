import type { TugasDraft } from "../../kursus/form-builder/tugas/tugasModel";

export function classroomPreviewKey(classroomId: string, itemId: string) {
  return `kelas_tugas_preview_${classroomId}_${itemId}`;
}

export function storeClassroomPreview(
  classroomId: string, itemId: string, draft: TugasDraft, storage: Pick<Storage, "setItem"> = sessionStorage,
) {
  const { assignmentType: type, ...content } = draft;
  storage.setItem(classroomPreviewKey(classroomId, itemId), JSON.stringify({ ...content, type }));
}
