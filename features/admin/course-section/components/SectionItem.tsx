import { type DraggableProvided, type DraggableStateSnapshot } from "@hello-pangea/dnd";
import type { Section } from "../types";
import type { SectionPageState } from "../hooks/useSectionPage";
import { SectionRow } from "./SectionRow";
import { SubSectionList } from "./SubSectionList";
import { acceptsMaterial } from "../utils/sectionDrag";

interface SectionItemProps {
  page: SectionPageState;
  section: Section;
  providedDraggable: DraggableProvided;
  snapshot: DraggableStateSnapshot;
}

export function SectionItem({ page, section, providedDraggable, snapshot }: SectionItemProps) {
  const openForDrag = (page.dragLevel === "subsection" || page.dragLevel === "item")
    && acceptsMaterial(section, page.finalQuizSectionId);

  return (
    <article ref={providedDraggable.innerRef} {...providedDraggable.draggableProps}
      className={`mb-3 rounded-xl border bg-white text-sm last:mb-0 ${snapshot.isDragging ? "border-navy700 ring-2 ring-navy100" : "border-line"}`}>
      <SectionRow page={page} section={section} providedDraggable={providedDraggable} />
      {(page.expandedSections[section.id] || openForDrag) && <SubSectionList page={page} section={section} />}
    </article>
  );
}
