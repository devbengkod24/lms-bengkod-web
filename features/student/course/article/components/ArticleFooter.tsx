"use client";

import type { CourseArticleNavigation } from "../types/navigation";

export function ArticleFooter({ currentArticle, handlePrev, handleNext }: {
  currentArticle?: CourseArticleNavigation;
  handlePrev: () => void;
  handleNext: () => void;
}) {
  return (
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
        <div className="text-sm text-neutral2 font-medium group-data-[student=true]/course:hidden">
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
  );
}
