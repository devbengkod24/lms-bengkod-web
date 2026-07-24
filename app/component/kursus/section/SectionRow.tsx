"use client";

import { useState } from "react";
import { Draggable } from "@hello-pangea/dnd";
import SubsectionRow from "./SubsectionRow";
import SubsectionModal from "./SubsectionModal";

interface Subsection {
  id: string;
  name: string;
  type: "article" | "quiz" | "tugas";
  order: number;
}

interface SectionRowProps {
  section: {
    id: string;
    name: string;
    sort_order: number;
  };
  index: number;
  subsections: Subsection[];
  onEdit: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  onEditSubsection: (subsectionId: string) => void;
  onDeleteSubsection: (subsectionId: string) => void;
  onAddSubsection: (name: string, type: "article" | "quiz" | "tugas") => void;
  baseUrl: string;
}

// Icon components based on type
const TypeIcon = ({ type, size = "sm" }: { type: string; size?: "sm" | "md" }) => {
  const t = type?.toUpperCase();
  const sizeClass = size === "sm" ? "w-6 h-6" : "w-8 h-8";
  const iconSize = size === "sm" ? "w-3 h-3" : "w-4 h-4";

  if (t === "QUIZ") {
    return (
      <div className={`${sizeClass} rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0`}>
        <span className={`${iconSize === "w-3 h-3" ? "text-xs" : "text-sm"} font-bold text-purple-500`}>?</span>
      </div>
    );
  }
  if (t === "ASSIGNMENT" || t === "TUGAS") {
    return (
      <div className={`${sizeClass} rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0`}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`${iconSize} text-orange-500`}
        >
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
          <path d="M9 14l2 2 4-4" />
        </svg>
      </div>
    );
  }
  // default ARTICLE
  return (
    <div className={`${sizeClass} rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0`}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className={`${iconSize} text-blue-500`}
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    </div>
  );
};

const SectionRow: React.FC<SectionRowProps> = ({
  section,
  index,
  subsections,
  onEdit,
  onDelete,
  onEditSubsection,
  onDeleteSubsection,
  onAddSubsection,
  baseUrl,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleToggle = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <>
      <Draggable draggableId={`section-${section.id}`} index={index}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            className={`w-full flex flex-col bg-white border rounded pl-4 mb-2 ${
              snapshot.isDragging ? "shadow-lg" : "hover:bg-gray-50"
            }`}
          >
            {/* Section Header Row */}
            <div className="flex flex-row items-center">
              {/* Drag Handle */}
              <div
                className="w-8 fill-neutral3 flex flex-row items-center cursor-grab"
                {...provided.dragHandleProps}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="24px"
                  viewBox="0 -960 960 960"
                  width="24px"
                  className="block mx-auto"
                >
                  <path d="M360-160q-33 0-56.5-23.5T280-240q0-33 23.5-56.5T360-320q33 0 56.5 23.5T440-240q0 33-23.5 56.5T360-160Zm240 0q-33 0-56.5-23.5T520-240q0-33 23.5-56.5T600-320q33 0 56.5 23.5T680-240q0 33-23.5 56.5T600-160ZM360-400q-33 0-56.5-23.5T280-480q0-33 23.5-56.5T360-560q33 0 56.5 23.5T440-480q0 33-23.5 56.5T360-400Zm240 0q-33 0-56.5-23.5T520-480q0-33 23.5-56.5T600-560q33 0 56.5 23.5T680-480q0 33-23.5 56.5T600-400ZM360-640q-33 0-56.5-23.5T280-720q0-33 23.5-56.5T360-800q33 0 56.5 23.5T440-720q0 33-23.5 56.5T360-640Zm240 0q-33 0-56.5-23.5T520-720q0-33 23.5-56.5T600-800q33 0 56.5 23.5T680-720q0 33-23.5 56.5T600-640Z" />
                </svg>
              </div>

              {/* Expand Toggle - hidden for QUIZ and ASSIGNMENT */}
              {(section as any).type && !["QUIZ", "ASSIGNMENT"].includes((section as any).type.toUpperCase()) && (
                <button
                  onClick={handleToggle}
                  className="p-2 transition-transform duration-200"
                  style={{
                    transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)",
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="7"
                    height="12"
                    viewBox="0 0 7 12"
                    fill="none"
                  >
                    <path
                      d="M1 1L6 6L1 11"
                      stroke="black"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              )}

              {/* Section Name */}
              <TypeIcon type={(section as any).type} />
              <div className="w-full px-6 py-4">{section.name}</div>

              {/* Section Actions */}
              <div className="px-6 py-4 flex gap-2 items-center">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="bg-green-500 hover:bg-green-600 text-white p-1.5 rounded-md transition-all"
                  title="Tambah Subsection"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="16"
                    width="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </button>
                <button
                  onClick={() => onEdit(section.id, section.name)}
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
                  onClick={() => onDelete(section.id)}
                  className="bg-red2 hover:bg-red1 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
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
            </div>

            {/* Subsections List - hidden for QUIZ and ASSIGNMENT */}
            {isExpanded && subsections.length > 0 && (section as any).type && !["QUIZ", "ASSIGNMENT"].includes((section as any).type.toUpperCase()) && (
              <div className="mx-4 mb-4 border-l-2 border-gray-200 pl-4 space-y-2">
                {subsections.map((subsection, subIndex) => (
                  <SubsectionRow
                    key={subsection.id}
                    subsection={subsection}
                    index={subIndex}
                    onEdit={onEditSubsection}
                    onDelete={onDeleteSubsection}
                    onAdd={onAddSubsection}
                    baseUrl={`${baseUrl}/${subsection.id}`}
                  />
                ))}
              </div>
            )}

            {isExpanded && subsections.length === 0 && (section as any).type && !["QUIZ", "ASSIGNMENT"].includes((section as any).type.toUpperCase()) && (
              <div className="mx-4 mb-4 px-4 py-3 text-center text-sm text-gray-500 bg-gray-50 rounded-lg">
                Belum ada subsection
              </div>
            )}
          </div>
        )}
      </Draggable>

      {/* Add Subsection Modal */}
      <SubsectionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        baseUrl={baseUrl}
        onSubmit={onAddSubsection}
      />
    </>
  );
};

export default SectionRow;