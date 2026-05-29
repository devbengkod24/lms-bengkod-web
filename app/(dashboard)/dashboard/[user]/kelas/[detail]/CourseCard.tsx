"use client";
import Image from "next/image";
import Link from "next/link";

interface Course {
  id: number;
  title: string;
  image: string;
  first_article_id: number;
}

interface CourseCardProps {
  courses: Course[];
}

export default function CourseCard({ courses }: CourseCardProps) {
  return (
    <div
      className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col gap-4"
      style={{ boxShadow: "0 1px 4px rgba(30,58,110,0.08)" }}
    >
      <div className="inline-flex items-center gap-2 bg-[#1E3A8A] px-4 py-2 rounded-[8px] self-start">
        <svg
          width="14"
          height="14"
          fill="none"
          stroke="white"
          strokeWidth="2.5"
          viewBox="0 0 24 24"
        >
          <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
        <span className="text-white text-sm font-semibold">Kursus Tersedia</span>
      </div>

      {courses.length > 0 ? (
        <div className="flex gap-4 overflow-x-auto pb-3 scrollbar-hide">
          {courses.map((k, index) => (
            <Link
              href={`/kursus/${k.id}/sub-section/${k.first_article_id}`}
              key={index}
              target="_blank"
              className="flex flex-col items-center gap-2.5 flex-shrink-0 w-[100px] group"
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
          ))}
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
  );
}