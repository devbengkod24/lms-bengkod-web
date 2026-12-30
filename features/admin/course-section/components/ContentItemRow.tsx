import { MaterialBadge } from "./MaterialBadge";
import { DragHandle, RowActions } from "./SectionIcons";
import { type DraggableProvided, type DraggableStateSnapshot } from "@hello-pangea/dnd";
import type { ContentItem, Section, SubSection } from "../types";
import { contentEditorUrl } from "../utils/sectionRoutes";
import { realContentId } from "../utils/sectionStorage";
import type { SectionPageState } from "../hooks/useSectionPage";

interface ContentItemRowProps {
  number: string;
  page: SectionPageState;
  section: Section;
  subSection: SubSection;
  item: ContentItem;
  provided5: DraggableProvided;
  snapshot5: DraggableStateSnapshot;
}

export function ContentItemRow({ number, page, section, subSection, item, provided5, snapshot5 }: ContentItemRowProps) {
  return (
    <div ref={provided5.innerRef} {...provided5.draggableProps}
      className={`flex flex-wrap items-center gap-2 py-1 ${snapshot5.isDragging ? "bg-white ring-2 ring-navy100" : ""}`}>
      <DragHandle provided={provided5} name={item.title} onMove={step => page.moveToNeighbor("ITEM", item.id, step)} />
      <span className="text-xs text-muted-foreground">{number}</span>
      <span className="min-w-0 flex-1 break-words">{item.title}</span>
      <MaterialBadge type={item.type} />
      <RowActions name={item.title}
        onEdit={() => {
          window.location.href = contentEditorUrl(window.location.pathname, section, subSection, item, realContentId(item.id));
        }}
        onDelete={() => page.handleOpenDeleteModal(item.id, "article", subSection.id)} />
    </div>
  );
}
