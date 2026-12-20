import { classroomPreviewKey } from "./classroomPreview";

export function clearAssignmentDraft(
  classroomId: string, itemId: string, fromPreview: boolean, storage?: Pick<Storage, "removeItem">,
) {
  if (fromPreview) return;
  (storage ?? window.sessionStorage).removeItem(classroomPreviewKey(classroomId, itemId));
}
