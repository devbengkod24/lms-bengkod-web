import { RiDeleteBinLine, RiEditLine, RiEyeLine, RiFileListLine } from "@remixicon/react";
import Link from "next/link";
import type { CourseData } from "../../types";

interface CourseCardActionsProps {
  course: CourseData;
  previewHref: string | null;
  onOpenSection: (url: string) => void;
  onDelete: (id: number, title: string) => void;
}

const icon = "inline-grid size-8 cursor-pointer place-items-center rounded-lg border bg-white focus-visible:ring-2 focus-visible:ring-navy700 max-sm:size-11";
const action = `${icon} border-line text-slate-600 hover:bg-navy50`;

export function CourseCardActions({ course, previewHref, onOpenSection, onDelete }: CourseCardActionsProps) {
  return (
    <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-4 py-3">
      <button type="button" className={`${action} mr-auto`} onClick={() => onOpenSection(`kursus/${course.id}/section`)}
        title="Kelola silabus" aria-label={`Kelola silabus ${course.title}`}>
        <RiFileListLine size={16} aria-hidden />
      </button>
      {previewHref ? (
        <a href={previewHref} target="_blank" rel="noopener noreferrer" className={action}
          title="Pratinjau materi" aria-label={`Pratinjau materi ${course.title} (tab baru)`}>
          <RiEyeLine size={16} aria-hidden />
        </a>
      ) : (
        <button type="button" disabled className={`${icon} cursor-not-allowed border-line text-subtle`}
          title="Pratinjau belum tersedia" aria-label={`Pratinjau ${course.title} belum tersedia`}>
          <RiEyeLine size={16} aria-hidden />
        </button>
      )}
      <Link href={`kursus/${course.id}/edit`} className={action} title="Edit kursus" aria-label={`Edit ${course.title}`}>
        <RiEditLine size={16} aria-hidden />
      </Link>
      <button type="button" className={`${icon} border-red-200 text-red-600 hover:bg-red-50`}
        onClick={() => onDelete(course.id, course.title)} title="Hapus kursus" aria-label={`Hapus ${course.title}`}>
        <RiDeleteBinLine size={16} aria-hidden />
      </button>
    </footer>
  );
}
