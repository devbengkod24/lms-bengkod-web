import type {
  LearningItem,
  LearningItemErrors,
  LearningItemFormValues,
  PreviewRoutes,
  SectionNode,
} from "../types";

export const INVALID_ITEM_MESSAGE = "Deskripsi wajib diisi";

export function reorderItems(items: LearningItem[], from: number, to: number): LearningItem[] {
  const next = Array.from(items);
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next.map((item, index) => ({ ...item, sort_order: index + 1 }));
}

export function toSortPayload(items: LearningItem[]) {
  return items.map(({ id, sort_order }) => ({ id, sort_order }));
}

const bySortOrder = (a: { sort_order?: number }, b: { sort_order?: number }) =>
  (a.sort_order ?? 0) - (b.sort_order ?? 0);

// BE mengirim data berupa objek {final_quiz_section_id, sections}, bukan array: spread melempar TypeError
// dan rute selalu jatuh ke fallback (perilaku lama, fix/ terpisah).
export function previewRoute(courseId: number, data: unknown): string | undefined {
  const sections = (data || []) as SectionNode[];
  for (const section of [...sections].sort(bySortOrder)) {
    const type = section.type?.toUpperCase();
    if (type === "QUIZ" || type === "ASSIGNMENT") {
      return `/kursus/${courseId}/${type === "QUIZ" ? "quiz" : "assignment"}/${section.id}`;
    }
    if (section.sub_sections && section.sub_sections.length > 0) {
      const firstSub = [...section.sub_sections].sort(bySortOrder)[0];
      if (firstSub?.id) return `/kursus/${courseId}/sub-section/${firstSub.id}`;
    }
  }
  return undefined;
}

export function itemPreviewHref(item: LearningItem, routes: PreviewRoutes): string {
  return item.course?.id && routes[item.course.id]
    ? routes[item.course.id]
    : `/kursus/${item.course?.id}/sub-section/1`;
}

export function validateLearningItem(form: LearningItemFormValues): LearningItemErrors {
  const errors: LearningItemErrors = {};
  if (!form.title.trim()) errors.title = "Judul wajib diisi";
  if (!form.description.trim()) errors.description = "Deskripsi wajib diisi";
  return errors;
}
