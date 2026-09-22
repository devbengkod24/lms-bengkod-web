"use client";

import Image from "next/image";
import React from "react";
import { LearningPathResponse } from "@/app/interface/dashboard/admin/LearningPath";

// Modern Lucide-style outline icons
const RestoreIcon = () => (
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
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

const TrashIcon = () => (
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
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    <line x1="10" x2="10" y1="11" y2="17" />
    <line x1="14" x2="14" y1="11" y2="17" />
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
    <path d="M200-120q-33 0-56.5-23.5T120-200v-499q0-14 4.5-27t13.5-24l50-61q11-14 27.5-21.5T248-840h464q18 0 34.5 7.5T774-811l50 61q9 11 12.5 24t3.5 27v499q0 33-23.5 56.5T760-120H200Zm16-600h528l-34-40H250l-34 40Zm-16 80v400h560v-400H200Zm280 320 160-160-56-56-64 64v-168h-80v168l-64-64-56 56 160 160Zm-280 80h560-560Z" />
  </svg>
);

interface ArchivedLearningPathGridProps {
  data: LearningPathResponse | undefined;
  isSuperadmin: boolean;
  onRestore: (id: number, name: string) => void;
  onPermanentDelete: (id: number, name: string) => void;
}

const ArchivedLearningPathGrid = ({
  data,
  isSuperadmin,
  onRestore,
  onPermanentDelete,
}: ArchivedLearningPathGridProps) => {
  if (!data || !data.data || data.data.length === 0) {
    return (
      <div className="bg-white rounded-[16px] shadow-sm border border-gray-200 px-6 py-16 flex flex-col items-center gap-3 text-gray-400">
        <EmptyIcon />
        <p className="text-sm font-medium">Tidak ada learning path yang diarsipkan</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {data.data.map((learningPath: any, index: number) => {
        const pathCategoryName =
          learningPath.path_category?.name &&
          learningPath.path_category.name.trim().toLowerCase() !== "lainnya"
            ? learningPath.path_category.name.trim()
            : null;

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
                    className="object-cover opacity-75 group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                  {/* Badge Status Diarsipkan */}
                  <div className="absolute top-2.5 right-2.5">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full shadow-sm bg-amber-500/90 text-white backdrop-blur-md">
                      Diarsipkan
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 pt-3.5 flex flex-col gap-2">
                {/* Title */}
                <p
                  className="text-[16px] font-bold text-slate-800 leading-[1.35] line-clamp-2"
                  title={learningPath.name}
                >
                  {learningPath.name}
                </p>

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
              <span className="text-xs text-slate-400 font-medium">
                {learningPath.archived_at
                  ? new Date(learningPath.archived_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "Diarsipkan"}
              </span>

              <div className="flex items-center gap-1.5">
                {/* Tombol Pulihkan */}
                <button
                  onClick={() => onRestore(learningPath.id, learningPath.name)}
                  title="Pulihkan Learning Path"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-600 hover:text-white rounded-lg text-xs font-semibold transition-all duration-200"
                >
                  <RestoreIcon />
                  <span>Pulihkan</span>
                </button>

                {/* Tombol Hapus Permanen (Superadmin) */}
                {isSuperadmin && (
                  <button
                    onClick={() =>
                      onPermanentDelete(learningPath.id, learningPath.name)
                    }
                    title="Hapus Permanen"
                    className="w-8 h-8 rounded-lg bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 hover:text-red-700 hover:border-red-300 flex items-center justify-center transition-all duration-200"
                  >
                    <TrashIcon />
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ArchivedLearningPathGrid;
