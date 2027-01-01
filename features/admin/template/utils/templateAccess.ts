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
      !("title" in detail) || typeof detail.title !== "string" ||
      !("type" in detail) || typeof detail.type !== "string" ||
      !["QUIZ", "ASSIGNMENT", "ARTICLE", "SECTION"].includes(detail.type.toUpperCase()) ||
      !("builder_fields" in detail) || !Array.isArray(detail.builder_fields) ||
      !detail.builder_fields.every(field => typeof field?.type === "string" && field.type.trim())) {
    throw new Error("Detail template tidak sesuai dengan template yang dipilih.");
  }
}
