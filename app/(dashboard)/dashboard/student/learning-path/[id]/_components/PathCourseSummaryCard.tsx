"use client";
import { useState } from "react";
import { PivotCourseResponse } from "@/app/interface/LearningPath";
import PathCourseList from "./PathCourseList";

interface PathCourseSummaryCardProps {
  courses: PivotCourseResponse[] | null;
  pathId: number;
  isDisabled?: boolean;
}

const BookIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);

const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    className={`transition-transform ${open ? "rotate-180" : ""}`}
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const PathCourseSummaryCard = ({ courses, pathId, isDisabled = false }: PathCourseSummaryCardProps) => {
  const [isOpen, setIsOpen] = useState(true);
  const courseCount = courses?.length ?? 0;

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3 text-left">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center flex-shrink-0">
            <BookIcon />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{courseCount} Kursus dalam path ini</p>
            <p className="text-xs text-gray-500">Bangun keahlianmu lewat rangkaian kursus terstruktur</p>
          </div>
        </div>
        <span className="text-gray-400 flex-shrink-0">
          <ChevronIcon open={isOpen} />
        </span>
      </button>

      {isOpen && (
        <div className="px-5 pb-5 pt-1 border-t border-gray-100">
          <PathCourseList courses={courses} pathId={pathId} isDisabled={isDisabled} />
        </div>
      )}
    </div>
  );
};

export default PathCourseSummaryCard;
