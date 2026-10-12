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
  onAdd: (name: string, type: "article" | "quiz" | "tugas") => void;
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

// Icon components based on type
const TypeIcon = ({ type }: { type: string }) => {
  const t = type?.toUpperCase();

  if (t === "QUIZ") {
    return (
      <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
        <span className="text-purple-500 text-xs font-bold">?</span>
      </div>
    );
  }
  if (t === "ASSIGNMENT" || t === "TUGAS") {
    return (
      <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="w-3 h-3 text-orange-500"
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
    <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="w-3 h-3 text-blue-500"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    </div>
  );
};

const SubsectionRow: React.FC<SubsectionRowProps> = ({
  subsection,
  index,
  onEdit,
  onDelete,
  onAdd,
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
            <TypeIcon type={subsection.type} />
            <span className="flex-1 font-medium text-gray-700">
              {subsection.name}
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
                className="bg-yellow2 hover:bg-yellow1 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
                title="Edit"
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

              {/* Delete */}
              <button
                onClick={() => onDelete(subsection.id)}
                className="bg-red2 hover:bg-red1 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
                title="Hapus"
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
        )}
      </Draggable>

      <SubsectionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        baseUrl={`${baseUrl}/sub`}
        onSubmit={onAdd}
      />
    </>
  );
};

export default SubsectionRow;