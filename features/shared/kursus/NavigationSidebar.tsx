"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";
import Cookies from "js-cookie";
import { useKursusContext } from "@/features/shared/kursus/KursusContext";

interface SubSubSection {
  id: number;
  title: string;
  sort_order: number;
  completed?: boolean;
  type?: string;
}

interface SubSection {
  id: number;
  title: string;
  sort_order: number;
  completed: boolean;
  type?: string;
  sub_sub_sections?: SubSubSection[];
}

interface Section {
  id: number;
  name: string;
  type?: string;
  sort_order: number;
  completed?: boolean;
  is_published?: boolean;
  sub_sections: SubSection[];
}

interface NavigationSidebarProps {
  sections?: Section[];
  courseProgress?: number;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  courseId?: string;
  completedItems?: string[];
  courseTitle?: string;
}

// ── Helper to resolve display label for content type ──
function getItemTypeLabel(type?: string): string {
  const upper = type?.toUpperCase();
  if (upper === "QUIZ") return "Quiz";
  if (upper === "ASSIGNMENT") return "Assignment";
  return "Article";
}

// ── Status Indicator Icons ──
function CompletedIcon() {
  return (
    <div className="w-4 h-4 rounded-full bg-[#16A34A] flex items-center justify-center flex-shrink-0 text-white shadow-2xs">
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </div>
  );
}

function ActiveDotCircleIcon() {
  return (
    <div className="w-4 h-4 flex items-center justify-center flex-shrink-0 text-[#0047FF]">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
        <circle cx="8" cy="8" r="6.75" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="8" cy="8" r="3" fill="currentColor" />
      </svg>
    </div>
  );
}

function UncompletedIcon() {
  return (
    <div className="w-4 h-4 rounded-full border-2 border-neutral-300 flex-shrink-0 group-hover:border-neutral-400 transition-colors" />
  );
}

export default function NavigationSidebar(props: NavigationSidebarProps) {
  const context = useKursusContext();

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

  const pathname = usePathname();
  const pathParts = pathname.split("/");
  const currentType = pathParts[3] || "";
  const currentIdFromUrl = pathParts[4] ? Number(pathParts[4]) : 0;

  const [isStudent, setIsStudent] = useState(false);
  const storageSectionKey = courseId ? `bengkod_expanded_sections_${courseId}` : null;
  const storageSubSectionKey = courseId ? `bengkod_expanded_subs_${courseId}` : null;

  // Initialize with SSR-safe initial state based on active URL
  const [expandedSections, setExpandedSections] = useState<Set<number>>(() => {
    const set = new Set<number>();
    if (!currentIdFromUrl || !sections) return set;
    for (const section of sections) {
      if (section.id === currentIdFromUrl) {
        set.add(section.id);
        break;
      }
      for (const sub of section.sub_sections || []) {
        if (sub.id === currentIdFromUrl || sub.sub_sub_sections?.some((ss) => ss.id === currentIdFromUrl)) {
          set.add(section.id);
          break;
        }
      }
    }
    return set;
  });

  const [expandedSubSections, setExpandedSubSections] = useState<Set<number>>(() => {
    const set = new Set<number>();
    if (!currentIdFromUrl || !sections) return set;
    for (const section of sections) {
      for (const sub of section.sub_sections || []) {
        if (sub.id === currentIdFromUrl || sub.sub_sub_sections?.some((ss) => ss.id === currentIdFromUrl)) {
          set.add(sub.id);
          break;
        }
      }
    }
    return set;
  });

  const saveExpandedSections = (newSet: Set<number>) => {
    if (typeof window !== "undefined" && storageSectionKey) {
      try {
        localStorage.setItem(storageSectionKey, JSON.stringify(Array.from(newSet)));
      } catch (e) { }
    }
  };

  const saveExpandedSubSections = (newSet: Set<number>) => {
    if (typeof window !== "undefined" && storageSubSectionKey) {
      try {
        localStorage.setItem(storageSubSectionKey, JSON.stringify(Array.from(newSet)));
      } catch (e) { }
    }
  };

  // Hydrate saved expanded states from localStorage after client mount (prevents SSR hydration mismatch)
  useEffect(() => {
    if (storageSectionKey) {
      try {
        const saved = localStorage.getItem(storageSectionKey);
        if (saved) {
          const arr = JSON.parse(saved);
          if (Array.isArray(arr) && arr.length > 0) {
            setExpandedSections((prev) => new Set([...prev, ...arr]));
          }
        }
      } catch (e) { }
    }
    if (storageSubSectionKey) {
      try {
        const saved = localStorage.getItem(storageSubSectionKey);
        if (saved) {
          const arr = JSON.parse(saved);
          if (Array.isArray(arr) && arr.length > 0) {
            setExpandedSubSections((prev) => new Set([...prev, ...arr]));
          }
        }
      } catch (e) { }
    }
  }, [storageSectionKey, storageSubSectionKey]);

  useEffect(() => {
    const userRole = Cookies.get("user_role") || "unknown";
    setIsStudent(userRole === "student");
  }, []);

  // Auto-expand active section and subsection whenever URL or sections change
  useEffect(() => {
    const targetId = currentIdFromUrl || context.currentArticle?.id;
    if (!targetId || !sections || sections.length === 0) return;

    for (const section of sections) {
      if (section.id === targetId) {
        setExpandedSections((prev) => {
          if (prev.has(section.id)) return prev;
          const next = new Set(prev);
          next.add(section.id);
          saveExpandedSections(next);
          return next;
        });
        return;
      }
      for (const sub of section.sub_sections || []) {
        if (sub.id === targetId) {
          setExpandedSections((prev) => {
            const next = new Set(prev);
            next.add(section.id);
            saveExpandedSections(next);
            return next;
          });
          setExpandedSubSections((prev) => {
            const next = new Set(prev);
            next.add(sub.id);
            saveExpandedSubSections(next);
            return next;
          });
          return;
        }
        const hasChild = sub.sub_sub_sections?.some((ss) => ss.id === targetId);
        if (hasChild) {
          setExpandedSections((prev) => {
            const next = new Set(prev);
            next.add(section.id);
            saveExpandedSections(next);
            return next;
          });
          setExpandedSubSections((prev) => {
            const next = new Set(prev);
            next.add(sub.id);
            saveExpandedSubSections(next);
            return next;
          });
          return;
        }
      }
    }
  }, [currentIdFromUrl, context.currentArticle?.id, sections, storageSectionKey, storageSubSectionKey]);

  const toggleSection = (sectionId: number) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) next.delete(sectionId);
      else next.add(sectionId);
      saveExpandedSections(next);
      return next;
    });
  };

  const toggleSubSection = (subSectionId: number) => {
    setExpandedSubSections((prev) => {
      const next = new Set(prev);
      if (next.has(subSectionId)) next.delete(subSectionId);
      else next.add(subSectionId);
      saveExpandedSubSections(next);
      return next;
    });
  };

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
                href={`/kursus/${courseId}/${item.urlType}/${item.id}`}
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
    <aside className="w-[280px] lg:w-[290px] h-full bg-white rounded-2xl md:rounded-3xl border border-neutral-200/80 shadow-xs flex flex-col overflow-hidden flex-shrink-0 transition-all duration-300 ease-in-out select-none">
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
      <div className="bg-[#F0F5FA] rounded-xl p-3.5 mx-4 mb-3 border border-[#E2EAF4] flex-shrink-0">
        <span className="text-xs font-semibold text-[#2563EB] block mb-1">
          {courseCategory}
        </span>
        <h3 className="text-sm font-semibold text-neutral-900 mb-2.5 break-words leading-snug" title={courseTitle}>
          {courseTitle}
        </h3>
        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-[#DCE4ED] rounded-full overflow-hidden mb-2">
          <div
            className="h-full bg-[#0047FF] rounded-full transition-all duration-500"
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
        {visibleSections.map((section) => {
          const isQuiz = section.type?.toUpperCase() === "QUIZ";
          const isAssignment = section.type?.toUpperCase() === "ASSIGNMENT";
          const isSpecialType = isQuiz || isAssignment;

          const isSpecialActive =
            (isQuiz && currentType === "quiz" && section.id === currentIdFromUrl) ||
            (isAssignment && currentType === "assignment" && section.id === currentIdFromUrl);

          const isCompletedSection = completedItems.includes(`section:${section.id}`);
          const isExpanded = expandedSections.has(section.id);
          const babNumber = sectionBabMap.get(section.id) ?? 1;

          return (
            <div key={section.id} className="space-y-1">
              {/* Chapter Header */}
              {isSpecialType ? (
                <Link
                  href={`/kursus/${courseId}/${isQuiz ? "quiz" : "assignment"}/${section.id}`}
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
                  {section.sub_sections.map((sub) => {
                    const subSubs = sub.sub_sub_sections || [];
                    const hasSubSubs = subSubs.length > 0;
                    const isSubExpanded = expandedSubSections.has(sub.id);

                    const isDirectlyActive = currentType === "sub-section" && sub.id === currentIdFromUrl;

                    const completedSubSubCount = subSubs.filter((ss) =>
                      completedItems.includes(`sub_sub_section:${ss.id}`)
                    ).length;
                    const isAllSubSubCompleted =
                      hasSubSubs && completedSubSubCount === subSubs.length && subSubs.length > 0;
                    const isSubCompleted = hasSubSubs
                      ? isAllSubSubCompleted
                      : completedItems.includes(`sub_section:${sub.id}`);

                    if (hasSubSubs) {
                      const isParentActive = currentType === "sub-section" && sub.id === currentIdFromUrl;

                      return (
                        <div key={sub.id} className="space-y-1">
                          {/* Parent row: Click row to navigate to sub-section, chevron to toggle */}
                          <div
                            className={`py-1.5 px-3 rounded-xl flex items-center justify-between transition-all group ${isParentActive ? "bg-[#F0F4F8]" : "hover:bg-neutral-50"
                              }`}
                          >
                            <Link
                              href={`/kursus/${courseId}/sub-section/${sub.id}`}
                              onClick={() => {
                                setExpandedSections((prev) => {
                                  const next = new Set(prev);
                                  next.add(section.id);
                                  saveExpandedSections(next);
                                  return next;
                                });
                                setExpandedSubSections((prev) => {
                                  const next = new Set(prev);
                                  next.add(sub.id);
                                  saveExpandedSubSections(next);
                                  return next;
                                });
                              }}
                              className="flex-1 min-w-0 pr-2 cursor-pointer flex items-center gap-2.5"
                            >
                              <div className="flex-shrink-0">
                                {isSubCompleted ? (
                                  <CompletedIcon />
                                ) : isParentActive ? (
                                  <ActiveDotCircleIcon />
                                ) : (
                                  <UncompletedIcon />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <span
                                  className={`text-sm block break-words leading-snug ${isParentActive
                                    ? "font-semibold text-[#0047FF]"
                                    : "font-medium text-neutral-700 group-hover:text-neutral-900"
                                    }`}
                                >
                                  {sub.title}
                                </span>
                                <span className="text-[11px] text-neutral-400 block mt-0.5">
                                  {getItemTypeLabel(sub.type)}
                                </span>
                              </div>
                            </Link>

                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              <span className="text-[11px] text-neutral-400 font-medium">
                                {completedSubSubCount}/{subSubs.length}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  toggleSubSection(sub.id);
                                }}
                                className="p-1 hover:bg-neutral-200/50 rounded-md transition-colors cursor-pointer text-neutral-400 hover:text-neutral-700"
                                title={isSubExpanded ? "Tutup materi" : "Buka materi"}
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  strokeWidth="2.5"
                                  stroke="currentColor"
                                  className={`w-3.5 h-3.5 transition-transform duration-200 ${isSubExpanded ? "" : "-rotate-90"
                                    }`}
                                >
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                                </svg>
                              </button>
                            </div>
                          </div>

                          {/* Sub-sub-sections */}
                          {isSubExpanded && (
                            <div className="pl-4 space-y-1">
                              {subSubs.map((subSub) => {
                                const isSubSubActive =
                                  currentType === "sub-sub-section" && subSub.id === currentIdFromUrl;
                                const isSubSubCompleted = completedItems.includes(
                                  `sub_sub_section:${subSub.id}`
                                );

                                return (
                                  <Link
                                    key={subSub.id}
                                    href={`/kursus/${courseId}/sub-sub-section/${subSub.id}`}
                                    onClick={() => {
                                      setExpandedSections((prev) => {
                                        const next = new Set(prev);
                                        next.add(section.id);
                                        saveExpandedSections(next);
                                        return next;
                                      });
                                      setExpandedSubSections((prev) => {
                                        const next = new Set(prev);
                                        next.add(sub.id);
                                        saveExpandedSubSections(next);
                                        return next;
                                      });
                                    }}
                                    className={`py-1.5 px-3 rounded-xl flex items-center gap-2.5 transition-all group ${isSubSubActive ? "bg-[#F0F4F8]" : "hover:bg-neutral-50"
                                      }`}
                                  >
                                    <div className="flex-shrink-0">
                                      {isSubSubCompleted ? (
                                        <CompletedIcon />
                                      ) : isSubSubActive ? (
                                        <ActiveDotCircleIcon />
                                      ) : (
                                        <UncompletedIcon />
                                      )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <span
                                        className={`text-sm block break-words leading-snug ${isSubSubActive
                                          ? "font-semibold text-[#0047FF]"
                                          : "font-normal text-neutral-600 group-hover:text-neutral-900"
                                          }`}
                                      >
                                        {subSub.title}
                                      </span>
                                      <span className="text-[11px] text-neutral-400 block mt-0.5">
                                        {getItemTypeLabel(subSub.type)}
                                      </span>
                                    </div>
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    }

                    // Direct single subsection
                    return (
                      <Link
                        key={sub.id}
                        href={`/kursus/${courseId}/sub-section/${sub.id}`}
                        onClick={() => {
                          setExpandedSections((prev) => {
                            const next = new Set(prev);
                            next.add(section.id);
                            saveExpandedSections(next);
                            return next;
                          });
                        }}
                        className={`py-1.5 px-3 rounded-xl flex items-center gap-2.5 transition-all group ${isDirectlyActive ? "bg-[#F0F4F8]" : "hover:bg-neutral-50"
                          }`}
                      >
                        <div className="flex-shrink-0">
                          {isSubCompleted ? (
                            <CompletedIcon />
                          ) : isDirectlyActive ? (
                            <ActiveDotCircleIcon />
                          ) : (
                            <UncompletedIcon />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <span
                            className={`text-sm block break-words leading-snug ${isDirectlyActive
                              ? "font-semibold text-[#0047FF]"
                              : "font-normal text-neutral-600 group-hover:text-neutral-900"
                              }`}
                          >
                            {sub.title}
                          </span>
                          <span className="text-[11px] text-neutral-400 block mt-0.5">
                            {getItemTypeLabel(sub.type)}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
