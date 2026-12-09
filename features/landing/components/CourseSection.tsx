"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getLearningPathCategories } from "@/features/landing/services/featuredLearningPaths";

type CategoryList = Awaited<ReturnType<typeof getLearningPathCategories>>;

const categoryMetrics = [
  ["course_count", "Kursus"],
  ["classroom_count", "Kelas"],
  ["student_count", "Mahasiswa"],
] as const;

const formatCount = new Intl.NumberFormat("id-ID");

export default function CourseSection() {
  const [categories, setCategories] = useState<CategoryList | "error" | null>(null);

  useEffect(() => {
    let cancelled = false;
    getLearningPathCategories()
      .then(data => {
        if (!cancelled) setCategories(data);
      })
      .catch(() => {
        if (!cancelled) setCategories("error");
      });
    return () => { cancelled = true; };
  }, []);

  const status = categories === null
    ? "Memuat kategori learning path..."
    : categories === "error"
      ? "Kategori gagal dimuat. Buka katalog learning path untuk melihat pilihan yang tersedia."
      : categories.length === 0
        ? "Belum ada kategori learning path."
        : "";

  return (
    <section aria-labelledby="learning-path-categories" className="bg-white px-4 py-16 md:px-16 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 md:mb-10">
          <div>
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-blue-700">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              Mulai Belajar
            </p>
            <h2 id="learning-path-categories" className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              Kategori Learning Path
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-600 md:text-base">
              Temukan bidang yang ingin kamu pelajari. Daftar kursus tersedia di katalog learning path.
            </p>
          </div>
        </div>

        <p role="status" className={status ? "text-sm text-slate-600" : "sr-only"}>
          {status}
        </p>

        {Array.isArray(categories) && categories.length > 0 && (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map(category => (
              <li key={category.id} className="flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white">
                <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-t-[11px] border-b border-blue-100 bg-primary5 px-4 py-4 sm:px-5">
                  <h3 className="min-w-0 break-words text-xl font-semibold leading-snug tracking-tight text-primary1">
                    {category.name}
                  </h3>
                  <p className="whitespace-nowrap rounded-md bg-white/80 px-2 py-1 text-xs font-medium tabular-nums text-primary1">
                    {formatCount.format(category.path_count)} learning path
                  </p>
                </header>
                <div className="flex-1">
                  {category.description?.trim() && (
                    <p className="break-words px-4 py-4 text-sm leading-relaxed text-slate-700 sm:px-5">
                      {category.description}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 rounded-b-xl border-t border-slate-200 bg-slate-50 px-3 py-1 sm:px-4">
                  <dl className="flex flex-wrap items-center gap-x-2 gap-y-1 py-2 text-xs text-slate-600">
                    {categoryMetrics.map(([metric, label]) => (
                      <div key={metric} className="inline-flex items-baseline gap-1 whitespace-nowrap">
                        <dt>{label}</dt>
                        <dd className="order-first font-semibold tabular-nums text-slate-900">
                          {formatCount.format(category[metric])}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <Link
                    href={{ pathname: "/learning-path", query: { category: category.name } }}
                    aria-label={`Lihat path ${category.name}`}
                    className="ml-auto inline-flex min-h-11 shrink-0 items-center gap-1 rounded text-xs font-semibold text-primary1 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                  >
                    Lihat path <span aria-hidden="true" className="max-[359px]:hidden">→</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
