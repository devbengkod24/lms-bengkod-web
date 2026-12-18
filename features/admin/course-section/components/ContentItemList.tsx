import { Draggable, Droppable } from "@hello-pangea/dnd";
import type { Section, SubSection } from "../types";
import type { SectionPageState } from "../hooks/useSectionPage";
import { ContentItemRow } from "./ContentItemRow";

interface ContentItemListProps {
  page: SectionPageState;
  section: Section;
  subSection: SubSection;
}

export function ContentItemList({ page, section, subSection }: ContentItemListProps) {
  return (
    <div className="ml-16 bg-white border-l-2 border-blue-200">
      <Droppable
        droppableId={`items-${subSection.id}`}
        type="ITEM"
      >
        {(provided4) => (
          <div
            {...provided4.droppableProps}
            ref={
              provided4.innerRef
            }
            className="space-y-1 p-2"
          >
            {subSection.items.map(
              (
                item,
                itemIndex,
              ) => (
                <Draggable
                  key={item.id}
                  draggableId={`item-${item.id}`}
                  index={
                    itemIndex
                  }
                >
                  {(provided5, snapshot5) => <ContentItemRow page={page} section={section} subSection={subSection} item={item} provided5={provided5} snapshot5={snapshot5} />}
                </Draggable>
              ),
            )}
            {provided4.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}
