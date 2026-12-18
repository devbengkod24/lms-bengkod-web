import { getAdminDetailSection, getAdminDetailSubSection, getAdminDetailSubSubSection } from "@/app/api/admin/course";
import type { PreviewSource } from "../utils/previewData";

export function loadPreviewDetail(source: PreviewSource, id: number): Promise<unknown> {
  if (source === "section") return getAdminDetailSection(id);
  if (source === "subsub") return getAdminDetailSubSubSection(id);
  return getAdminDetailSubSection(id);
}
