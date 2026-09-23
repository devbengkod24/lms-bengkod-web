"use client";
import { useRef } from "react";

interface LearningPathCategoryFilterProps {
  categories: string[];
  activeCategory: string;
  setActiveCategory: (value: string) => void;
}

const LearningPathCategoryFilter = ({
  categories,
  activeCategory,
  setActiveCategory,
}: LearningPathCategoryFilterProps) => {
  const categoryNavRef = useRef<HTMLDivElement>(null);

  const scrollNavLeft = () => {
    categoryNavRef.current?.scrollBy({ left: -200, behavior: "smooth" });
  };

  const scrollNavRight = () => {
    categoryNavRef.current?.scrollBy({ left: 200, behavior: "smooth" });
  };

  if (categories.length <= 1) return null;

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={scrollNavLeft}
        className="flex w-8 h-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 hover:border-blue-300 text-slate-600 hover:text-[#1E3A8A] transition-all shadow-sm active:scale-95"
        aria-label="Kategori Sebelumnya"
        title="Kategori Sebelumnya"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      <div
        ref={categoryNavRef}
        className="flex-1 flex flex-nowrap gap-2.5 overflow-x-auto py-1 scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:none]"
      >
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 ${
                isActive
                  ? "bg-[#1E3A8A] text-white shadow-sm border border-[#1E3A8A] hover:bg-[#162d6b]"
                  : "bg-white text-slate-700 border border-slate-200 hover:border-blue-300 hover:text-[#1E3A8A] hover:bg-blue-50/50"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={scrollNavRight}
        className="flex w-8 h-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 hover:border-blue-300 text-slate-600 hover:text-[#1E3A8A] transition-all shadow-sm active:scale-95"
        aria-label="Kategori Berikutnya"
        title="Kategori Berikutnya"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>
    </div>
  );
};

export default LearningPathCategoryFilter;
