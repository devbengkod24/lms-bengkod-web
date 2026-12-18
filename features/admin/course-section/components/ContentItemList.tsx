import { Draggable, Droppable } from "@hello-pangea/dnd";
import type { Section, SubSection } from "../types";
import type { SectionPageState } from "../hooks/useSectionPage";
import { ContentItemRow } from "./ContentItemRow";

interface ContentItemListProps {
  number: string;
  page: SectionPageState;
  section: Section;
  subSection: SubSection;
}

export function ContentItemList({ number, page, section, subSection }: ContentItemListProps) {
  return (
    <div className="mb-2 ml-3 border-l border-lineStrong sm:ml-12">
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
            className="pl-2"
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
                  {(provided5, snapshot5) => <ContentItemRow number={`${number}.${itemIndex + 1}`} page={page} section={section} subSection={subSection} item={item} provided5={provided5} snapshot5={snapshot5} />}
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
