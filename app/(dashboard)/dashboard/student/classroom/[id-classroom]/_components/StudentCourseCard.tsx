"use client";
import Image from "next/image";
import Link from "next/link";

interface StudentCourseCardProps {
  courses: Array<{
    id: number;
    title: string;
    image: string;
    first_article_id: number | null;
  }>;
  previewSubSectionIds?: Record<number, number>;
}

export default function StudentCourseCard({ courses, previewSubSectionIds }: StudentCourseCardProps) {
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
      <div className="p-2 border rounded-b-[12px] rounded-tr-[12px]">
        {courses.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {courses.map((k) => {
              const subId = previewSubSectionIds?.[k.id] || k.first_article_id;
              const href = subId
                ? `/kursus/${k.id}/sub-section/${subId}`
                : `/kursus/${k.id}`;
              return (
                <Link
                  key={k.id}
                  href={href}
                  target="_blank"
                  className="flex flex-col items-center gap-2.5 group"
                >
                  <div className="w-[100px] h-[100px] rounded-[14px] overflow-hidden shadow-[0_4px_14px_rgba(0,0,0,0.18)] group-hover:shadow-[0_6px_20px_rgba(0,0,0,0.25)] transition-all duration-300 group-hover:-translate-y-1">
                    <Image
                      src={k.image}
                      alt={k.title}
                      width={200}
                      height={200}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <p className="text-xs text-center font-semibold leading-tight text-[#1E3A8A] w-full">
                    {k.title}
                  </p>
                </Link>
              );
            })}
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
