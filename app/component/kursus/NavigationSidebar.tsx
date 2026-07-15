"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";
import Cookies from "js-cookie";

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
  sections: Section[];
  courseProgress?: number;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  courseId?: string;
  completedItems?: number[];
}

// Dummy data generator - replace with real API later
// const DUMMY_SUBSUB_SECTIONS: Record<number, SubSubSection[]> = {
//   // Format: subSectionId -> subSubSections[]
//   // These IDs should match your actual subsection IDs
//   1: [
//     { id: 101, sub_section_id: 1, title: "1.1 Pembukaan", sort_order: 1, completed: true },
//     { id: 102, sub_section_id: 1, title: "1.2 Isi Materi", sort_order: 2, completed: true },
//     { id: 103, sub_section_id: 1, title: "1.3 Penutup", sort_order: 3, completed: false },
//   ],
//   2: [
//     { id: 201, sub_section_id: 2, title: "2.1 Pengantar", sort_order: 1, completed: true },
//     { id: 202, sub_section_id: 2, title: "2.2 Detail", sort_order: 2, completed: false },
//   ],
//   3: [
//     { id: 301, sub_section_id: 3, title: "3.1 Awal", sort_order: 1, completed: false },
//     { id: 302, sub_section_id: 3, title: "3.2 Menengah", sort_order: 2, completed: false },
//     { id: 303, sub_section_id: 3, title: "3.3 Akhir", sort_order: 3, completed: false },
//   ],
// };

// function getDummySubSubSections(subSectionId: number): SubSubSection[] {
//   return DUMMY_SUBSUB_SECTIONS[subSectionId] || [
//     { id: subSectionId * 100 + 1, sub_section_id: subSectionId, title: "Bagian 1", sort_order: 1, completed: false },
//     { id: subSectionId * 100 + 2, sub_section_id: subSectionId, title: "Bagian 2", sort_order: 2, completed: false },
//   ];
// }

const CIRCUMFERENCE = 2 * Math.PI * 6; // ~37.7

function SubSectionCircle({ completed, active, progress }: { completed: boolean; active: boolean; progress?: number }) {
  if (completed) {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" className="flex-shrink-0">
        <circle cx="8" cy="8" r="7" fill="#1a73e8" />
        <polyline points="4.5,8.5 7,11 11.5,5" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (progress !== undefined && progress >= 0 && progress < 100) {
    // Partial progress - show circle with progress arc
    const dashArray = `${(progress / 100) * CIRCUMFERENCE} ${CIRCUMFERENCE}`;
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" className="flex-shrink-0">
        <circle cx="8" cy="8" r="6" fill="none" stroke="#d0d9f0" strokeWidth="2" />
        <circle cx="8" cy="8" r="6" fill="none" stroke="#1a73e8" strokeWidth="2"
          strokeDasharray={dashArray} strokeLinecap="round" transform="rotate(-90 8 8)" />
      </svg>
    );
  }
  if (active) {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" className="flex-shrink-0">
        <circle cx="8" cy="8" r="6" fill="none" stroke="#d0d9f0" strokeWidth="2" />
        <circle cx="8" cy="8" r="6" fill="none" stroke="#1a73e8" strokeWidth="2"
          strokeDasharray={`0 ${CIRCUMFERENCE}`} strokeLinecap="round" transform="rotate(-90 8 8)" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" className="flex-shrink-0">
      <circle cx="8" cy="8" r="6" fill="none" stroke="#d0d9f0" strokeWidth="2" />
    </svg>
  );
}

function SubSubCircle({ completed, active }: { completed: boolean; active: boolean }) {
  if (completed) {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" className="flex-shrink-0">
        <circle cx="8" cy="8" r="7" fill="#1a73e8" />
        <polyline points="4.5,8.5 7,11 11.5,5" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (active) {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" className="flex-shrink-0">
        <circle cx="8" cy="8" r="6" fill="none" stroke="#d0d9f0" strokeWidth="2" />
        <circle cx="8" cy="8" r="6" fill="none" stroke="#1a73e8" strokeWidth="2"
          strokeDasharray={`0 ${CIRCUMFERENCE}`} strokeLinecap="round" transform="rotate(-90 8 8)" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" className="flex-shrink-0">
      <circle cx="8" cy="8" r="6" fill="none" stroke="#d0d9f0" strokeWidth="2" />
    </svg>
  );
}

const NavigationSidebar = ({
  sections = [],
  courseProgress = 0,
  isCollapsed = false,
  onToggleCollapse,
  courseId,
  completedItems = [],
}: NavigationSidebarProps) => {
  console.log("🔍 NavigationSidebar completedItems:", completedItems);
  const pathname = usePathname();
  const pathParts = pathname.split("/");
  // URL format: /kursus/{id-kursus}/sub-section/{id} or /kursus/{id-kursus}/sub-sub-section/{id}
  const currentType = pathParts[3] || ""; // "sub-section" or "sub-sub-section"
  const currentIdFromUrl = pathParts[4] ? Number(pathParts[4]) : 0;
  const currentArticleId = currentIdFromUrl;

  // Check user role - show progress only for student
  const [isStudent, setIsStudent] = useState(false);

  useEffect(() => {
    const userRole = Cookies.get("user_role") || "unknown";
    setIsStudent(userRole === "student");
  }, []);

  const [expandedSections, setExpandedSections] = useState<Set<number>>(
    new Set(sections.map((s) => s.id))
  );
  const [expandedSubSections, setExpandedSubSections] = useState<Set<number>>(new Set());

  // Sync expandedSections when sections prop changes
  useEffect(() => {
    setExpandedSections(new Set(sections.map((s) => s.id)));
  }, [sections]);

  // Auto-expand parent subsection when currentArticleId changes
  useEffect(() => {
    if (currentArticleId) {
      // Find which subsection contains this article
      for (const section of sections) {
        for (const sub of section.sub_sections) {
          if (sub.id === currentArticleId) {
            // Direct subsection selection - expand it
            setExpandedSubSections((prev) => new Set([...prev, sub.id]));
            return;
          }
          // Check if currentArticleId is a subsub of this sub
          const hasSubSub = sub.sub_sub_sections?.some((ss) => ss.id === currentArticleId);
          if (hasSubSub) {
            // Parent of current - expand it
            setExpandedSubSections((prev) => new Set([...prev, sub.id]));
          }
        }
      }
    }
  }, [currentArticleId, sections]);

  const toggleSection = (sectionId: number) => {
    setExpandedSections((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) newSet.delete(sectionId);
      else newSet.add(sectionId);
      return newSet;
    });
  };

  const toggleSubSection = (subSectionId: number) => {
    setExpandedSubSections((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(subSectionId)) newSet.delete(subSectionId);
      else newSet.add(subSectionId)
      return newSet;
    });
  };

  const calculateProgress = () => {
    let total = 0;
    let completed = 0;

    for (const section of sections) {
      if (section.type === "QUIZ" || section.type === "ASSIGNMENT") {
        total += 1;
        if (completedItems.includes(section.id)) {
          completed += 1;
        }
      } else {
        for (const sub of section.sub_sections || []) {
          const subSubs = sub.sub_sub_sections || [];
          if (subSubs.length === 0) {
            total += 1;
            if (completedItems.includes(sub.id) || sub.completed) {
              completed += 1;
            }
          }
        }
      }
    }

    return total > 0 ? Math.round((completed / total) * 100) : 0;
  };

  const progress = calculateProgress();

  const visibleSections = isStudent
  ? sections.filter((section) => 
      section.is_published === true || (section.is_published as any) === 1
    )
  : sections;

  return (
    <aside className="w-[260px] h-full flex flex-col bg-white">
      {isStudent && (
        <div className="px-4 py-3 border-b border-neutral4 bg-neutral5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-neutral2">Progress</span>
            <span className="text-xs font-medium text-primary1">{progress}%</span>
          </div>
          <div className="w-full bg-neutral4 rounded-full h-1.5">
            <div className="bg-primary1 h-1.5 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {visibleSections.map((section) => {
          const isQuiz = section.type?.toUpperCase() === "QUIZ";
          const isAssignment = section.type?.toUpperCase() === "ASSIGNMENT";
          const isSpecialType = isQuiz || isAssignment;

          return (
            <div key={section.id} className="border-b border-neutral4 last:border-b-0">
              {isSpecialType ? (
                // QUIZ or ASSIGNMENT - clickable, no chevron
                <Link
                  href={`/kursus/${courseId}/${isQuiz ? 'quiz' : 'assignment'}/${section.id}`}
                  className="w-full px-4 py-2 flex items-center gap-2 hover:bg-primary5 transition-colors"
                >
                  {isStudent ? (
                    <SubSectionCircle completed={completedItems.includes(section.id)} active={false} />
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 16 16" className="flex-shrink-0">
                      <circle cx="8" cy="8" r="6" fill="none" stroke="#d0d9f0" strokeWidth="2" />
                    </svg>
                  )}
                  <span className="text-xs font-semibold text-left text-neutral1 truncate pr-2">{section.name}</span>
                </Link>
              ) : (
                // Normal section - expandable with chevron
                <button onClick={() => toggleSection(section.id)} className="w-full px-4 py-2 flex items-center justify-between hover:bg-primary5 transition-colors">
                  <span className="text-xs font-semibold text-left text-neutral1 truncate pr-2">{section.name}</span>
                  <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 -960 960 960" width="18px" className={`fill-neutral3 transition-transform flex-shrink-0 ${expandedSections.has(section.id) ? "rotate-180" : "rotate-90"}`}>
                    <path d="M328-400q-9 0-14.5-6t-5.5-14q0-2 6-14l145-145q5-5 10-7t11-2q6 0 11 2t10 7l145 145q3 3 4.5 6.5t1.5 7.5q0 8-5.5 14t-14.5 6H328Z" />
                  </svg>
                </button>
              )}

              {expandedSections.has(section.id) && !isSpecialType && (
                <div>
                  {section.sub_sections.map((subSection) => {
                    const subSubSections = subSection.sub_sub_sections || [];
                    const isExpanded = expandedSubSections.has(subSection.id);
                    const isDirectlySelected = currentType === "sub-section" && subSection.id === currentIdFromUrl;
                    const isParentOfCurrent = currentType === "sub-sub-section" && subSubSections.some((ss) => ss.id === currentIdFromUrl);
                    // Calculate progress: (completed subsub / total subsub) * 100
                    const subsubProgress = subSubSections.length > 0
                      ? Math.round((subSubSections.filter((ss) => completedItems.includes(ss.id)).length / subSubSections.length) * 100)
                      : undefined;

                    return (
                      <div key={subSection.id}>
                        {/* Sub Section Item - blue bg if directly selected OR is parent of active subsub */}
                        <Link
                          href={`/kursus/${courseId}/sub-section/${subSection.id}`}
                          className={`pl-4 pr-2 py-1.5 flex items-center gap-2 cursor-pointer transition-colors ${(isDirectlySelected || isParentOfCurrent) ? "bg-[#EEF3FF]" : ""}`}
                        >
                          {isStudent ? (
                            <SubSectionCircle
                              completed={
                                subSubSections.length > 0
                                  ? subSubSections.every((ss) => completedItems.includes(ss.id))
                                  : completedItems.includes(subSection.id)
                              }
                              active={isDirectlySelected}
                              progress={subsubProgress}
                            />
                          ) : (
                            <svg width="16" height="16" viewBox="0 0 16 16" className="flex-shrink-0">
                              <circle cx="8" cy="8" r="6" fill="none" stroke="#d0d9f0" strokeWidth="2" />
                            </svg>
                          )}
                          <span className={`text-xs flex-1 truncate ${isDirectlySelected ? "font-semibold" : ""} text-neutral1`}>{subSection.title}</span>
                          {subSubSections.length > 0 && (
                            <>
                              <span className="text-[10px] text-neutral2">
                                {subSubSections.filter((ss) => completedItems.includes(ss.id)).length}/{subSubSections.length}
                              </span>
                              <span
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleSubSection(subSection.id); }}
                                className="p-1"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" className={`fill-neutral3 transition-transform ${isExpanded ? "rotate-180" : "rotate-90"}`}>
                                  <path d="M328-400q-9 0-14.5-6t-5.5-14q0-2 6-14l145-145q5-5 10-7t11-2q6 0 11 2t10 7l145 145q3 3 4.5 6.5t1.5 7.5q0 8-5.5 14t-14.5 6H328Z" />
                                </svg>
                              </span>
                            </>
                          )}
                        </Link>

                        {/* Sub Sub Sections - lighter blue bg when expanded AND parent is highlighted */}
                        {subSubSections.length > 0 && isExpanded && (
                          <div className={`pl-6 pr-2 py-1 ${(isDirectlySelected || isParentOfCurrent) ? "bg-[#F4F7FF]" : ""}`}>
                            <div className="space-y-1">
                              {subSubSections.map((subSub) => {
                                const isSubSubActive = currentType === "sub-sub-section" && subSub.id === currentIdFromUrl;
                                return (
                                  <Link key={subSub.id} href={`/kursus/${courseId}/sub-sub-section/${subSub.id}`} className="relative flex items-center py-1 rounded-md">
                                    <div className="w-4 h-4 flex items-center justify-center flex-shrink-0">
                                      {isStudent ? (
                                        <SubSubCircle completed={completedItems.includes(subSub.id)} active={isSubSubActive} />
                                      ) : (
                                        <svg width="16" height="16" viewBox="0 0 16 16" className="flex-shrink-0">
                                          <circle cx="8" cy="8" r="6" fill="none" stroke="#d0d9f0" strokeWidth="2" />
                                        </svg>
                                      )}
                                    </div>
                                    <span className={`text-xs ml-2 ${isSubSubActive ? "font-semibold" : ""} text-neutral1`}>{subSub.title}</span>
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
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
};

export default NavigationSidebar;
