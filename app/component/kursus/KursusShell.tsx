"use client";
import { useKursusContext } from "@/app/component/kursus/KursusContext";
import NavigationSidebar from "@/app/component/kursus/NavigationSidebar";
import FooterNav from "@/app/component/kursus/FooterNav";
import { useEffect } from "react";

export default function KursusShell({ children }: { children: React.ReactNode }) {
  const { isSidebarCollapsed, toggleSidebar, setSidebarCollapsed, sections, courseProgress, courseId, courseTitle, completedItems } = useKursusContext();

  useEffect(() => {
    if (window.innerWidth < 768) {
      setSidebarCollapsed(true);
    }
  }, []);

  return (
    <div className="fixed inset-0 w-screen h-screen flex flex-col">
      {/* Header */}
      <header className="flex-shrink-0 h-14 px-4 border-b border-neutral4 bg-white flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="md:hidden p-1.5 rounded-md hover:bg-primary5 text-neutral2 transition-colors flex-shrink-0"
        >
          <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" className="fill-neutral2">
            <path d="M120-240v-80h720v80H120Zm0-200v-80h720v80H120Zm0-200v-80h720v80H120Z" />
          </svg>
        </button>
        <h1 className="text-base font-medium text-neutral1 truncate">{courseTitle}</h1>
      </header>

      <main className="flex flex-1 overflow-hidden relative">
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
          <NavigationSidebar sections={sections} courseProgress={courseProgress} courseId={courseId} completedItems={completedItems} />
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto bg-white w-full">{children}</div>
          <FooterNav />
        </div>
      </main>
    </div>
  );
}