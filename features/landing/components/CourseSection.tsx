"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  featuredLearningPaths,
  getFeaturedLearningPaths,
} from "@/features/landing/services/featuredLearningPaths";

type FeaturedResult = Awaited<ReturnType<typeof getFeaturedLearningPaths>>;

export default function CourseSection() {
  const [result, setResult] = useState<FeaturedResult | null>(null);

  useEffect(() => {
    let cancelled = false;
    getFeaturedLearningPaths().then(data => {
      if (!cancelled) setResult(data);
    });
    return () => { cancelled = true; };
  }, []);

  return (
    <section aria-labelledby="featured-learning-paths" className="bg-white px-4 py-16 md:px-16 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 md:mb-10">
          <div>
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-blue-700">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              Mulai Belajar
            </p>
            <h2 id="featured-learning-paths" className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              Eksplor Learning Path
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-600 md:text-base">
              Pilih learning path yang sesuai tujuanmu dan mulai belajar dari kursus-kursus pilihan bersama mentor berpengalaman.
            </p>
          </div>
          <Link
            href="/learning-path"
            className="inline-flex min-h-11 items-center gap-1 rounded text-sm font-semibold text-blue-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Lihat semua learning path <span aria-hidden="true">→</span>
          </Link>
        </div>

        {!result && <p role="status" className="sr-only">Memuat learning path...</p>}
        {result?.failed && (
          <p role="status" className="mb-4 text-sm text-slate-600">
            Detail learning path belum dapat dimuat. Buka katalog untuk melihat pilihan yang tersedia.
          </p>
        )}

        <ul aria-busy={!result} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {result ? result.cards.map(card => (
            <li key={card.title} className="min-w-0">
              <Link
                href={card.href}
                aria-label={`Lihat learning path ${card.title}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <div className={`flex aspect-[5/2] items-start justify-end bg-gradient-to-br p-4 ${card.color}`}>
                  {card.comingSoon ? (
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">Segera hadir</span>
                  ) : card.level && (
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">{card.level}</span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h3 className="text-lg font-bold text-slate-900">{card.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{card.description}</p>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-slate-100 pt-4">
                    {card.stats && <p className="text-xs text-slate-600">{card.stats}</p>}
                    <span className="ml-auto whitespace-nowrap text-sm font-semibold text-blue-700 group-hover:underline">
                      {card.href === "/learning-path" ? "Lihat katalog" : "Lihat Path"} <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          )) : featuredLearningPaths.map(path => (
            <li key={path.title} aria-hidden="true" className="overflow-hidden rounded-2xl border border-slate-200">
              <div className="aspect-[5/2] bg-slate-200 motion-safe:animate-pulse" />
              <div className="h-40 bg-slate-50" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
