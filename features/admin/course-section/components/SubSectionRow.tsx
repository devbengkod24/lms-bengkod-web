import TypeIcon from "@/features/shared/kursus/section/TypeIcon";
import { type DraggableProvided } from "@hello-pangea/dnd";
import type { Section, SubSection } from "../types";
import { isLeafType } from "../utils/sectionMapping";
import { subSectionEditorUrl } from "../utils/sectionRoutes";
import { realSubSectionId } from "../utils/sectionStorage";
import { ChevronIcon, DragHandle } from "./SectionIcons";
import type { SectionPageState } from "../hooks/useSectionPage";

interface SubSectionRowProps {
  page: SectionPageState;
  section: Section;
  subSection: SubSection;
  subKey: string;
  provided3: DraggableProvided;
}

export function SubSectionRow({ page, section, subSection, subKey, provided3 }: SubSectionRowProps) {
  const { expandedSubSections, handleToggleSubSection, handleOpenDeleteModal, handleOpenModalSubSubSection } = page;

  return (
    <div className="grid grid-cols-[1fr_auto] items-center ml-8">
      {/* LEFT: drag handle + name */}
      <div className="flex items-center gap-2">
        <div
          className="w-6 flex items-center justify-center"
          {...provided3.dragHandleProps}
        >
          <DragHandle />
        </div>

        <div className="px-6 py-3 flex items-center gap-2">
          {subSection.items.length > 0 &&
            !isLeafType(subSection.category) && (
              <span
                onClick={() =>
                  handleToggleSubSection(
                    subKey,
                  )
                }
                className="cursor-pointer p-1 hover:bg-gray-200 rounded"
              >
                <ChevronIcon
                  expanded={
                    !!expandedSubSections[
                    subKey
                    ]
                  }
                />
              </span>
            )}
          <TypeIcon
            type={
              subSection.category
            }
          />
          <span
            className={`font-medium ${!section.is_published ? "line-through opacity-45" : ""}`}
          >
            {subSection.name}
          </span>
        </div>
      </div>
      {/* END LEFT */}

      <div className="px-6 py-3 flex gap-1.5 ml-auto">
        {/* Hanya tampilkan tombol + jika subsection BUKAN quiz/tugas/assignment */}
        {!isLeafType(subSection.category) && (
          <button
            type="button"
            onClick={() =>
              handleOpenModalSubSubSection(
                subSection.id,
                section.id,
              )
            }
            className="bg-green-500 hover:bg-green-600 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
            title="Tambah Item"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="16"
              width="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <line
                x1="12"
                y1="5"
                x2="12"
                y2="19"
              />
              <line
                x1="5"
                y1="12"
                x2="19"
                y2="12"
              />
            </svg>
          </button>
        )}

        <button
          onClick={() => {
            window.location.href = subSectionEditorUrl(window.location.pathname, section, subSection, realSubSectionId(subSection.id));
          }}
          className="bg-yellow2 hover:bg-yellow1 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
          title="Edit Sub Section"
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
              subSection.id,
              "section",
              section.id,
            )
          }
          className="bg-red-500 hover:bg-red-600 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
          title="Delete Sub Section"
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
      {/* END RIGHT */}
    </div>
  );
}
