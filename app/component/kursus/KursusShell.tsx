"use client";
import { useKursusContext } from "@/app/component/kursus/KursusContext";
import NavigationSidebar from "@/app/component/kursus/NavigationSidebar";
import FooterNav from "@/app/component/kursus/FooterNav";
import CourseLockGuard from "@/app/component/kursus/CourseLockGuard";
import { useEffect } from "react";

export default function KursusShell({ children }: { children: React.ReactNode }) {
  const {
    isSidebarCollapsed,
    toggleSidebar,
    setSidebarCollapsed,
    sections,
    courseProgress,
    courseId,
    courseTitle,
    completedItems,
    currentArticle
  } = useKursusContext();

  useEffect(() => {
    if (window.innerWidth < 768) {
      setSidebarCollapsed(true);
    }
  }, []);

  const hasAnyMaterial =
    sections &&
    sections.length > 0 &&
    sections.some(
      (s) =>
        ["QUIZ", "ASSIGNMENT"].includes(s.type?.toUpperCase() || "") ||
        (s.sub_sections && s.sub_sections.length > 0)
    );

  return (
    <CourseLockGuard courseId={Number(courseId)}>
      <div className="fixed inset-0 w-screen h-screen flex flex-col bg-[#F7F9FA]">
        <main className="flex flex-1 overflow-hidden relative h-full">
          {/* Mobile overlay */}
          {!isSidebarCollapsed && (
            <div
              className="md:hidden absolute inset-0 z-10 bg-black/40"
              onClick={toggleSidebar}
            />
          )}


          {/* Sidebar */}
          <div
            className={`
            h-full flex-shrink-0 border-r border-neutral4 transition-[width] duration-[0.22s] ease-in-out overflow-hidden
            md:relative fixed z-20
            ${isSidebarCollapsed ? "w-0" : "w-[260px]"}
          `}
          >
            <NavigationSidebar sections={sections} courseProgress={courseProgress} courseId={courseId} completedItems={completedItems} courseTitle={courseTitle} />
          </div>

          {/* Content */}
          <div className="flex-1 flex flex-col overflow-hidden bg-[#F7F9FA]">
            {/* Inner Header Block */}
            <div className="flex-shrink-0 h-[73px] bg-white border-b border-neutral4 px-4 md:px-8 flex items-center justify-between shadow-sm">
              {!currentArticle ? (
                <>
                  <div className="flex items-center gap-3">
                    {/* Mobile hamburger - inline, tidak floating */}
                    <button
                      onClick={toggleSidebar}
                      className="md:hidden p-1.5 rounded-lg hover:bg-neutral5 text-neutral2 flex-shrink-0"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" className="fill-neutral2">
                        <path d="M120-240v-80h720v80H120Zm0-200v-80h720v80H120Zm0-200v-80h720v80H120Z" />
                      </svg>
                    </button>
                    <div>
                      <div className="text-[10px] font-bold text-neutral3 tracking-wider uppercase mb-1">
                        Bengkel Koding LMS
                      </div>
                      {courseTitle
                        ? <h2 className="text-lg font-bold text-[#1A202C]">{courseTitle}</h2>
                        : <div className="h-5 bg-neutral4 rounded w-40 animate-pulse" />
                      }
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {courseProgress !== undefined && courseProgress !== null
                      ? <div className="px-3 py-1 bg-[#E8F0FE] text-[#1A73E8] text-xs font-semibold rounded-full">{courseProgress}% selesai</div>
                      : <div className="h-6 bg-neutral4 rounded-full w-20 animate-pulse" />
                    }
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    {/* Mobile hamburger - inline, tidak floating */}
                    <button
                      onClick={toggleSidebar}
                      className="md:hidden p-1.5 rounded-lg hover:bg-neutral5 text-neutral2 flex-shrink-0"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" className="fill-neutral2">
                        <path d="M120-240v-80h720v80H120Zm0-200v-80h720v80H120Zm0-200v-80h720v80H120Z" />
                      </svg>
                    </button>
                    <div>
                      <div className="text-[10px] font-bold text-neutral3 tracking-wider uppercase mb-0.5">
                        Bengkel Koding LMS
                      </div>
                      <h2 className="text-lg font-bold text-[#1A202C]">
                        {currentArticle.title}
                      </h2>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="px-3 py-1 bg-[#E8F0FE] text-[#1A73E8] text-xs font-semibold rounded-full">
                      {courseProgress}% selesai
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Main content slot */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col justify-between">
              <div className="w-full flex-1 flex flex-col">
                {/* Always render children so their mounting effects can run and fetch data */}
                <div className={!currentArticle ? "hidden" : "flex-1 flex flex-col"}>
                  {currentArticle?.type === "QUIZ" ? (
                    <div className="flex-1 flex flex-col">
                      {children}
                    </div>
                  ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 md:p-8 flex-1 flex flex-col">
                      {children}
                    </div>
                  )}
                </div>

                {!currentArticle && (
                  !hasAnyMaterial ? (
                    <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-8 md:p-12 flex-1 flex flex-col items-center justify-center text-center">
                      <div className="w-16 h-16 bg-neutral5 rounded-full flex items-center justify-center mb-4 text-neutral3">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          height="32"
                          width="32"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                        </svg>
                      </div>
                      <h3 className="text-base font-semibold text-neutral1 mb-1">
                        Tidak ada materi untuk kursus ini
                      </h3>
                      <p className="text-xs text-neutral3 max-w-sm">
                        Materi atau section pembelajaran untuk kursus ini belum tersedia.
                      </p>
                    </div>
                  ) : (
                    // Loading Skeleton for content
                    <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 md:p-8 flex-1 flex flex-col space-y-6">
                      {/* Badge & Title Skeleton */}
                      <div className="flex gap-2">
                        <div className="h-5 bg-neutral4 rounded w-16 animate-pulse" />
                        <div className="h-5 bg-neutral4 rounded w-12 animate-pulse" />
                      </div>
                      <div className="h-8 bg-neutral4 rounded-lg w-1/3 animate-pulse" />

                      {/* Content paragraphs Skeletons */}
                      <div className="space-y-3 mt-4">
                        <div className="h-4 bg-neutral4 rounded w-full animate-pulse" />
                        <div className="h-4 bg-neutral4 rounded w-5/6 animate-pulse" />
                        <div className="h-4 bg-neutral4 rounded w-4/5 animate-pulse" />
                        <div className="h-4 bg-neutral4 rounded w-11/12 animate-pulse" />
                      </div>

                      <div className="space-y-3 mt-6">
                        <div className="h-4 bg-neutral4 rounded w-full animate-pulse" />
                        <div className="h-4 bg-neutral4 rounded w-2/3 animate-pulse" />
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>

            <FooterNav />
          </div>
        </main>
      </div>
    </CourseLockGuard>
  );
}