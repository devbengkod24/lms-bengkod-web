import type { ContentItem, OrderEntry, Section, SubSection } from "../types";


export function moveAndRenumber<T extends { sort_order: number }>(list: T[], from: number, to: number): T[] {
  const next = Array.from(list);
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next.map((entry, index) => ({ ...entry, sort_order: index + 1 }));
}

export function toOrderPayload(list: { id: number }[]): OrderEntry[] {
  return list.map((entry, index) => ({ id: entry.id, sort_order: index + 1 }));
}

type SubUpdate = (sub: SubSection) => SubSection;

function updateSubInList(list: Section[], subId: number, update: SubUpdate): Section[] {
  return list.map((section) => ({
    ...section,
    subSections: (section.subSections || []).map((sub) => (sub.id === subId ? update(sub) : sub)),
  }));
}

const withoutItem = (itemId: number): SubUpdate => (sub) => ({
  ...sub,
  items: (sub.items || []).filter((item) => item.id !== itemId),
});

const withItem = (item: ContentItem, category: SubSection["category"]): SubUpdate => (sub) => ({
  ...sub,
  items: [...(sub.items || []), item],
  category: sub.category ?? category,
});

const withRealItemId = (tempItem: ContentItem, realId: number): SubUpdate => (sub) => ({
  ...sub,
  items: [...(sub.items || []).filter((item) => item.id !== tempItem.id), { ...tempItem, id: realId }],
});

export const inList = {
  removeItem: (list: Section[], subId: number, itemId: number) => updateSubInList(list, subId, withoutItem(itemId)),
  addItem: (list: Section[], subId: number, item: ContentItem, category: SubSection["category"]) =>
    updateSubInList(list, subId, withItem(item, category)),
  replaceItemId: (list: Section[], subId: number, tempItem: ContentItem, realId: number) =>
    updateSubInList(list, subId, withRealItemId(tempItem, realId)),
  removeSubSection: (list: Section[], subId: number) =>
    list.map((section) => ({ ...section, subSections: (section.subSections || []).filter((s) => s.id !== subId) })),
  removeSection: (list: Section[], sectionId: number) => list.filter((section) => section.id !== sectionId),
  addSubSection: (list: Section[], sectionId: number, sub: SubSection) =>
    list.map((section) =>
      section.id === sectionId ? { ...section, subSections: [...(section.subSections || []), sub] } : section,
    ),
  replaceSubSectionId: (list: Section[], sectionId: number, tempId: number, realId: number) =>
    list.map((section) =>
      section.id === sectionId
        ? { ...section, subSections: section.subSections.map((s) => (s.id === tempId ? { ...s, id: realId } : s)) }
        : section,
    ),
  setSubSections: (list: Section[], sectionId: number, subs: SubSection[]) =>
    list.map((section) => (section.id === sectionId ? { ...section, subSections: subs } : section)),
  setItems: (list: Section[], subId: number, items: ContentItem[]) => updateSubInList(list, subId, (sub) => ({ ...sub, items })),
  setPublished: (list: Section[], sectionId: number, published: boolean) =>
    list.map((section) => (section.id === sectionId ? { ...section, is_published: published } : section)),
};

export function sectionOfSubSection(list: Section[], subId: number): Section | undefined {
  return list.find((section) => (section.subSections ?? []).some((sub) => sub.id === subId));
}
