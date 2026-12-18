"use client";

import Image from "next/image";
import Link from "next/link";
import { badgeCategoryName } from "../../utils/learningPathList";
import type { LearningPathList } from "../../types";

// Modern Lucide-style outline icons
const EyeIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EditIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    <path d="m15 5 4 4" />
  </svg>
);

const ArchiveIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect width="20" height="5" x="2" y="3" rx="1" />
    <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
    <path d="M10 12h4" />
  </svg>
);

const EmptyIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    height="48"
    width="48"
    viewBox="0 -960 960 960"
    className="opacity-30 fill-current"
  >
    <path d="M160-80q-33 0-56.5-23.5T80-160v-440q0-33 23.5-56.5T160-680h200v-120q0-33 23.5-56.5T440-880h80q33 0 56.5 23.5T600-800v120h200q33 0 56.5 23.5T880-600v440q0 33-23.5 56.5T800-80H160Zm280-600h80v-120h-80v120Z" />
  </svg>
);

interface LearningPathGridProps {
  data: LearningPathList | undefined;
  onArchive: (id: number, name: string) => void;
}

export function LearningPathGrid({ data, onArchive }: LearningPathGridProps) {
  if (!data || !data.data || data.data.length === 0) {
    return (
      <div className="bg-white rounded-[16px] shadow-sm border border-gray-200 px-6 py-16 flex flex-col items-center gap-3 text-gray-400">
        <EmptyIcon />
        <p className="text-sm font-medium">Tidak ada learning path tersedia</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {data.data.map((learningPath, index) => {
        const pathCategoryName = badgeCategoryName(learningPath.path_category);

        return (
          <div
            key={learningPath.id || index}
            className="group bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-[0_2px_10px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_28px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              {/* Image Banner */}
              <div className="p-3 pb-0">
                <div className="relative w-full h-[155px] bg-slate-100 rounded-xl overflow-hidden">
                  <Image
                    src={learningPath.image || "/gambar-kosong.png"}
                    alt={learningPath.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 300px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 pt-3.5 flex flex-col gap-2">
                {/* Title */}
                <Link
                  href={`learning-path/${learningPath.id}`}
                  className="text-[16px] font-bold text-slate-900 leading-[1.35] line-clamp-2 group-hover:text-blue-600 transition-colors"
                  title={learningPath.name}
                >
                  {learningPath.name}
                </Link>

                {/* Short Description */}
                {learningPath.short_description && (
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                    {learningPath.short_description}
                  </p>
                )}

                {/* Badge Category */}
                {pathCategoryName && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#1E3A8A] border border-blue-100">
                      {pathCategoryName}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Footer Action Buttons */}
            <div className="px-4 pb-4 pt-2.5 border-t border-slate-100/80 flex items-center justify-between gap-2 mt-2">
              <Link
                href={`learning-path/${learningPath.id}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
              >
                Lihat Silabus →
              </Link>

              <div className="flex items-center gap-1.5">
                <Link
                  href={`learning-path/${learningPath.id}`}
                  title="Lihat Detail"
                  aria-label={`Lihat detail ${learningPath.name}`}
                  className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-100 hover:text-blue-700 hover:border-blue-300 flex items-center justify-center transition-all duration-200"
                >
                  <EyeIcon />
                </Link>
                <Link
                  href={`learning-path/${learningPath.id}/edit`}
                  title="Edit"
                  aria-label={`Edit ${learningPath.name}`}
                  className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 text-amber-600 hover:bg-amber-100 hover:text-amber-700 hover:border-amber-300 flex items-center justify-center transition-all duration-200"
                >
                  <EditIcon />
                </Link>
                <button
                  type="button"
                  onClick={() => onArchive(learningPath.id, learningPath.name)}
                  title="Arsipkan"
                  aria-label={`Arsipkan ${learningPath.name}`}
                  className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 hover:text-rose-700 hover:border-rose-300 flex items-center justify-center transition-all duration-200"
                >
                  <ArchiveIcon />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
