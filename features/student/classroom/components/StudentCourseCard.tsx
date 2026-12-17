"use client";

import Image from "next/image";
import Link from "next/link";
import { withCourseClassroom } from "@/app/lib/classroom";

interface StudentCourseCardProps {
  classroomId: string;
  courses: Array<{
    id: number;
    title: string;
    image: string;
    first_article_id: number | null;
  }>;
  previewSubSectionIds?: Record<number, number>;
}

export default function StudentCourseCard({
  classroomId,
  courses,
  previewSubSectionIds,
}: StudentCourseCardProps) {
  return (
    <div>
      <h3 className="inline-flex gap-2 bg-blue1 text-white items-center py-1 px-6 text-base rounded-t-[8px]">
        <svg
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
        >
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
        Kursus Tersedia
      </h3>

      <div className="pt-3 px-2 pb-2 border rounded-b-[12px] rounded-tr-[12px] bg-white">
        {courses.length > 0 ? (
          <div className="max-h-[380px] overflow-y-auto pr-1.5 pt-1 pb-1 custom-scrollbar">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {courses.map((k) => {
                const subId =
                  previewSubSectionIds?.[k.id] || k.first_article_id;

                const href = withCourseClassroom(`/kursus/${k.id}/sub-section/${subId || 1}`, { classroomId });

                return (
                  <Link
                    key={k.id}
                    href={href}
                    target="_blank"
                    className="group flex flex-col overflow-hidden rounded-[12px] border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="aspect-video w-full overflow-hidden bg-gray-100">
                      <Image
                        src={k.image}
                        alt={k.title}
                        width={400}
                        height={225}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    <div className="p-2">
                      <p className="text-xs font-semibold text-center leading-tight text-[#1E3A8A] line-clamp-2">
                        {k.title}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8">
            <div className="bg-[#F0F5FE] p-5 rounded-full mb-3 shadow-inner">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <path
                  d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"
                  fill="#1E3A8A"
                />
              </svg>
            </div>

            <p className="font-semibold text-[#1E3A8A] text-sm mb-1">
              Belum ada kursus
            </p>

            <p className="text-xs text-[#888888] text-center">
              Kursus untuk kelas ini belum tersedia
            </p>
          </div>
        )}
      </div>
    </div>
  );
}