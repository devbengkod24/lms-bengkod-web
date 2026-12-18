import Link from "next/link";
import type { CourseData } from "../../types";

interface CourseCardActionsProps {
  course: CourseData;
  previewHref: string;
  onOpenSection: (url: string) => void;
  onDelete: (id: number, title: string) => void;
}

export function CourseCardActions({ course, previewHref, onOpenSection, onDelete }: CourseCardActionsProps) {
  return (
    <div className="px-4 pb-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 mt-2">
      <span className="text-xs text-slate-400 font-normal">
        {course.student_count || 0} Mahasiswa
      </span>

      <div className="flex items-center gap-1.5">
        {/* Preview Web (Globe) */}
        <a
          href={previewHref}
          target="_blank"
          rel="noopener noreferrer"
          className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200 hover:bg-emerald-100 hover:text-emerald-700 hover:border-emerald-300 flex items-center justify-center transition-all duration-150"
          title="Preview Materi"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
        </a>

        {/* List Section / Materi */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onOpenSection(`kursus/${course.id}/section`);
          }}
          className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 hover:text-blue-700 hover:border-blue-300 flex items-center justify-center transition-all duration-150"
          title="Kelola Silabus & Section"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
        </button>

        {/* Edit */}
        <Link
          href={`kursus/${course.id}/edit`}
          className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 border border-amber-200 hover:bg-amber-100 hover:text-amber-700 hover:border-amber-300 flex items-center justify-center transition-all duration-150"
          title="Edit Kursus"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </Link>

        {/* Hapus */}
        <button
          onClick={() => onDelete(course.id, course.title)}
          className="w-8 h-8 rounded-lg bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 hover:text-red-700 hover:border-red-300 flex items-center justify-center transition-all duration-150"
          title="Hapus Kursus"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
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
