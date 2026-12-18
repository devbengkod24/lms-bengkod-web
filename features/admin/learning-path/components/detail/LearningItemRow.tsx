import Link from "next/link";
import type { DraggableProvided, DraggableStateSnapshot } from "@hello-pangea/dnd";
import { itemPreviewHref } from "../../utils/learningItem";
import type { LearningItem, PreviewRoutes } from "../../types";
import { CourseThumbnail } from "./CourseThumbnail";

interface LearningItemRowProps {
  item: LearningItem;
  index: number;
  provided: DraggableProvided;
  snapshot: DraggableStateSnapshot;
  learningPathId: number;
  previewRoutes: PreviewRoutes;
  onDelete: (itemId: number) => void;
}

export function LearningItemRow({ item, index, provided, snapshot, learningPathId, previewRoutes, onDelete }: LearningItemRowProps) {
  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      className={`bg-white border rounded-xl p-3 sm:p-3.5 flex items-center gap-3 sm:gap-3.5 transition-all duration-200 group ${
        snapshot.isDragging
          ? "shadow-lg border-blue-300 ring-2 ring-blue-50 scale-[1.01]"
          : "border-slate-200/70 shadow-[0_1px_4px_rgba(0,0,0,0.02)] hover:shadow-sm hover:border-blue-200/80 hover:-translate-y-0.5"
      }`}
    >
      {/* Drag Handle */}
      <div
        {...provided.dragHandleProps}
        className="p-1 rounded-md text-slate-300 group-hover:text-slate-400 hover:bg-slate-50 cursor-grab active:cursor-grabbing transition-colors shrink-0"
        title="Tarik untuk urutkan"
        aria-label={`Tarik untuk mengurutkan ${item.title}`}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="9" cy="5" r="1.5" />
          <circle cx="15" cy="5" r="1.5" />
          <circle cx="9" cy="12" r="1.5" />
          <circle cx="15" cy="12" r="1.5" />
          <circle cx="9" cy="19" r="1.5" />
          <circle cx="15" cy="19" r="1.5" />
        </svg>
      </div>

      {/* Order Number Badge */}
      <div className="w-6 h-6 rounded-lg bg-slate-50 border border-slate-200/60 flex items-center justify-center text-xs font-normal text-slate-500 group-hover:bg-[#1E3A8A] group-hover:text-white group-hover:border-[#1E3A8A] transition-all duration-200 shrink-0">
        {index + 1}
      </div>

      {/* Course Image / Fallback Thumbnail */}
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden bg-slate-50 border border-slate-200/60 shrink-0 flex items-center justify-center relative">
        <CourseThumbnail
          src={item.course?.image}
          alt={item.course?.title || item.title}
        />
      </div>

      {/* Body Info */}
      <div className="flex-1 min-w-0 flex flex-col gap-0.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-normal text-slate-800 leading-snug group-hover:text-blue-600 transition-colors line-clamp-1">
            {item.title}
          </span>
          {item.course?.level && (
            <span
              className={`text-[11px] px-2 py-0.2 rounded-full font-normal border ${
                item.course.level === "Pemula"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200/70"
                  : item.course.level === "Menengah"
                  ? "bg-blue-50 text-blue-700 border-blue-200/70"
                  : "bg-purple-50 text-purple-700 border-purple-200/70"
              }`}
            >
              {item.course.level}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400 font-normal">
          <span className="flex items-center gap-1 text-slate-500 line-clamp-1">
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="shrink-0 text-slate-400"
            >
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
            {item.course?.title || "Kursus"}
          </span>
          {item.description && (
            <>
              <span className="text-slate-300">•</span>
              <span className="text-slate-400 line-clamp-1 text-xs">
                {item.description}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-1.5 shrink-0">
        <Link
          href={itemPreviewHref(item, previewRoutes)}
          title="Preview Materi Kursus"
          aria-label={`Preview materi ${item.title} (tab baru)`}
          target="_blank"
          className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 hover:text-blue-700 hover:border-blue-300 flex items-center justify-center transition-all duration-150"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </Link>
        <Link
          href={`${learningPathId}/${item.id}/edit`}
          title="Edit Langkah"
          aria-label={`Edit ${item.title}`}
          className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 border border-amber-200 hover:bg-amber-100 hover:text-amber-700 hover:border-amber-300 flex items-center justify-center transition-all duration-150"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </Link>
        <button
          type="button"
          onClick={() => onDelete(item.id)}
          title="Hapus Dari Learning Path"
          aria-label={`Hapus ${item.title} dari learning path`}
          className="w-8 h-8 rounded-lg bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 hover:text-red-700 hover:border-red-300 flex items-center justify-center transition-all duration-150"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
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
