import { type DraggableProvided, type DraggableStateSnapshot } from "@hello-pangea/dnd";
import type { Section } from "../types";
import type { SectionPageState } from "../hooks/useSectionPage";
import { SectionRow } from "./SectionRow";
import { SubSectionList } from "./SubSectionList";

interface SectionItemProps {
  page: SectionPageState;
  section: Section;
  providedDraggable: DraggableProvided;
  snapshot: DraggableStateSnapshot;
}

export function SectionItem({ page, section, providedDraggable, snapshot }: SectionItemProps) {
  const { expandedSections } = page;

  return (
    <div
      ref={providedDraggable.innerRef}
      {...providedDraggable.draggableProps}
      className={`w-full flex flex-col bg-white border-b ${snapshot.isDragging ? "shadow-lg" : ""
        }`}
    >
      {/* ── Section Row ── */}
      <SectionRow page={page} section={section} providedDraggable={providedDraggable} />
      {/* ── END Section Row ── */}

      {/* ── Sub Sections ── */}
      {expandedSections[section.id] && <SubSectionList page={page} section={section} />}
      {/* ── END Sub Sections ── */}
    </div>
  );
}
