"use client";
import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";

interface Course {
  id: number;
  title: string;
  image: string;
  first_article_id: number;
  description?: string;
}

interface KursusSectionProps {
  courses: Course[];
}

export default function KursusSection({ courses }: KursusSectionProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCourses = useMemo(() => {
    if (!searchTerm.trim()) return courses;
    const q = searchTerm.toLowerCase();
    return courses.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q),
    );
  }, [courses, searchTerm]);

  return (
    <div id="kursus" className="mx-auto">
      <div className="flex flex-col gap-2 mb-4">
        <h3 className="text-lg font-semibold text-[#1E3A8A]">
          Kursus Tersedia
        </h3>
        <p className="text-sm text-[#888888]">
          Daftar kursus yang dapat diakses oleh mahasiswa pada kelas ini.
        </p>
      </div>

      <div className="flex items-center justify-end mb-4">
        <div className="relative w-full sm:w-72">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-[8px] text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/50 focus:border-[#1E3A8A] transition-all duration-300"
            placeholder="Cari Kursus"
          />
        </div>
      </div>

      {filteredCourses.length > 0 ? (
        <div className="flex gap-4 overflow-x-auto pb-3 scrollbar-hide">
          {filteredCourses.map((course) => (
            <Link
              key={course.id}
              href={`/kursus/${course.id}/sub-section/${course.first_article_id}`}
              target="_blank"
              className="flex flex-col items-center gap-2.5 flex-shrink-0 w-[100px] group"
            >
              <div className="w-[100px] h-[100px] rounded-[14px] overflow-hidden shadow-[0_4px_14px_rgba(0,0,0,0.18)] group-hover:shadow-[0_6px_20px_rgba(0,0,0,0.25)] transition-all duration-300 group-hover:-translate-y-1">
                <Image
                  src={course.image}
                  alt={course.title}
                  width={200}
                  height={200}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <p className="text-xs text-center font-semibold leading-tight text-[#1E3A8A] w-full">
                {course.title}
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="bg-[#F0F5FE] p-5 rounded-full mb-3 shadow-inner">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#1E3A8A"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <p className="font-semibold text-[#1E3A8A] text-sm mb-1">
            {searchTerm ? "Kursus tidak ditemukan" : "Belum ada kursus"}
          </p>
          <p className="text-xs text-[#888888] text-center max-w-xs">
            {searchTerm
              ? `Tidak ada kursus yang cocok dengan "${searchTerm}"`
              : "Kursus untuk kelas ini belum tersedia"}
          </p>
        </div>
      )}
    </div>
  );
}
