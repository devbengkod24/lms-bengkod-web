"use client";
import { useKursusContext } from "@/features/shared/kursus/KursusContext";
import { studentTypography } from "@/features/student/dashboard-ui";
import { useState, useEffect } from "react";
import { ArticleFooter } from "./article/components/ArticleFooter";
import type { CourseArticleNavigation } from "./article/types/navigation";
import { useRouter } from "next/navigation";
import NavigationSidebar from "./NavigationSidebar";

import type { Section } from "./navigation/types";

interface ArticleLayoutProps {
  children: React.ReactNode;
  sections: Section[];
  courseProgress?: number;
  studentTheme?: boolean;
  courseTitle?: string;
  courseId?: string;
  currentArticle?: CourseArticleNavigation;
}

const SIDEBAR_WIDTH = 260;

const ArticleLayout = ({
  children,
  sections = [],
  courseProgress = 0,
  studentTheme = false,
  courseTitle = "",
  courseId = "",
  currentArticle,
}: ArticleLayoutProps) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem("sidebarCollapsed");
    if (studentTheme && window.innerWidth < 1024 || stored === "true") {
      setIsSidebarCollapsed(true);
    }
  }, [studentTheme]);

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => {
      const newValue = !prev;
      localStorage.setItem("sidebarCollapsed", String(newValue));
      return newValue;
    });
  };

  // Use this to avoid hydration mismatch - only render actual state after mount
  const sidebarCollapsed = mounted ? isSidebarCollapsed : studentTheme;

  const router = useRouter();
  const { courseHref } = useKursusContext();

  const handlePrev = () => {
    if (currentArticle?.prev) {
      const prevType = currentArticle.prev.type?.toLowerCase().includes("sub_sub") ? "sub-sub-section" : "sub-section";
      router.push(courseHref(`/kursus/${courseId}/${prevType}/${currentArticle.prev.id}`));
    }
  };

  const handleNext = () => {
    if (currentArticle?.next) {
      const nextType = currentArticle.next.type?.toLowerCase().includes("sub_sub") ? "sub-sub-section" : "sub-section";
      router.push(courseHref(`/kursus/${courseId}/${nextType}/${currentArticle.next.id}`));
    }
  };

  return (
    <div data-student-v3={studentTheme || undefined} data-student={studentTheme} className={studentTypography + " group/course fixed inset-0 flex h-screen w-screen flex-col data-[student=true]:h-dvh data-[student=true]:w-full data-[student=true]:bg-canvas"}>
      {/* TOPBAR - Full Width */}
      <header className="flex-shrink-0 h-14 px-4 border-b border-neutral4 bg-white flex items-center group-data-[student=true]/course:h-16 group-data-[student=true]/course:border-line">
        <div className="flex min-w-0 items-center gap-3">
          {/* Back to Kursus Link */}
          <button
            onClick={() => router.back()}
            aria-label="Kembali"
            className="flex items-center gap-2 px-3 py-1.5 text-neutral2 hover:text-primary1 hover:bg-primary5 rounded-md transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="20px"
              viewBox="0 -960 960 960"
              width="20px"
              fill="currentColor"
            >
              <path d="m313-440 196 196q12 12 11.5 28T508-188q-12 11-28 11.5T452-188L188-452q-6-6-8.5-13t-2.5-15q0-8 2.5-15t8.5-13l264-264q11-11 27.5-11t28.5 11q12 12 12 28.5T508-715L313-520h447q17 0 28.5 11.5T800-480q0 17-11.5 28.5T760-440H313Z" />
            </svg>
          </button>

          {/* Course Title */}
          <h1 className="text-base font-medium text-neutral1 truncate max-w-md">
            {courseTitle}
          </h1>

          {/* Separator */}
          <span className="text-neutral3">/</span>

          {/* Current Article Code/Title */}
          <span className="text-sm text-primary1 font-medium truncate">
            {currentArticle?.title}
          </span>
        </div>

        {/* Mobile menu toggle - only visible on mobile when sidebar is collapsed */}
        <button
          onClick={toggleSidebar}
          aria-label="Buka atau tutup silabus"
          className={`ml-auto p-2 hover:bg-neutral5 rounded-md transition-colors lg:hidden ${!studentTheme && !sidebarCollapsed ? "hidden" : ""}`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            height="24px"
            viewBox="0 -960 960 960"
            width="24px"
            fill="#1E3A8A"
          >
            <path d="M320-600q-17 0-28.5-11.5T280-640q0-17 11.5-28.5T320-680h480q17 0 28.5 11.5T840-640q0 17-11.5 28.5T800-600H320Zm0 160q-17 0-28.5-11.5T280-480q0-17 11.5-28.5T320-520h480q17 0 28.5 11.5T840-480q0 17-11.5 28.5T800-440H320Zm0 160q-17 0-28.5-11.5T280-320q0-17 11.5-28.5T320-360h480q17 0 28.5 11.5T840-320q0 17-11.5 28.5T800-280H320Z" />
          </svg>
        </button>
      </header>

      {/* Main Content Area - Sidebar + Content + Footer */}
      <main className="flex flex-1 overflow-hidden relative group-data-[student=true]/course:gap-3 group-data-[student=true]/course:p-3">
        {/* SIDEBAR - With smooth width transition */}
        <div
          className={`h-full flex-shrink-0 transition-[width] duration-200 ease-in-out border-r border-neutral4 ${
            sidebarCollapsed ? "w-0" : "w-[260px] group-data-[student=true]/course:max-lg:absolute group-data-[student=true]/course:max-lg:z-20 group-data-[student=true]/course:w-[min(72vw,260px)]"
          }`}
          style={sidebarCollapsed ? { overflow: "hidden" } : {}}
        >
          <NavigationSidebar
            sections={sections}
            courseProgress={courseProgress}
            isCollapsed={sidebarCollapsed}
            onToggleCollapse={toggleSidebar}
            courseId={courseId}
            courseTitle={courseTitle}
          />
        </div>

        {/* TOGGLE BUTTON - Bookmark style tab attached to right edge of sidebar */}
        <button
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? "Buka silabus" : "Tutup silabus"}
          className="hidden lg:block absolute top-1/2 -translate-y-1/2 z-10 w-6 h-12 items-center justify-center transition-all duration-200 ease-in-out bg-[#185FA5] border-t border-r border-b border-[#185FA5] rounded-r-md"
          style={{
            left: sidebarCollapsed ? 0 : SIDEBAR_WIDTH,
          }}
        >
          <span
            className="text-white"
            style={{ fontSize: "16px", fontWeight: 600 }}
          >
            {sidebarCollapsed ? "››" : "‹‹"}
          </span>
        </button>

        {/* CONTENT AREA - Vertical flex with content + sticky footer */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden group-data-[student=true]/course:rounded-xl group-data-[student=true]/course:border group-data-[student=true]/course:border-line">
          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto bg-white">
            {children}
          </div>

          {/* FOOTER - Only in content area, sticky at bottom */}
          <ArticleFooter currentArticle={currentArticle} handlePrev={handlePrev} handleNext={handleNext} />
        </div>
      </main>
    </div>
  );
};

export default ArticleLayout;
