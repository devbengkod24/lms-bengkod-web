import type {
  LearningItem,
  LearningItemErrors,
  LearningItemFormValues,
  PreviewRoute,
  PreviewRoutes,
  SectionNode,
} from "../types";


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

// BE mengirim objek {final_quiz_section_id, sections}; array mentah tetap diterima.
function readSectionNodes(data: unknown): SectionNode[] {
  if (Array.isArray(data)) return data;
  const sections = (data as { sections?: unknown } | null)?.sections;
  return Array.isArray(sections) ? sections : [];
}

export function previewRoute(courseId: number, data: unknown): string | undefined {
  const sections = readSectionNodes(data);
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

export function itemPreview(item: LearningItem, routes: PreviewRoutes): PreviewRoute | undefined {
  const courseId = item.course?.id;
  return courseId ? routes[courseId] : { unavailable: "empty" };
}

export function validateLearningItem(form: LearningItemFormValues): LearningItemErrors {
  const errors: LearningItemErrors = {};
  if (!form.title.trim()) errors.title = "Judul wajib diisi";
  if (!form.description.trim()) errors.description = "Deskripsi wajib diisi";
  return errors;
}
