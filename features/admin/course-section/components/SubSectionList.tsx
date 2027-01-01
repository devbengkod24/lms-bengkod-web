import { Draggable, Droppable } from "@hello-pangea/dnd";
import type { Section } from "../types";
import type { SectionPageState } from "../hooks/useSectionPage";
import { SubSectionItem } from "./SubSectionItem";
import { acceptsMaterial } from "../utils/sectionDrag";

interface SubSectionListProps {
  page: SectionPageState;
  section: Section;
}

export function SubSectionList({ page, section }: SubSectionListProps) {
  return (
    <div className="sm:pl-10">
      <Droppable
        droppableId={`subsections-${section.id}`}
        type="SUBSECTION"
        isDropDisabled={!acceptsMaterial(section, page.finalQuizSectionId)}
      >
        {(provided2) => (
          <div
            {...provided2.droppableProps}
            ref={provided2.innerRef}
            className="px-3 sm:pr-4"
          >
            {(section.subSections ?? []).map(
              (subSection, subIndex) => {
                const subKey = `${section.id}-${subSection.id}`;
                return (
                  <Draggable
                    key={subSection.id}
                    draggableId={`subsection-${subSection.id}`}
                    index={subIndex}
                    isDragDisabled={page.savingOrder}
                  >
                    {(provided3, snapshot3) => <SubSectionItem number={`${page.summary.numbers.get(section.id)}.${subIndex + 1}`} page={page} section={section} subSection={subSection} subKey={subKey} provided3={provided3} snapshot3={snapshot3} />}
                  </Draggable>
                );
              },
            )}
            {provided2.placeholder}
            {(section.subSections ?? [])
              .length === 0 && (
                <p className="py-4 pl-8 !text-sm text-muted-foreground">
                  Bab ini belum punya materi.
                </p>
              )}
          </div>
        )}
      </Droppable>
    </div>
  );
}
