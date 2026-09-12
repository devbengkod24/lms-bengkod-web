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
  completedItems?: string[];
  courseTitle?: string;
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
        <circle cx="8" cy="8" r="6" fill="none" stroke="#cbd5e1" strokeWidth="2" />
        <circle cx="8" cy="8" r="6" fill="none" stroke="#1a73e8" strokeWidth="2"
          strokeDasharray={dashArray} strokeLinecap="round" transform="rotate(-90 8 8)" />
      </svg>
    );
  }
  if (active) {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" className="flex-shrink-0">
        <circle cx="8" cy="8" r="6" fill="none" stroke="#cbd5e1" strokeWidth="2" />
        <circle cx="8" cy="8" r="6" fill="none" stroke="#1a73e8" strokeWidth="2"
          strokeDasharray={`0 ${CIRCUMFERENCE}`} strokeLinecap="round" transform="rotate(-90 8 8)" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" className="flex-shrink-0">
      <circle cx="8" cy="8" r="6" fill="none" stroke="#cbd5e1" strokeWidth="2" />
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
        <circle cx="8" cy="8" r="6" fill="none" stroke="#cbd5e1" strokeWidth="2" />
        <circle cx="8" cy="8" r="6" fill="none" stroke="#1a73e8" strokeWidth="2"
          strokeDasharray={`0 ${CIRCUMFERENCE}`} strokeLinecap="round" transform="rotate(-90 8 8)" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" className="flex-shrink-0">
      <circle cx="8" cy="8" r="6" fill="none" stroke="#cbd5e1" strokeWidth="2" />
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
  courseTitle = "",
}: NavigationSidebarProps) => {
  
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

  const visibleSections = isStudent
  ? sections.filter((section) => 
      section.is_published === true || (section.is_published as any) === 1
    )
  : sections;

  return (
    <aside className="w-[260px] h-full flex flex-col bg-white select-none">
      {/* Course Title Header */}
      <div className="flex-shrink-0 h-[73px] px-5 flex items-center border-b border-neutral4">
        <h1 className="text-sm font-bold text-[#0F172A] leading-snug truncate">
          {courseTitle || "Exploratory Data Analysis (EDA)"}
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide py-2">
        {visibleSections.map((section) => {
          const isQuiz = section.type?.toUpperCase() === "QUIZ";
          const isAssignment = section.type?.toUpperCase() === "ASSIGNMENT";
          const isSpecialType = isQuiz || isAssignment;

          // Check if the special section is active
          const isQuizActive = isQuiz && currentType === "quiz" && section.id === currentIdFromUrl;
          const isAssignmentActive = isAssignment && currentType === "assignment" && section.id === currentIdFromUrl;
          const isSpecialActive = isQuizActive || isAssignmentActive;

          return (
            <div key={section.id} className="border-b border-neutral4 last:border-b-0">
              {isSpecialType ? (
                // QUIZ or ASSIGNMENT - clickable, no chevron
                <Link
                  href={`/kursus/${courseId}/${isQuiz ? 'quiz' : 'assignment'}/${section.id}`}
                  className={`w-full px-4 py-2 flex items-center gap-2 transition-colors ${
                    isSpecialActive ? "bg-[#EEF3FF] text-[#1A73E8] font-bold" : "text-[#475569] hover:bg-[#F8FAFC]"
                  }`}
                >
                  {isStudent ? (
                    <SubSectionCircle completed={completedItems.includes(`section:${section.id}`)} active={isSpecialActive} />
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 16 16" className="flex-shrink-0">
                      <circle cx="8" cy="8" r="6" fill="none" stroke="#cbd5e1" strokeWidth="2" />
                    </svg>
                  )}
                  <span className={`text-xs truncate pr-2 ${isSpecialActive ? "font-bold text-[#1A73E8]" : "text-neutral1"}`}>
                    {section.name}
                  </span>
                </Link>
              ) : (
                // Normal section - expandable with chevron
                <button 
                  onClick={() => toggleSection(section.id)} 
                  className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-[#F8FAFC] transition-colors"
                >
                  <span className="text-xs font-semibold text-left text-neutral1 truncate pr-2">
                    {section.name}
                  </span>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className={`w-3.5 h-3.5 text-neutral3 transition-transform duration-200 flex-shrink-0 ${expandedSections.has(section.id) ? "" : "-rotate-90"}`}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>
              )}

              {expandedSections.has(section.id) && !isSpecialType && (
                <div className="pb-1.5">
                  {section.sub_sections.map((subSection) => {
                    const subSubSections = subSection.sub_sub_sections || [];
                    const isExpanded = expandedSubSections.has(subSection.id);
                    const isDirectlySelected = currentType === "sub-section" && subSection.id === currentIdFromUrl;
                    const isParentOfCurrent = currentType === "sub-sub-section" && subSubSections.some((ss) => ss.id === currentIdFromUrl);
                    // Calculate progress: (completed subsub / total subsub) * 100
                    const subsubProgress = subSubSections.length > 0
                      ? Math.round((subSubSections.filter((ss) => completedItems.includes(`sub_sub_section:${ss.id}`)).length / subSubSections.length) * 100)
                      : undefined;

                    return (
                      <div key={subSection.id}>
                        {/* Sub Section Item - blue bg if directly selected */}
                        <Link
                          href={`/kursus/${courseId}/sub-section/${subSection.id}`}
                          className={`pl-6 pr-3 py-1.5 flex items-center gap-2 cursor-pointer transition-colors ${
                            isDirectlySelected ? "bg-[#EEF3FF] text-[#1A73E8] font-bold" : "text-[#475569] hover:bg-[#F8FAFC]"
                          }`}
                        >
                          {isStudent ? (
                            <SubSectionCircle
                              completed={
                                subSubSections.length > 0
                                  ? subSubSections.every((ss) => completedItems.includes(`sub_sub_section:${ss.id}`))
                                  : completedItems.includes(`sub_section:${subSection.id}`)
                              }
                              active={isDirectlySelected}
                              progress={subsubProgress}
                            />
                          ) : (
                            <svg width="16" height="16" viewBox="0 0 16 16" className="flex-shrink-0">
                              <circle cx="8" cy="8" r="6" fill="none" stroke="#cbd5e1" strokeWidth="2" />
                            </svg>
                          )}
                          <span className={`text-xs flex-1 truncate ${isDirectlySelected ? "font-bold text-[#1A73E8]" : "text-[#475569]"}`}>
                            {subSection.title}
                          </span>
                          {subSubSections.length > 0 && (
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-neutral3 font-medium">
                                {subSubSections.filter((ss) => completedItems.includes(`sub_sub_section:${ss.id}`)).length}/{subSubSections.length}
                              </span>
                              <span
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleSubSection(subSection.id); }}
                                className="p-0.5 rounded hover:bg-neutral4"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className={`w-3 h-3 text-neutral3 transition-transform duration-200 ${isExpanded ? "" : "-rotate-90"}`}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                                </svg>
                              </span>
                            </div>
                          )}
                        </Link>

                        {/* Sub Sub Sections */}
                        {subSubSections.length > 0 && isExpanded && (
                          <div className="pl-9 pr-3 py-1 space-y-1">
                            {subSubSections.map((subSub) => {
                              const isSubSubActive = currentType === "sub-sub-section" && subSub.id === currentIdFromUrl;
                              return (
                                <Link 
                                  key={subSub.id} 
                                  href={`/kursus/${courseId}/sub-sub-section/${subSub.id}`} 
                                  className={`relative flex items-center py-1.5 px-3 rounded-md transition-colors ${
                                    isSubSubActive ? "bg-[#EEF3FF] text-[#1A73E8] font-bold" : "text-[#475569] hover:bg-[#F8FAFC]"
                                  }`}
                                >
                                  <div className="w-4 h-4 flex items-center justify-center flex-shrink-0">
                                    {isStudent ? (
                                      <SubSubCircle completed={completedItems.includes(`sub_sub_section:${subSub.id}`)} active={isSubSubActive} />
                                    ) : (
                                      <svg width="16" height="16" viewBox="0 0 16 16" className="flex-shrink-0">
                                        <circle cx="8" cy="8" r="6" fill="none" stroke="#cbd5e1" strokeWidth="2" />
                                      </svg>
                                    )}
                                  </div>
                                  <span className={`text-xs ml-2 truncate ${isSubSubActive ? "font-bold text-[#1A73E8]" : "text-[#475569]"}`}>
                                    {subSub.title}
                                  </span>
                                </Link>
                              );
                            })}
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
