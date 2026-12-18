import type { ContentItem, OrderEntry, Section, SubSection, SubSectionMap } from "../types";

// Pohon disimpan dua kali (daftar section dan peta sub-section per section); setiap mutasi menulis keduanya.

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

function updateSubInMap(map: SubSectionMap, subId: number, update: SubUpdate): SubSectionMap {
  const next = { ...map };
  for (const key of Object.keys(next)) {
    const sid = Number(key);
    const subs = next[sid] ?? [];
    const idx = subs.findIndex((s) => s.id === subId);
    if (idx === -1) continue;
    next[sid] = [...subs.slice(0, idx), update(subs[idx]), ...subs.slice(idx + 1)];
  }
  return next;
}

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

export const inMap = {
  removeItem: (map: SubSectionMap, subId: number, itemId: number) => updateSubInMap(map, subId, withoutItem(itemId)),
  addItem: (map: SubSectionMap, subId: number, item: ContentItem, category: SubSection["category"]) =>
    updateSubInMap(map, subId, withItem(item, category)),
  replaceItemId: (map: SubSectionMap, subId: number, tempItem: ContentItem, realId: number) =>
    updateSubInMap(map, subId, withRealItemId(tempItem, realId)),
  removeSubSection: (map: SubSectionMap, subId: number) => {
    const next = { ...map };
    for (const key of Object.keys(next)) {
      next[Number(key)] = (next[Number(key)] ?? []).filter((s) => s.id !== subId);
    }
    return next;
  },
  addSubSection: (map: SubSectionMap, sectionId: number, sub: SubSection) => ({
    ...map,
    [sectionId]: [...(map[sectionId] ?? []), sub],
  }),
  replaceSubSectionId: (map: SubSectionMap, sectionId: number, tempId: number, realId: number) => {
    const next = { ...map };
    const subs = next[sectionId] ?? [];
    const idx = subs.findIndex((s) => s.id === tempId);
    if (idx !== -1) next[sectionId] = [...subs.slice(0, idx), { ...subs[idx], id: realId }, ...subs.slice(idx + 1)];
    return next;
  },
  setSubSections: (map: SubSectionMap, sectionId: number, subs: SubSection[]) => ({ ...map, [sectionId]: subs }),
  setItems: (map: SubSectionMap, sectionKey: number, subIdx: number, items: ContentItem[]) => {
    const subs = [...(map[sectionKey] ?? [])];
    subs[subIdx] = { ...subs[subIdx], items };
    return { ...map, [sectionKey]: subs };
  },
};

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

// Peta dikelompokkan per id section: cari section induk yang memuat sub-section ini.
export function findSectionOfSubSection(map: SubSectionMap, subId: number): number {
  return Number(Object.keys(map).find((sid) => (map[Number(sid)] ?? []).some((s) => s.id === subId)));
}
