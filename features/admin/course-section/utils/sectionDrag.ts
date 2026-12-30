import type { DropResult } from "@hello-pangea/dnd";
import type { OrderEntry, Section, SubSection } from "../types";
import { inList, toOrderPayload } from "./sectionTree";

export type Move = Pick<DropResult, "draggableId" | "source" | "destination" | "type">;
type Group<T> = { id: number; entries: T[] };
type Change = { parent: number; order: OrderEntry[] };
export type DragPlan = { sections: Section[]; changes: Change[] };

export function acceptsMaterial(section: Section, finalId: number | null) {
  return section.type === "SECTION" && section.id !== finalId;
}

export function acceptsItem(sub: SubSection) {
  return sub.category?.toUpperCase() === "ARTICLE";
}

function transfer<T extends OrderEntry>(
  sections: Section[], groups: Group<T>[], prefix: string, move: Move,
  replace: (tree: Section[], id: number, entries: T[]) => Section[],
): DragPlan | null {
  const { source, destination, draggableId, type } = move;
  if (!destination) return null;
  const key = (g: Group<T>) => prefix === "sections" ? prefix : prefix + g.id;
  const from = groups.find(g => key(g) === source.droppableId);
  const to = groups.find(g => key(g) === destination.droppableId);
  if (!from || !to || !Number.isInteger(source.index) || !Number.isInteger(destination.index)) return null;
  const same = from === to;
  const index = destination.index;
  if (index < 0 || index > to.entries.length - Number(same) || (same && source.index === index)) return null;

  const original = from.entries[source.index];
  if (!original || draggableId !== type.toLowerCase() + "-" + original.id) return null;
  const ids = (same ? from.entries : [...from.entries, ...to.entries]).map(entry => entry.id);
  if (ids.some(id => !Number.isSafeInteger(id) || id <= 0) || new Set(ids).size !== ids.length) return null;

  const remaining = [...from.entries];
  remaining.splice(source.index, 1);
  const target = same ? remaining : [...to.entries];
  target.splice(index, 0, original);
  const changes: Change[] = [];
  const apply = (parent: number, entries: T[]) => {
    const numbered = entries.map((entry, i) => ({ ...entry, sort_order: i + 1 }));
    sections = replace(sections, parent, numbered);
    changes.push({ parent, order: toOrderPayload(numbered) });
  };
  // PATCH tujuan memindahkan relasi. Setelah itu rapikan urutan asal, termasuk daftar kosong.
  apply(to.id, target);
  if (!same) apply(from.id, remaining);
  return { sections, changes };
}

export function planDrag(sections: Section[], finalId: number | null, courseId: number, move: Move) {
  if (move.type === "SECTION") {
    return transfer(sections, [{ id: courseId, entries: sections }], "sections", move, (_, __, next) => next);
  }
  const chapters = sections.filter(section => acceptsMaterial(section, finalId));
  if (move.type === "SUBSECTION") {
    return transfer(sections, chapters.map(s => ({ id: s.id, entries: s.subSections })),
      "subsections-", move, inList.setSubSections);
  }
  if (move.type === "ITEM") {
    const parents = chapters.flatMap(s => s.subSections.filter(acceptsItem));
    return transfer(sections, parents.map(s => ({ id: s.id, entries: s.items })),
      "items-", move, inList.setItems);
  }
  return null;
}
