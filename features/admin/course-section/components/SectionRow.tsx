import { type DraggableProvided } from "@hello-pangea/dnd";
import type { Section } from "../types";
import { sectionEditorUrl } from "../utils/sectionRoutes";
import { ChevronIcon, DragHandle } from "./SectionIcons";
import type { SectionPageState } from "../hooks/useSectionPage";

interface SectionRowProps {
  page: SectionPageState;
  section: Section;
  providedDraggable: DraggableProvided;
}

export function SectionRow({ page, section, providedDraggable }: SectionRowProps) {
  const { expandedSections, handleToggleSection, handleToggleVisibility, handleOpenUpdateModal, handleOpenDeleteModal, handleOpenModalSubSection } = page;

  return (
    <div className="grid grid-cols-[1fr_auto] items-center bg-white border-b">
      {/* LEFT: drag handle + name + visibility toggle */}
      <div className="flex items-center gap-2">
        <div
          className="w-8 flex items-center justify-center"
          {...providedDraggable.dragHandleProps}
        >
          <DragHandle />
        </div>

        <div className="px-6 py-4 flex items-center gap-2">
          {!["QUIZ", "ASSIGNMENT"].includes(
            section.type?.toUpperCase(),
          ) && (
              <span
                onClick={() =>
                  handleToggleSection(section.id)
                }
                className="cursor-pointer p-1 hover:bg-gray-100 rounded"
              >
                <ChevronIcon
                  expanded={!!expandedSections[section.id]}
                />
              </span>
            )}
          <span
            className={`font-medium ${!section.is_published ? "line-through opacity-45" : ""}`}
          >
            {section.name}
          </span>
          <button
            onClick={() =>
              handleToggleVisibility(section.id)
            }
            className={`p-1 hover:bg-gray-100 rounded transition-all ${!section.is_published ? "text-red-500" : "text-gray-500"}`}
            title={
              !section.is_published
                ? "Show Section"
                : "Hide Section"
            }
          >
            {!section.is_published ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="14"
                width="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="14"
                width="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
      </div>
      {/* END LEFT */}

      {/* RIGHT: action buttons */}
      <div className="flex items-center gap-2 w-[120px] justify-end flex-shrink-0 pr-2">
        {(!section.type ||
          !["QUIZ", "ASSIGNMENT"].includes(
            section.type.toUpperCase(),
          )) && (
            <button
              onClick={() =>
                handleOpenModalSubSection(section.id)
              }
              className="bg-green-500 hover:bg-green-600 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
              title="Tambah Sub Section"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="16"
                width="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          )}

        <button
          onClick={() => {
            const normalizedType =
              section.type?.toUpperCase();
            if (
              normalizedType === "QUIZ" ||
              normalizedType === "ASSIGNMENT"
            ) {
              window.location.href = sectionEditorUrl(window.location.pathname, section, normalizedType.toLowerCase());
            } else {
              handleOpenUpdateModal(
                section.id,
                section.name,
              );
            }
          }}
          className="bg-yellow2 hover:bg-yellow1 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
          title="Edit Section"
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
            handleOpenDeleteModal(section.id, "section")
          }
          className="bg-red-500 hover:bg-red-600 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
          title="Delete Section"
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
