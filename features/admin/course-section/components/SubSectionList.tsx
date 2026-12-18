import { Draggable, Droppable } from "@hello-pangea/dnd";
import type { Section } from "../types";
import type { SectionPageState } from "../hooks/useSectionPage";
import { SubSectionItem } from "./SubSectionItem";

interface SubSectionListProps {
  page: SectionPageState;
  section: Section;
}

export function SubSectionList({ page, section }: SubSectionListProps) {
  return (
    <div className="bg-gray-50">
      <Droppable
        droppableId={`subsections-${section.id}`}
        type="SUBSECTION"
      >
        {(provided2) => (
          <div
            {...provided2.droppableProps}
            ref={provided2.innerRef}
            className="pl-4"
          >
            {(section.subSections ?? []).map(
              (subSection, subIndex) => {
                const subKey = `${section.id}-${subSection.id}`;
                return (
                  <Draggable
                    key={subSection.id}
                    draggableId={`subsection-${subSection.id}`}
                    index={subIndex}
                  >
                    {(provided3, snapshot3) => <SubSectionItem page={page} section={section} subSection={subSection} subKey={subKey} provided3={provided3} snapshot3={snapshot3} />}
                  </Draggable>
                );
              },
            )}
            {provided2.placeholder}
            {(section.subSections ?? [])
              .length === 0 && (
                <p className="text-gray-400 text-sm italic px-6 py-4 ml-8">
                  Belum ada sub section
                </p>
              )}
          </div>
        )}
      </Droppable>
    </div>
  );
}
