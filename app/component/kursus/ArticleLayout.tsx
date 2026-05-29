"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import NavigationSidebar from "./NavigationSidebar";

interface SubSubSection {
  id: number;
  title: string;
  sort_order: number;
  completed: boolean;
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
  sort_order: number;
  sub_sections: SubSection[];
}

interface ArticleLayoutProps {
  children: React.ReactNode;
  sections: Section[];
  courseProgress?: number;
  courseTitle?: string;
  courseId?: string;
  currentArticle?: {
    id: number;
    title: string;
    type?: string;
    prev?: { id: number; name: string; type?: string } | null;
    next?: { id: number; name: string; type?: string } | null;
  };
}

const SIDEBAR_WIDTH = 260;

const ArticleLayout = ({
  children,
  sections = [],
  courseProgress = 0,
  courseTitle = "",
  courseId = "",
  currentArticle,
}: ArticleLayoutProps) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem("sidebarCollapsed");
    if (stored === "true") {
      setIsSidebarCollapsed(true);
    }
  }, []);

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => {
      const newValue = !prev;
      localStorage.setItem("sidebarCollapsed", String(newValue));
      return newValue;
    });
  };

  // Use this to avoid hydration mismatch - only render actual state after mount
  const sidebarCollapsed = mounted ? isSidebarCollapsed : false;

  const router = useRouter();

  const handlePrev = () => {
    if (currentArticle?.prev) {
      const prevType = currentArticle.prev.type?.toLowerCase().includes("sub_sub") ? "sub-sub-section" : "sub-section";
      router.push(`/kursus/${courseId}/${prevType}/${currentArticle.prev.id}`);
    }
  };

  const handleNext = () => {
    if (currentArticle?.next) {
      const nextType = currentArticle.next.type?.toLowerCase().includes("sub_sub") ? "sub-sub-section" : "sub-section";
      router.push(`/kursus/${courseId}/${nextType}/${currentArticle.next.id}`);
    }
  };

  return (
    <div className="fixed inset-0 w-screen h-screen flex flex-col">
      {/* TOPBAR - Full Width */}
      <header className="flex-shrink-0 h-14 px-4 border-b border-neutral4 bg-white flex items-center">
        <div className="flex items-center gap-3">
          {/* Back to Kursus Link */}
          <button
            onClick={() => router.back()}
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
          className={`ml-auto p-2 hover:bg-neutral5 rounded-md transition-colors lg:hidden ${!sidebarCollapsed ? "hidden" : ""}`}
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
      <main className="flex flex-1 overflow-hidden relative">
        {/* SIDEBAR - With smooth width transition */}
        <div
          className={`h-full flex-shrink-0 transition-[width] duration-[0.22s] ease-in-out border-r border-neutral4 ${
            sidebarCollapsed ? "w-0" : `w-[${SIDEBAR_WIDTH}px]`
          }`}
          style={sidebarCollapsed ? { overflow: "hidden" } : {}}
        >
          <NavigationSidebar
            sections={sections}
            courseProgress={courseProgress}
            isCollapsed={sidebarCollapsed}
            onToggleCollapse={toggleSidebar}
            courseId={courseId}
          />
        </div>

        {/* TOGGLE BUTTON - Bookmark style tab attached to right edge of sidebar */}
        <button
          onClick={toggleSidebar}
          className="hidden lg:block absolute top-1/2 -translate-y-1/2 z-10 w-6 h-12 items-center justify-center transition-all duration-[0.22s] ease-in-out bg-[#185FA5] border-t border-r border-b border-[#185FA5] rounded-r-md"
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
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto bg-white">
            {children}
          </div>

          {/* FOOTER - Only in content area, sticky at bottom */}
          <footer className="flex-shrink-0 px-6 py-3 border-t border-neutral4 bg-white">
            <div className="flex items-center justify-between">
              {/* Previous Button */}
              <button
                className={`flex items-center gap-1 px-3 py-1.5 text-sm rounded-md transition-colors ${
                  currentArticle?.prev
                    ? "text-neutral2 hover:text-primary1 hover:bg-primary5"
                    : "text-neutral3 cursor-not-allowed"
                }`}
                disabled={!currentArticle?.prev}
                onClick={handlePrev}
              >
                <span>←</span>
                <span>{currentArticle?.prev?.name ?? "Sebelumnya"}</span>
              </button>

              {/* Article indicator */}
              <div className="text-sm text-neutral2 font-medium">
                {currentArticle?.title || "..."}
              </div>

              {/* Next Button */}
              <button
                className={`flex items-center gap-1 px-3 py-1.5 text-sm rounded-md transition-colors ${
                  currentArticle?.next
                    ? "text-neutral2 hover:text-primary1 hover:bg-primary5"
                    : "text-neutral3 cursor-not-allowed"
                }`}
                disabled={!currentArticle?.next}
                onClick={handleNext}
              >
                <span>{currentArticle?.next?.name ?? "Selanjutnya"}</span>
                <span>→</span>
              </button>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
};

export default ArticleLayout;
