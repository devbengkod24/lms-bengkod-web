"use client";
import { useKursusContext } from "@/app/component/kursus/KursusContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function FooterNav() {
  const { currentArticle, courseId, isSidebarCollapsed, setSidebarCollapsed } = useKursusContext();
  const router = useRouter();

  console.log("FooterNav currentArticle:", currentArticle);
  console.log("FooterNav currentArticle.next:", currentArticle?.next);

  useEffect(() => {
    const stored = localStorage.getItem("sidebarCollapsed");
    if (stored === "true") setSidebarCollapsed(true);
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed(!isSidebarCollapsed);
    localStorage.setItem("sidebarCollapsed", String(!isSidebarCollapsed));
  };

  const handlePrev = () => {
    if (currentArticle?.prev) {
      let prevType = "sub-section";
      if (currentArticle.prev.type === "SUB_SUB_SECTION") prevType = "sub-sub-section";
      else if (currentArticle.prev.type === "QUIZ") prevType = "quiz";
      else if (currentArticle.prev.type === "ASSIGNMENT") prevType = "assignment";
      router.push(`/kursus/${courseId}/${prevType}/${currentArticle.prev.id}`);
    }
  };

  const handleNext = () => {
    if (currentArticle?.next) {
      let nextType = "sub-section";
      if (currentArticle.next.type === "SUB_SUB_SECTION") nextType = "sub-sub-section";
      else if (currentArticle.next.type === "QUIZ") nextType = "quiz";
      else if (currentArticle.next.type === "ASSIGNMENT") nextType = "assignment";
      router.push(`/kursus/${courseId}/${nextType}/${currentArticle.next.id}`);
    }
  };

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={toggleSidebar}
        className="hidden md:flex absolute top-1/2 -translate-y-1/2 z-30 w-5 h-10 items-center justify-center transition-all duration-[0.22s] ease-in-out bg-[#1A73E8] border border-[#1A73E8] rounded-r-md shadow-sm hover:bg-[#185FA5] cursor-pointer"
        style={{ left: isSidebarCollapsed ? 0 : 260 }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="3" stroke="currentColor" className="w-3.5 h-3.5 text-white">
          {isSidebarCollapsed ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          )}
        </svg>
      </button>

      {/* Footer */}
      <footer className="flex-shrink-0 px-6 py-3 border-t border-neutral4 bg-white">
        <div className="flex items-center justify-between">
          <button
            className={`flex items-center gap-1 px-3 py-1.5 text-sm rounded-md transition-colors ${
              currentArticle?.prev ? "text-neutral2 hover:text-primary1 hover:bg-primary5" : "text-neutral3 cursor-not-allowed"
            }`}
            disabled={!currentArticle?.prev}
            onClick={handlePrev}
          >
            <span>‹</span>
            <span>{currentArticle?.prev?.name ?? "Sebelumnya"}</span>
          </button>

          <div className="text-sm text-neutral2 font-medium">
            {currentArticle?.title || "..."}
          </div>

          <button
            className={`flex items-center gap-1 px-3 py-1.5 text-sm rounded-md transition-colors ${
              currentArticle?.next ? "text-neutral2 hover:text-primary1 hover:bg-primary5" : "text-neutral3 cursor-not-allowed"
            }`}
            disabled={!currentArticle?.next}
            onClick={handleNext}
          >
            <span>{currentArticle?.next?.name ?? "Selanjutnya"}</span>
            <span>›</span>
          </button>
        </div>
      </footer>
    </>
  );
}