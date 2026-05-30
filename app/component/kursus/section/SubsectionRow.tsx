"use client";

import { useState } from "react";
import { Draggable } from "@hello-pangea/dnd";
import SubsectionModal from "./SubsectionModal";

interface Subsection {
  id: string;
  name: string;
  type: "article" | "quiz" | "tugas";
  order: number;
}

interface SubsectionRowProps {
  subsection: Subsection;
  index: number;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  baseUrl: string;
}

const TYPE_COLORS = {
  article: "bg-blue-100 text-blue-700",
  quiz: "bg-purple-100 text-purple-700",
  tugas: "bg-green-100 text-green-700",
};

const TYPE_LABELS = {
  article: "Artikel",
  quiz: "Quiz",
  tugas: "Tugas",
};

const SubsectionRow: React.FC<SubsectionRowProps> = ({
  subsection,
  index,
  onEdit,
  onDelete,
  baseUrl,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <Draggable draggableId={`subsection-${subsection.id}`} index={index}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            className={`flex items-center gap-3 bg-white border rounded-lg px-4 py-3 ${
              snapshot.isDragging ? "shadow-lg" : "hover:bg-gray-50"
            }`}
          >
            {/* Drag Handle */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="20px"
              viewBox="0 -960 960 960"
              width="20px"
              className="fill-neutral3 cursor-grab flex-shrink-0"
            >
              <path d="M360-160q-33 0-56.5-23.5T280-240q0-33 23.5-56.5T360-320q33 0 56.5 23.5T440-240q0 33-23.5 56.5T360-160Zm240 0q-33 0-56.5-23.5T520-240q0-33 23.5-56.5T600-320q33 0 56.5 23.5T680-240q0 33-23.5 56.5T600-160ZM360-400q-33 0-56.5-23.5T280-480q0-33 23.5-56.5T360-560q33 0 56.5 23.5T440-480q0 33-23.5 56.5T360-400Zm240 0q-33 0-56.5-23.5T520-480q0-33 23.5-56.5T600-560q33 0 56.5 23.5T680-480q0 33-23.5 56.5T600-400ZM360-640q-33 0-56.5-23.5T280-720q0-33 23.5-56.5T360-800q33 0 56.5 23.5T440-720q0 33-23.5 56.5T360-640Zm240 0q-33 0-56.5-23.5T520-720q0-33 23.5-56.5T600-800q33 0 56.5 23.5T680-720q0 33-23.5 56.5T600-640Z" />
            </svg>

            {/* Name */}
            <span className="flex-1 font-medium text-gray-700">
              {subsection.name}
            </span>

            {/* Type Badge */}
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${
                TYPE_COLORS[subsection.type]
              }`}
            >
              {TYPE_LABELS[subsection.type]}
            </span>

            {/* Actions */}
            <div className="flex gap-2 items-center">
              {/* Add Sub-subsection */}
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-green-500 hover:bg-green-600 text-white p-1.5 rounded-md transition-all"
                title="Tambah Sub-subsection"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="14"
                  width="14"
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

              {/* Edit */}
              <button
                onClick={() => onEdit(subsection.id)}
                className="flex bg-yellow2 rounded-md fill-white hover:bg-yellow1 items-center justify-center transition-all w-7 h-7"
                title="Edit"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="14px"
                  viewBox="0 0 24 24"
                  width="14px"
                >
                  <path d="M0 0h24v24H0V0z" fill="none" />
                  <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                </svg>
              </button>

              {/* Delete */}
              <button
                onClick={() => onDelete(subsection.id)}
                className="block bg-red2 p-1.5 rounded-md fill-white hover:bg-red1 transition-all"
                title="Hapus"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="14px"
                  viewBox="0 0 24 24"
                  width="14px"
                >
                  <path d="M0 0h24v24H0V0z" fill="none" />
                  <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </Draggable>

      <SubsectionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        baseUrl={`${baseUrl}/sub`}
      />
    </>
  );
};

export default SubsectionRow;