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