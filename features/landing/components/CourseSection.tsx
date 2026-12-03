"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";

interface Course {
  id: number;
  image: string;
  level: string;
  title: string;
  rating: number;
  brief_description: string;
  student_count: number;
}

interface PathDetail {
  id: number;
  name: string;
  short_description: string;
  course_count: number;
  classroom_count: number;
  student_count: number;
  path_category?: {
    id: number;
    name: string;
  } | null;
  courses: Course[];
}

interface Path {
  id: number;
  name: string;
  description: string;
  image: string;
  path_category?: {
    id: number;
    name: string;
  } | null;
}

interface CourseSectionProps {
  listPaths: Path[];
  pathDetail: PathDetail;
  activeIdPath: number;
  onPathChange: (id: number) => void;
  isLoading?: boolean;
  categories?: string[];
}

const thumbGradients = [
  "linear-gradient(135deg, #6B21A8, #4F46E5, #2563EB)",
  "linear-gradient(135deg, #0EA5E9, #6366F1)",
  "linear-gradient(135deg, #F59E0B, #EF4444)",
];

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width="12" height="12" viewBox="0 0 24 24" fill={i <= rating ? "#FFC93C" : "#E5E7EB"}>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
      <span className="ml-1 text-xs text-slate-500">{rating}</span>
    </span>
  );
}

function SkeletonLine({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse bg-slate-200 rounded ${className}`} />;
}

function SkeletonCard() {
  return (
    <div className="rounded-xl overflow-hidden border border-slate-100 bg-white">
      <div className="h-32 animate-pulse bg-slate-200" />
      <div className="p-3.5 space-y-2.5">
        <SkeletonLine className="h-4 w-3/4" />
        <div className="flex items-center gap-3">
          <SkeletonLine className="h-3 w-16" />
          <SkeletonLine className="h-3 w-20" />
        </div>
      </div>
    </div>
  );
}

export default function CourseSection({
  listPaths,
  pathDetail,
  activeIdPath,
  onPathChange,
  isLoading,
}: CourseSectionProps) {
  return (
    <section className="relative px-4 py-16 md:px-16 md:py-24 bg-white">
      {/* Custom scrollbar tipis buat sidebar path & grid kursus */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 999px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: #94a3b8;
        }
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #cbd5e1 transparent;
        }
      `}</style>

      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8 md:mb-10 text-center md:text-left">
          <div className="inline-flex items-center gap-2 text-blue-600 font-semibold text-xs md:text-sm mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
            Mulai Belajar
          </div>
          <h2 className="font-bold text-2xl md:text-4xl text-slate-900 leading-tight tracking-tight mb-2.5 md:mb-3">
            Eksplor{" "}
            <span
              className="text-transparent bg-clip-text"
              style={{ backgroundImage: "linear-gradient(95deg, #1D4ED8 10%, #0891B2 90%)" }}
            >
              Kursus
            </span>{" "}
            Kami
          </h2>
          <p className="text-slate-500 text-sm md:text-base leading-relaxed max-w-lg mx-auto md:mx-0">
            Pilih learning path yang sesuai tujuanmu dan mulai belajar dari kursus-kursus pilihan bersama mentor berpengalaman.
          </p>
        </div>

        {/* MOBILE: horizontal pill tabs */}
        <div className="lg:hidden mb-5">
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {listPaths.map((path) => {
              const isActive = path.id === activeIdPath;
              return (
                <button
                  key={path.id}
                  onClick={() => onPathChange(path.id)}
                  className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-150 border ${isActive
                      ? "bg-navy text-white border-transparent shadow-md"
                      : "bg-white text-slate-700 border-slate-200 hover:border-blue-300 hover:text-blue-600"
                    }`}
                  style={isActive ? { background: "#1A2A6C" } : {}}
                >
                  <div className="w-5 h-5 rounded-full overflow-hidden flex-shrink-0">
                    {path.image && (
                      <img
                        src={path.image}
                        alt={path.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  {path.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Layout: Sidebar (desktop) + Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-7 items-start">

          {/* DESKTOP: sticky sidebar — default nampilin ~5 item, lebih dari itu scroll di dalem */}
          <aside className="hidden lg:flex bg-white border border-slate-100 rounded-2xl overflow-hidden sticky top-6 flex-col">
            <div className="px-5 py-4 border-b border-slate-100 flex-shrink-0">
              <p className="text-[11px] font-bold tracking-widest text-slate-500 uppercase">
                Learning Path
              </p>
            </div>
            <nav className="custom-scrollbar flex flex-col overflow-y-auto max-h-[360px]">
              {listPaths.map((path) => {
                const isActive = path.id === activeIdPath;
                return (
                  <button
                    key={path.id}
                    onClick={() => onPathChange(path.id)}
                    className={`relative flex items-center gap-3 px-4 py-3 text-left transition-colors duration-150 ${isActive
                        ? "bg-blue-50"
                        : "hover:bg-slate-50"
                      }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="course-path-desktop"
                        transition={{ type: "spring", stiffness: 320, damping: 28 }}
                        className="absolute left-0 top-0 bottom-0 w-[3px] bg-blue-600"
                      />
                    )}
                    <div className={`w-9 h-9 rounded-lg overflow-hidden flex-shrink-0 ${isActive ? "ring-2 ring-blue-600" : ""}`}>
                      {path.image && (
                        <img
                          src={path.image}
                          alt={path.name}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <span className={`text-sm font-semibold truncate ${isActive ? "text-blue-600" : "text-slate-800"}`}>
                      {path.name}
                    </span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Panel */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 md:p-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={isLoading ? "loading" : `path-${pathDetail.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >

            {/* Panel Header */}
            <h3 className="font-bold text-xl md:text-2xl text-slate-900 mb-3">
              {pathDetail.name}
            </h3>

            {/* Badges */}
            <div className="flex flex-wrap gap-2.5 md:gap-3.5 mb-3 items-center">
              {pathDetail.path_category?.name && (
                <span className="flex items-center gap-1.5 text-xs text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                  {pathDetail.path_category.name}
                </span>
              )}
              <span className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5B6478" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
                {pathDetail.course_count} Kursus
              </span>
              <span className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5B6478" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" />
                </svg>
                {pathDetail.classroom_count} Kelas
              </span>
              <span className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5B6478" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                {pathDetail.student_count} Mahasiswa
              </span>
            </div>

            {/* Description */}
            <p className="text-sm text-slate-500 leading-relaxed mb-6 pb-5 border-b border-slate-100">
              {pathDetail.short_description}
            </p>

            {/* Course Grid — default nampilin 2 baris (6 kursus di desktop), lebih dari itu scroll di dalem */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : pathDetail.courses.length === 0 ? (
              <div className="py-10 text-center text-slate-500 text-sm">
                🚧 Kursus untuk path ini segera hadir.
              </div>
            ) : (
              <div className="custom-scrollbar max-h-[480px] md:max-h-[280px] overflow-y-auto pr-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pathDetail.courses.map((course) => {
                    const gradient = thumbGradients[course.id % 3];
                    return (
                      <Link
                        key={course.id}
                        href={`/kursus/${course.id}`}
                        className="rounded-xl overflow-hidden border border-slate-100 bg-white hover:-translate-y-1 hover:shadow-lg transition-all duration-200"
                      >
                        {/* Thumbnail */}
                        <div
                          className="h-32 flex items-center justify-center relative overflow-hidden"
                          style={{ background: gradient }}
                        >
                          {course.image && (
                            <img
                              src={course.image}
                              alt={course.title}
                              className="w-full h-full object-cover"
                            />
                          )}
                          <span
                            className={`absolute top-2.5 right-2.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-white ${course.level === "Pemula"
                                ? "text-green-600"
                                : course.level === "Menengah"
                                  ? "text-amber-700"
                                  : "text-blue-600"
                              }`}
                          >
                            {course.level}
                          </span>
                        </div>

                        {/* Body */}
                        <div className="p-3.5">
                          <h4 className="font-semibold text-sm text-slate-900 leading-snug mb-2.5">
                            {course.title}
                          </h4>
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1 text-xs text-slate-500">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                              </svg>
                              {course.student_count}
                            </span>
                            <StarRating rating={course.rating} />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}