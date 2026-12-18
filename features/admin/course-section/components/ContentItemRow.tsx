import TypeIcon from "@/features/shared/kursus/section/TypeIcon";
import { type DraggableProvided, type DraggableStateSnapshot } from "@hello-pangea/dnd";
import type { ContentItem, Section, SubSection } from "../types";
import { contentEditorUrl } from "../utils/sectionRoutes";
import { realContentId } from "../utils/sectionStorage";
import type { SectionPageState } from "../hooks/useSectionPage";

interface ContentItemRowProps {
  page: SectionPageState;
  section: Section;
  subSection: SubSection;
  item: ContentItem;
  provided5: DraggableProvided;
  snapshot5: DraggableStateSnapshot;
}

export function ContentItemRow({ page, section, subSection, item, provided5, snapshot5 }: ContentItemRowProps) {
  const { handleOpenDeleteModal } = page;

  return (
    <div
      ref={
        provided5.innerRef
      }
      {...provided5.draggableProps}
      className={`flex items-center gap-2 bg-gray-50 rounded mb-1 px-2 py-2 ${snapshot5.isDragging
        ? "shadow-lg"
        : ""
        }`}
    >
      <span
        {...provided5.dragHandleProps}
        className="cursor-grab text-gray-400 hover:text-gray-600 flex-shrink-0"
      >
        ⠿
      </span>
      <TypeIcon
        type={
          item.type
        }
      />
      <span className={`flex-1 text-sm ${!section.is_published ? "line-through opacity-45" : ""}`}>
        {
          item.title
        }
      </span>
      <div className="flex items-center gap-1 flex-shrink-0">
        <button
          onClick={() => {
            window.location.href = contentEditorUrl(window.location.pathname, section, subSection, item, realContentId(item.id));
          }}
          className="bg-yellow2 hover:bg-yellow1 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
          title="Edit Item"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="w-4 h-4"
          >
            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </button>
        <button
          onClick={() =>
            handleOpenDeleteModal(
              item.id,
              "article",
              subSection.id,
            )
          }
          className="bg-red-500 hover:bg-red-600 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
          title="Delete Item"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="w-4 h-4"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4h6v2" />
          </svg>
        </button>
      </div>
    </div>
  );
}
