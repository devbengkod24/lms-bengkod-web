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
  baseUrl: string;
}

const SectionRow: React.FC<SectionRowProps> = ({
  section,
  index,
  subsections,
  onEdit,
  onDelete,
  onEditSubsection,
  onDeleteSubsection,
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
                  className="flex bg-yellow2 rounded-md fill-white hover:bg-yellow1 items-center justify-center transition-all w-7 h-7"
                  title="Edit Section"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="16px"
                    viewBox="0 0 24 24"
                    width="16px"
                  >
                    <path d="M0 0h24v24H0V0z" fill="none" />
                    <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                  </svg>
                </button>
                <button
                  onClick={() => onDelete(section.id)}
                  className="block bg-red2 p-1.5 rounded-md fill-white hover:bg-red1 transition-all"
                  title="Delete Section"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="16px"
                    viewBox="0 0 24 24"
                    width="16px"
                  >
                    <path d="M0 0h24v24H0V0z" fill="none" />
                    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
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
      />
    </>
  );
};

export default SectionRow;