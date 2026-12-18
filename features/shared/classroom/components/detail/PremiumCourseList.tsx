"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { RiBook2Line, RiStarFill } from "@remixicon/react";
import { ClassroomPanelTitle } from "./ClassroomPanelTitle";

export interface PremiumCourse {
  id: number;
  title: string;
  href: string;
  image?: string;
  level?: string | null;
  rating?: number | null;
}

function CourseCover({ image }: { image?: string }) {
  const [failed, setFailed] = useState(false);
  const source = image?.trim();
  const fallback = "/img/kursus-image-1.png";
  return (
    <Image
      src={source && !failed ? source : fallback}
      alt=""
      fill
      unoptimized
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}

function levelColor(level: string) {
  const value = level.toLowerCase();
  if (["pemula", "dasar", "beginner"].includes(value)) return "bg-emerald-50 text-emerald-800";
  if (["menengah", "intermediate"].includes(value)) return "bg-navy50 text-navy800";
  if (["mahir", "lanjut", "advanced", "expert"].includes(value)) return "bg-violet-50 text-violet-800";
  return "bg-slate-100 text-slate-700";
}

function CourseMetadata({ course }: { course: PremiumCourse }) {
  const level = course.level?.trim();
  const rating = course.rating;
  const hasRating = typeof rating === "number" && Number.isFinite(rating) && rating > 0;
  if (!level && !hasRating) return null;

  return (
    <div className="mt-auto flex flex-wrap items-center gap-1.5 px-2.5 pb-2.5">
      {level && (
        <span className={`max-w-full break-words rounded-md px-1.5 py-0.5 text-xs font-semibold ${levelColor(level)}`}>
          {level}
        </span>
      )}
      {hasRating && (
        <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-ink">
          <RiStarFill size={13} className="text-amber-500" aria-hidden />
          <span className="sr-only">Rating </span>{rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}

function PremiumCourseCard({ course }: { course: PremiumCourse }) {
  return (
    <Link href={course.href} target="_blank" rel="noopener noreferrer"
      className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-white hover:border-navy100 hover:shadow-md focus-visible:ring-2 focus-visible:ring-navy700 motion-safe:transition-[transform,box-shadow,border-color] motion-safe:duration-150 motion-safe:hover:-translate-y-0.5">
      <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-slate-50">
        <CourseCover key={course.image} image={course.image} />
      </div>
      <h3 title={course.title} className="m-2.5 line-clamp-2 [overflow-wrap:anywhere] !text-sm font-bold leading-5 text-ink">
        {course.title}
      </h3>
      <CourseMetadata course={course} />
    </Link>
  );
}

export function PremiumCourseList({ courses, emptyMessage }: { courses: PremiumCourse[]; emptyMessage: string }) {
  return (
    <section className="min-w-0 rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5">
      <ClassroomPanelTitle title="Kursus Tersedia" icon={<RiBook2Line size={18} />}>{courses.length} kursus</ClassroomPanelTitle>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {courses.map(course => <PremiumCourseCard key={course.id} course={course} />)}
      </div>
      {!courses.length && <p className="py-8 text-center !text-sm text-muted-foreground">{emptyMessage}</p>}
    </section>
  );
}
