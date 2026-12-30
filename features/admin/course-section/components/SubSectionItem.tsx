import { type DraggableProvided, type DraggableStateSnapshot } from "@hello-pangea/dnd";
import type { Section, SubSection } from "../types";
import type { SectionPageState } from "../hooks/useSectionPage";
import { ContentItemList } from "./ContentItemList";
import { SubSectionRow } from "./SubSectionRow";
import { acceptsItem } from "../utils/sectionDrag";

interface SubSectionItemProps {
  number: string;
  page: SectionPageState;
  section: Section;
  subSection: SubSection;
  subKey: string;
  provided3: DraggableProvided;
  snapshot3: DraggableStateSnapshot;
}

export function SubSectionItem({ number, page, section, subSection, subKey, provided3, snapshot3 }: SubSectionItemProps) {
  const { expandedSubSections } = page;

  return (
    <div
      ref={provided3.innerRef}
      {...provided3.draggableProps}
      className={`border-t border-line first:border-0 ${snapshot3.isDragging ? "bg-white ring-2 ring-navy100" : ""}`}
    >
      <SubSectionRow number={number} page={page} section={section} subSection={subSection} subKey={subKey} provided3={provided3} />

      {(expandedSubSections[subKey] || (page.dragLevel === "item" && acceptsItem(subSection))) &&
        <ContentItemList number={number} page={page} section={section} subSection={subSection} />}
    </div>
  );
}
