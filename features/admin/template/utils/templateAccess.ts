export function templateListUrl(pathname: string) {
  const role = pathname.split("/")[2] === "superadmin" ? "superadmin" : "admin";
  return `/dashboard/${role}/template`;
}

export function canSaveTemplate(templateId: number | undefined, loadedId: number | null) {
  return templateId === undefined || (templateId > 0 && templateId === loadedId);
}

export function validateTemplateDetail(detail: unknown, id: number) {
  if (!detail || typeof detail !== "object" ||
      !("id" in detail) || Number(detail.id) !== id ||
      !("title" in detail) || typeof detail.title !== "string") {
    throw new Error("Detail template tidak sesuai dengan template yang dipilih.");
  }
}
