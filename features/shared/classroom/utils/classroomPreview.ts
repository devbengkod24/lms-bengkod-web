import type { TugasDraft } from "../../kursus/form-builder/tugas/tugasModel";
import type { PreviewBlock } from "../../kursus/preview";

type PreviewDraft = Pick<TugasDraft, "title" | "startTime" | "deadline"> & { blocks: PreviewBlock[] };

export function classroomPreviewKey(classroomId: string, itemId: string) {
  return `kelas_tugas_preview_${classroomId}_${itemId}`;
}

export function storeClassroomPreview(
  classroomId: string, itemId: string, draft: TugasDraft, storage: Pick<Storage, "setItem"> = sessionStorage,
) {
  const { assignmentType: type, ...content } = draft;
  storage.setItem(classroomPreviewKey(classroomId, itemId), JSON.stringify({ ...content, type }));
}

export function readClassroomPreview(key: string, storage?: Pick<Storage, "getItem">): PreviewDraft | "error" | null {
  try {
    const raw = (storage ?? sessionStorage).getItem(key);
    if (raw === null) return null;
    const draft: PreviewDraft = JSON.parse(raw);
    if (typeof draft?.title !== "string" || typeof draft.startTime !== "string" || typeof draft.deadline !== "string"
      || !Array.isArray(draft.blocks) || !draft.blocks.every(block =>
        typeof block?.type === "string" && typeof block.id === "string" &&
        typeof block.content === "string" && (block.points == null || typeof block.points === "number")
      )) return "error";
    return draft;
  } catch {
    return "error";
  }
}
