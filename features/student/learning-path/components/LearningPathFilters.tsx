"use client";

import { useEffect, useRef, useState } from "react";
import { RiArrowLeftSLine, RiArrowRightSLine, RiSearchLine } from "@remixicon/react";
import type { LearningPathResponse, LearningStatus } from "@/app/interface/dashboard/student/LearningPath";

const statuses: { value: LearningStatus | ""; label: string }[] = [
  { value: "", label: "Semua" },
  { value: "dipelajari", label: "Dipelajari" },
  { value: "belum dipelajari", label: "Belum Dipelajari" },
  { value: "selesai", label: "Selesai" },
];

function CategoryRail({ categories, category, setCategory }: {
  categories: string[];
  category: string;
  setCategory: (value: string) => void;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState({ left: false, right: false });

  useEffect(() => {
    const element = rail.current;
    if (!element) return;

    function update() {
      const { scrollLeft, clientWidth, scrollWidth } = element;
      setCanScroll({ left: scrollLeft > 1, right: scrollLeft + clientWidth < scrollWidth - 1 });
    }

    const observer = new ResizeObserver(update);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    element.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, [categories.length]);

  function scroll(direction: number) {
    const element = rail.current;
    if (!element) return;
    element.scrollBy({
      left: direction * Math.max(120, element.clientWidth * 0.75),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  const arrow = "grid size-7 shrink-0 place-items-center rounded-full border border-slate-200 bg-surface text-slate-600 hover:bg-navy50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700 disabled:text-slate-400 disabled:hover:bg-surface";

  return (
    <div className="flex items-center gap-3 border-y border-slate-200 bg-slate-50 px-5 py-3 sm:px-[22px]">
      <div ref={rail} className="no-scrollbar min-w-0 flex-1 overflow-x-auto">
        <div role="group" aria-label="Kategori pembelajaran" className="flex w-max gap-2">
          {["", ...categories].map((name) => (
            <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}
              className={"h-[30px] shrink-0 whitespace-nowrap rounded-full border px-3.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy700 " +
                (category === name ? "border-navy800 bg-navy800 font-semibold text-white" : "border-slate-200 bg-surface font-medium text-slate-600 hover:bg-navy50")}>
              {name || "Semua"}
            </button>
          ))}
        </div>
      </div>
      <div className="flex shrink-0 gap-1.5">
        <button type="button" aria-label="Geser kategori ke kiri" className={arrow} disabled={!canScroll.left} onClick={() => scroll(-1)}><RiArrowLeftSLine className="size-3.5" aria-hidden="true" /></button>
        <button type="button" aria-label="Geser kategori ke kanan" className={arrow} disabled={!canScroll.right} onClick={() => scroll(1)}><RiArrowRightSLine className="size-3.5" aria-hidden="true" /></button>
      </div>
    </div>
  );
}

export function LearningPathFilters({ categories, category, setCategory, status, setStatus, query, setQuery, categoryPaths }: {
  categories: string[];
  category: string;
  setCategory: (value: string) => void;
  status: LearningStatus | "";
  setStatus: (value: LearningStatus | "") => void;
  query: string;
  setQuery: (value: string) => void;
  categoryPaths: LearningPathResponse[];
}) {
  return (
    <>
      <CategoryRail categories={categories} category={category} setCategory={setCategory} />
      <div className="flex flex-col gap-x-4 px-5 sm:px-[22px] lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Status pembelajaran" className="no-scrollbar flex min-w-0 gap-5 overflow-x-auto">
          {statuses.map(({ value, label }) => {
            const active = status === value;
            const count = value ? categoryPaths.filter((path) => path.learning_status === value).length : categoryPaths.length;
            return (
              <button key={value} type="button" aria-pressed={active} onClick={() => setStatus(value)}
                className={"inline-flex h-[50px] shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy700 " +
                  (active ? "border-navy800 font-semibold text-navy800" : "border-transparent text-slate-500 hover:text-navy800")}>
                {label}
                <span className={"rounded-full px-1.5 py-0.5 text-[10.5px] leading-4 " + (active ? "bg-navy50 text-navy800" : "bg-slate-100 text-slate-500")}>{count}</span>
              </button>
            );
          })}
        </div>
        <label className="relative my-2 block w-full shrink-0 lg:my-0 lg:w-[250px]">
          <RiSearchLine className="pointer-events-none absolute left-3 top-1/2 size-[13px] -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari learning path…" aria-label="Cari learning path saya"
            className="h-[34px] w-full rounded-lg border border-slate-200 bg-surface pl-8 pr-3 text-xs text-ink placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700" />
        </label>
      </div>
    </>
  );
}
