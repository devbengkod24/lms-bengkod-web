"use client";
import { useKursusContext } from "@/app/component/kursus/KursusContext";
import NavigationSidebar from "@/app/component/kursus/NavigationSidebar";
import FooterNav from "@/app/component/kursus/FooterNav";
import { useRouter } from "next/navigation";

export default function KursusShell({ children }: { children: React.ReactNode }) {
  const { isSidebarCollapsed, sections, courseProgress, courseId, courseTitle, completedItems } = useKursusContext();
  const router = useRouter();

  return (
    <div className="fixed inset-0 w-screen h-screen flex flex-col">
      {/* Header */}
      <header className="flex-shrink-0 h-14 px-4 border-b border-neutral4 bg-white flex items-center">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 px-3 py-1.5 text-neutral2 hover:text-primary1 hover:bg-primary5 rounded-md transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="currentColor">
              <path d="m313-440 196 196q12 12 11.5 28T508-188q-12 11-28 11.5T452-188L188-452q-6-6-8.5-13t-2.5-15q0-8 2.5-15t8.5-13l264-264q11-11 27.5-11t28.5 11q12 12 12 28.5T508-715L313-520h447q17 0 28.5 11.5T800-480q0 17-11.5 28.5T760-440H313Z" />
            </svg>
          </button>
          <h1 className="text-base font-medium text-neutral1 truncate max-w-md">{courseTitle}</h1>
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden relative">
        <div className={`h-full flex-shrink-0 border-r border-neutral4 transition-[width] duration-[0.22s] ease-in-out overflow-hidden ${isSidebarCollapsed ? "w-0" : "w-[260px]"}`}>
          <NavigationSidebar sections={sections} courseProgress={courseProgress} courseId={courseId} completedItems={completedItems} />
        </div>

        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto bg-white w-full">{children}</div>
          <FooterNav />
        </div>
      </main>
    </div>
  );
}