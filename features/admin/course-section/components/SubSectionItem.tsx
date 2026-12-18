import { type DraggableProvided, type DraggableStateSnapshot } from "@hello-pangea/dnd";
import type { Section, SubSection } from "../types";
import type { SectionPageState } from "../hooks/useSectionPage";
import { ContentItemList } from "./ContentItemList";
import { SubSectionRow } from "./SubSectionRow";

interface SubSectionItemProps {
  page: SectionPageState;
  section: Section;
  subSection: SubSection;
  subKey: string;
  provided3: DraggableProvided;
  snapshot3: DraggableStateSnapshot;
}

export function SubSectionItem({ page, section, subSection, subKey, provided3, snapshot3 }: SubSectionItemProps) {
  const { expandedSubSections } = page;

  return (
    <div
      ref={provided3.innerRef}
      {...provided3.draggableProps}
      className={`border-b border-gray-200 last:border-b-0 ${snapshot3.isDragging
        ? "shadow-lg bg-white"
        : ""
        }`}
    >
      {/* ── SubSection Row ── */}
      <SubSectionRow page={page} section={section} subSection={subSection} subKey={subKey} provided3={provided3} />
      {/* ── END SubSection Row ── */}

      {/* ── Items ── */}
      {expandedSubSections[subKey] && <ContentItemList page={page} section={section} subSection={subSection} />}
      {/* ── END Items ── */}
    </div>
  );
}
