"use client";
import { useKursusContext } from "@/features/shared/kursus/KursusContext";

import Link from "next/link";
import { ActiveDotCircleIcon, CompletedIcon, UncompletedIcon } from "./LessonStatus";
import { ChapterLesson } from "./ChapterLesson";
import type { Section } from "./types";
import type { useChapterExpansion } from "./useChapterExpansion";

interface Props {
  section: Section;
  courseId: string;
  completedItems: string[];
  babNumber: number;
  expansion: ReturnType<typeof useChapterExpansion>;
}

export function CourseChapter({ section, courseId, completedItems, babNumber, expansion }: Props) {
  const { courseHref } = useKursusContext();
  const { currentType, currentIdFromUrl, expandedSections, expandedSubSections, toggleSection, toggleSubSection, keepOpen } = expansion;
  const isQuiz = section.type?.toUpperCase() === "QUIZ";
  const isAssignment = section.type?.toUpperCase() === "ASSIGNMENT";
  const isSpecialType = isQuiz || isAssignment;

  const isSpecialActive =
    (isQuiz && currentType === "quiz" && section.id === currentIdFromUrl) ||
    (isAssignment && currentType === "assignment" && section.id === currentIdFromUrl);

  const isCompletedSection = completedItems.includes(`section:${section.id}`);
  const isExpanded = expandedSections.has(section.id);

  return (
    <div key={section.id} className="space-y-1">
      {/* Chapter Header */}
      {isSpecialType ? (
        <Link
          href={courseHref(`/kursus/${courseId}/${isQuiz ? "quiz" : "assignment"}/${section.id}`)}
          className={`w-full py-2 px-3 rounded-xl flex items-center gap-2.5 transition-all group ${isSpecialActive ? "bg-[#F0F4F8]" : "hover:bg-neutral-50"
            }`}
        >
          <div className="flex-shrink-0">
            {isCompletedSection ? (
              <CompletedIcon />
            ) : isSpecialActive ? (
              <ActiveDotCircleIcon />
            ) : (
              <UncompletedIcon />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h4
              className={`text-sm font-semibold break-words leading-snug ${isSpecialActive ? "text-[#0047FF]" : "text-neutral-800"
                }`}
            >
              {section.name}
            </h4>
            <span className="text-[11px] text-neutral-400 block mt-0.5">
              {isQuiz ? "Quiz" : "Assignment"}
            </span>
          </div>
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => toggleSection(section.id)}
          className="w-full text-left py-1.5 px-1 flex items-center justify-between group cursor-pointer"
        >
          <div className="flex-1 min-w-0 pr-2">
            <span className="text-[11px] font-medium text-neutral-400 block tracking-wider uppercase">
              Bab {babNumber}
            </span>
            <h4 className="text-sm font-semibold text-neutral-800 break-words leading-snug group-hover:text-neutral-900">
              {section.name}
            </h4>
          </div>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2.5"
            stroke="currentColor"
            className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-200 flex-shrink-0 ${isExpanded ? "" : "-rotate-90"
              }`}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </svg>
        </button>
      )}

      {/* Subsections under this Chapter */}
      {!isSpecialType && isExpanded && (
        <div className="space-y-1 pt-1">
          {section.sub_sections.map(sub => <ChapterLesson key={sub.id} sub={sub} sectionId={section.id} courseId={courseId}
            currentType={currentType} currentIdFromUrl={currentIdFromUrl} completedItems={completedItems}
            expandedSubSections={expandedSubSections} toggleSubSection={toggleSubSection} keepOpen={keepOpen} />)}
        </div>
      )}
    </div>
  );
}
