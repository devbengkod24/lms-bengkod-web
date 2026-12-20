export function clearAssignmentDraft(itemId: string, fromPreview: boolean, storage?: Pick<Storage, "removeItem">) {
  if (fromPreview) return;
  const target = storage ?? window.localStorage;
  target.removeItem(`preview_${itemId}`);
  target.removeItem(`tugas_builder_${itemId}`);
}
