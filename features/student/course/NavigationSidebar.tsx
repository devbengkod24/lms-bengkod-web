"use client";

import Link from "next/link";
import { useKursusContext } from "@/features/shared/kursus/KursusContext";
import type { NavigationSidebarProps } from "./navigation/types";
import { useChapterExpansion } from "./navigation/useChapterExpansion";
import { ActiveDotCircleIcon, CompletedIcon, UncompletedIcon } from "./navigation/LessonStatus";
import { CourseChapter } from "./navigation/CourseChapter";

export default function NavigationSidebar(props: NavigationSidebarProps) {
  const context = useKursusContext();
  const { courseHref } = context;

  const courseId = props.courseId || context.courseId;
  const sections = props.sections && props.sections.length > 0 ? props.sections : context.sections;
  const courseTitle = props.courseTitle || context.courseTitle || "Course";
  const courseCategory = context.courseCategory || "Web Developer";
  const courseProgress = props.courseProgress !== undefined ? props.courseProgress : context.courseProgress;
  const completedItems = props.completedItems || context.completedItems;
  const isSidebarCollapsed = props.isCollapsed !== undefined ? props.isCollapsed : context.isSidebarCollapsed;
  const toggleSidebar = props.onToggleCollapse || context.toggleSidebar;
  const flattenedLessons = context.flattenedLessons;
  const completedBabCount = context.completedBabCount;
  const totalBabCount = context.totalBabCount;

  const expansion = useChapterExpansion(courseId, sections, context.currentArticle?.id);
  const { isStudent, currentIdFromUrl, currentType } = expansion;

  const visibleSections = isStudent
    ? sections.filter((s) => s.is_published === true || (s.is_published as any) === 1)
    : sections;

  // Map non-special section id to sequential Bab number (excluding Quiz and Assignment)
  const sectionBabMap = new Map<number, number>();
  let totalVisibleBab = 0;
  visibleSections.forEach((section) => {
    const isQuiz = section.type?.toUpperCase() === "QUIZ";
    const isAssignment = section.type?.toUpperCase() === "ASSIGNMENT";
    if (!isQuiz && !isAssignment) {
      totalVisibleBab++;
      sectionBabMap.set(section.id, totalVisibleBab);
    }
  });

  const displayTotalBabCount = totalVisibleBab > 0 ? totalVisibleBab : totalBabCount;

  // ── COLLAPSED VIEW ──
  if (isSidebarCollapsed) {
    return (
      <aside className="w-14 md:w-16 h-full bg-white rounded-2xl md:rounded-3xl border border-neutral-200/80 shadow-xs flex flex-col items-center py-4 flex-shrink-0 transition-all duration-300 ease-in-out select-none overflow-hidden">
        {/* Expand Button [>|] */}
        <button
          onClick={toggleSidebar}
          title="Buka Sidebar"
          className="p-2 rounded-xl text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors mb-4 flex-shrink-0"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="18" x="3" y="3" rx="3" />
            <path d="M9 3v18" />
            <path d="m13 15 3-3-3-3" />
          </svg>
        </button>

        {/* Vertical Stack of All Material Status Icons */}
        <div className="flex-1 w-full overflow-y-auto overflow-x-hidden scrollbar-none flex flex-col items-center gap-3 py-1">
          {flattenedLessons.map((item) => {
            const isItemActive =
              currentIdFromUrl && currentType
                ? item.urlType === currentType && item.id === currentIdFromUrl
                : item.active;

            return (
              <Link
                key={`${item.urlType}-${item.id}`}
                href={courseHref(`/kursus/${courseId}/${item.urlType}/${item.id}`)}
                title={`${item.title} (${item.completed ? "Selesai" : isItemActive ? "Sedang Dibaca" : "Belum Selesai"})`}
                className="relative group p-1 flex items-center justify-center flex-shrink-0"
              >
                {item.completed ? (
                  <CompletedIcon />
                ) : isItemActive ? (
                  <div className="relative flex items-center justify-center">
                    <ActiveDotCircleIcon />
                    <span className="absolute -inset-1 rounded-full border border-[#0047FF]/20 animate-pulse pointer-events-none" />
                  </div>
                ) : (
                  <UncompletedIcon />
                )}
              </Link>
            );
          })}
        </div>
      </aside>
    );
  }

  // ── EXPANDED VIEW ──
  return (
    <aside className="w-[280px] lg:w-[290px] group-data-[student=true]/course:w-[min(82vw,288px)] group-data-[student=true]/course:shadow-none h-full bg-white rounded-2xl md:rounded-3xl border border-neutral-200/80 shadow-xs flex flex-col overflow-hidden flex-shrink-0 transition-all duration-300 ease-in-out select-none">
      {/* Top Header of Sidebar */}
      <div className="h-14 px-5 flex items-center justify-between flex-shrink-0">
        <h2 className="text-base font-bold text-neutral-800 tracking-tight">
          Course
        </h2>

        {/* Toggle Collapse Button */}
        <button
          onClick={toggleSidebar}
          title="Tutup Sidebar"
          className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="18" x="3" y="3" rx="3" />
            <path d="M9 3v18" />
            <path d="m14 9-3 3 3 3" />
          </svg>
        </button>
      </div>

      {/* Course Overview Card */}
      <div className="bg-[#F0F5FA] group-data-[student=true]/course:bg-navy50 rounded-xl p-3.5 mx-4 mb-3 border border-[#E2EAF4] flex-shrink-0">
        <span className="text-xs font-semibold text-[#2563EB] block mb-1">
          {courseCategory}
        </span>
        <h3 className="text-sm font-semibold text-neutral-900 mb-2.5 break-words leading-snug" title={courseTitle}>
          {courseTitle}
        </h3>
        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-[#DCE4ED] rounded-full overflow-hidden mb-2">
          <div
            className="h-full bg-[#0047FF] group-data-[student=true]/course:bg-navy800 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, Math.max(0, courseProgress))}%` }}
          />
        </div>
        {/* Progress Text */}
        <div className="flex justify-between items-center text-xs text-neutral-400 font-medium">
          <span>{completedBabCount}/{displayTotalBabCount} Bab</span>
          <span>{courseProgress}%</span>
        </div>
      </div>

      {/* Chapters Accordion List */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 pb-4 space-y-4 scrollbar-thin">
        {visibleSections.map(section => <CourseChapter key={section.id} section={section} courseId={courseId}
          completedItems={completedItems} babNumber={sectionBabMap.get(section.id) ?? 1} expansion={expansion} />)}
      </div>
    </aside>
  );
}
