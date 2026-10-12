"use client";
import { useKursusContext } from "@/features/shared/kursus/KursusContext";

export default function SidebarToggle() {
  const { isSidebarCollapsed, toggleSidebar } = useKursusContext();

  return (
    <button
      onClick={toggleSidebar}
      title={isSidebarCollapsed ? "Buka Sidebar" : "Tutup Sidebar"}
      className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="18" height="18" x="3" y="3" rx="3" />
        <path d="M9 3v18" />
        {isSidebarCollapsed ? (
          <path d="m13 15 3-3-3-3" />
        ) : (
          <path d="m14 9-3 3 3 3" />
        )}
      </svg>
    </button>
  );
}