"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { PathResponse } from "@/app/interface/LearningPath";
import { getDetailLearningPaths, getListKelasLearningPath } from "@/app/api/learning-path/API-LearningPath";
import { loggedIn } from "@/app/api/checkAccessToken";
import { getRolePath } from "@/app/lib/getRolePath";
import SkeletonLearningPath from "@/features/shared/skeletons/SkeletonLearningPath";

interface PublicPathDetailViewProps {
  pathId: number;
  onBack: () => void;
}

const BookIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);

const LevelIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 3v18h18" />
    <path d="M7 16l4-8 4 4 5-9" />
  </svg>
);

const FileIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

const PlayIcon = () => (
  <svg width="44" height="32" viewBox="0 0 48 34" fill="none" className="text-white/40">
    <rect x="1" y="1" width="46" height="32" rx="8" stroke="currentColor" strokeWidth="1.5" />
    <path d="M19 11.5L31 17L19 22.5V11.5Z" fill="currentColor" />
  </svg>
);

const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const getEmbedUrl = (url: string): string => {
  return url
    .replace("watch?v=", "embed/")
    .replace("youtu.be/", "www.youtube.com/embed/");
};

// Warna gradient untuk thumbnail kursus nomor urut
const courseThumbBg = [
  "from-fuchsia-600 to-purple-600",
  "from-blue-600 to-indigo-600",
  "from-slate-700 to-slate-900",
  "from-teal-600 to-emerald-600",
  "from-amber-500 to-orange-600",
];

export default function PublicPathDetailView({ pathId, onBack }: PublicPathDetailViewProps) {
  const [dataPath, setDataPath] = useState<PathResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"tentang" | "kursus">("tentang");
  const [isAccordionOpen, setIsAccordionOpen] = useState<boolean>(true);

  const router = useRouter();
  const isLogin = loggedIn();

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await getDetailLearningPaths(pathId);
        setDataPath(response);
      } catch (err: any) {
        setError("Gagal memuat detail learning path.");
      } finally {
        setLoading(false);
      }
    };

    if (pathId) {
      fetchDetail();
    }
  }, [pathId]);

  if (loading) {
    return <SkeletonLearningPath />;
  }

  if (error || !dataPath || !dataPath.data) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-8 text-center max-w-lg mx-auto">
        <p className="text-sm text-red-600 mb-4">{error || "Data tidak ditemukan."}</p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-[#1E3A8A] text-white rounded-xl text-sm font-medium hover:bg-[#162d6b]"
        >
          Kembali ke Katalog
        </button>
      </div>
    );
  }

  const path = dataPath.data.path;
  const roadmap = dataPath.data.roadmap || [];
  const categoryName = path.path_category?.name || path.category || "General";
  const courseCount = roadmap.length;
  const totalArticles = roadmap.reduce(
    (sum, item) => sum + (item.course?.module_count || 1),
    0
  );
  const mainLevel = roadmap[0]?.course?.level || "Pemula";

  const handleActionClick = () => {
    if (!isLogin) {
      router.push("/masuk");
      return;
    }

    const role = Cookies.get("user_role");
    if (role === "student") {
      router.push(`/dashboard/student/learning-path/${pathId}`);
    } else if (role === "admin" || role === "superadmin") {
      router.push(`/dashboard/admin/learning-path/${pathId}`);
    } else {
      router.push(`/dashboard/${getRolePath(role || "")}`);
    }
  };

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Tombol Navigasi Kembali */}
      <div>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#1E3A8A] bg-white border border-slate-200 hover:border-blue-300 px-4 py-2 rounded-xl transition-all shadow-sm"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Kembali ke Katalog Learning Path
        </button>
      </div>

      {/* HERO BANNER - Sesuai tampilan di Screenshot */}
      <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm bg-gradient-to-r from-[#F5D0FE]/40 via-[#E9D5FF]/50 to-[#DDD6FE]/60 p-6 md:p-10">
        {/* Dekorasi Wave / Star Vector */}
        <div className="absolute right-0 top-0 bottom-0 w-1/2 pointer-events-none opacity-40 overflow-hidden hidden md:block">
          <svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full object-cover">
            <path d="M50 200 Q 150 50 250 180 T 400 80" stroke="white" strokeWidth="18" strokeLinecap="round" fill="none" />
            <circle cx="250" cy="180" r="16" fill="white" />
            <circle cx="150" cy="90" r="12" fill="white" />
            <circle cx="350" cy="100" r="14" fill="white" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          {/* Kolom Kiri: Info Teks */}
          <div className="flex-1 max-w-2xl">
            {/* Breadcrumb / Category Tags */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-purple-900/70 mb-3">
              <span>{categoryName}</span>
              <span>›</span>
              <span>{mainLevel}</span>
              {path.author && (
                <>
                  <span>›</span>
                  <span>{path.author}</span>
                </>
              )}
            </div>

            {/* Judul Learning Path */}
            <h1 className="text-2xl sm:text-4xl font-semibold text-slate-900 tracking-tight mb-3">
              {path.name}
            </h1>

            {/* Deskripsi Singkat */}
            {path.short_description && (
              <p className="text-slate-700 text-sm md:text-base leading-relaxed mb-6 line-clamp-3">
                {path.short_description}
              </p>
            )}

            {/* Tombol Aksi */}
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={handleActionClick}
                className="inline-flex items-center gap-2 bg-[#1E3A8A] hover:bg-[#162d6b] text-white px-6 py-2.5 rounded-xl font-medium text-sm transition-all shadow-md hover:shadow-lg"
              >
                <span>{isLogin ? "Lanjutkan Belajar" : "Daftar / Masuk Sekarang"}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>

              {/* Progress 0% */}
              <div className="flex items-center gap-2 min-w-[140px]">
                <div className="flex-1 h-1.5 bg-white/70 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1E3A8A] rounded-full"
                    style={{ width: `${path.progress_percentage || 0}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-slate-600">
                  {path.progress_percentage || 0}%
                </span>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Card Thumbnail */}
          <div className="w-full md:w-[260px] h-[160px] bg-gradient-to-br from-purple-700 via-indigo-700 to-purple-900 rounded-2xl overflow-hidden shadow-xl border border-white/40 flex items-center justify-center p-2 relative shrink-0">
            {path.image ? (
              <img
                src={path.image}
                alt={path.name}
                className="w-full h-full object-cover rounded-xl"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-white/80 gap-2">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                </svg>
                <span className="text-xs font-medium text-white/90">Bengkel Koding</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* INFO PILLS BAR (Di bawah Hero Banner) */}
      <div className="bg-white border border-slate-200/90 rounded-2xl px-6 py-4 shadow-sm flex flex-wrap items-center gap-8 text-sm text-slate-700">
        <div className="flex items-center gap-2.5 font-medium">
          <span className="text-slate-400">
            <BookIcon />
          </span>
          <span>{courseCount} Kursus</span>
        </div>

        <div className="flex items-center gap-2.5 font-medium">
          <span className="text-slate-400">
            <LevelIcon />
          </span>
          <span>{mainLevel}</span>
        </div>

        <div className="flex items-center gap-2.5 font-medium">
          <span className="text-slate-400">
            <FileIcon />
          </span>
          <span>{totalArticles} Artikel / Modul</span>
        </div>
      </div>

      {/* TAB NAVIGASI: Tentang | Kursus */}
      <div className="flex items-center gap-6 border-b border-slate-200 pt-2">
        <button
          onClick={() => setActiveTab("tentang")}
          className={`pb-3 text-sm font-medium transition-all relative flex items-center gap-2 ${
            activeTab === "tentang"
              ? "text-[#1E3A8A] font-semibold"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
          </svg>
          Tentang
          {activeTab === "tentang" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1E3A8A] rounded-full" />
          )}
        </button>

        <button
          onClick={() => setActiveTab("kursus")}
          className={`pb-3 text-sm font-medium transition-all relative flex items-center gap-2 ${
            activeTab === "kursus"
              ? "text-[#1E3A8A] font-semibold"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
          </svg>
          Kursus
          {activeTab === "kursus" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1E3A8A] rounded-full" />
          )}
        </button>
      </div>

      {/* KONTEN BERDASARKAN TAB */}
      <div className="flex flex-col gap-8 pb-12">
        {/* TAB TENTANG: Video Trailer & Deskripsi */}
        {activeTab === "tentang" && (
          <div className="flex flex-col gap-6">
            {/* Video Trailer Player */}
            <div className="max-w-[480px] mx-auto w-full">
              <div className="bg-black rounded-2xl overflow-hidden aspect-video shadow-md flex flex-col items-center justify-center relative">
                {path.url_trailer ? (
                  <iframe
                    src={getEmbedUrl(path.url_trailer)}
                    title="Trailer"
                    frameBorder={0}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 text-center">
                    <PlayIcon />
                    <span className="text-xs font-medium text-white/50 mt-2">
                      Trailer belum tersedia
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Bagian Deskripsi */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                DESKRIPSI
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                {path.description || "Belum ada deskripsi untuk alur pembelajaran ini."}
              </p>
            </div>
          </div>
        )}

        {/* SECTION ACCORDION: Kursus yang Dipelajari dalam Path Ini */}
        <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm">
          {/* Header Accordion */}
          <button
            onClick={() => setIsAccordionOpen((v) => !v)}
            className="w-full flex items-center justify-between gap-4 px-6 py-5 hover:bg-slate-50 transition-colors text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                <BookIcon />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {courseCount} Kursus dalam path ini
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Bangun keahlianmu lewat rangkaian kursus terstruktur
                </p>
              </div>
            </div>

            <span className="text-slate-400 shrink-0">
              <ChevronIcon open={isAccordionOpen} />
            </span>
          </button>

          {/* Body Accordion (List Kursus ala Screenshot) */}
          {isAccordionOpen && (
            <div className="px-6 pb-6 pt-2 border-t border-slate-100">
              <h4 className="text-xs font-semibold text-slate-900 mb-4">
                Kursus yang Dipelajari
              </h4>

              {roadmap.length === 0 ? (
                <p className="text-xs text-slate-400 italic text-center py-6">
                  Belum ada kursus yang ditambahkan pada path ini.
                </p>
              ) : (
                <div className="flex flex-col gap-3.5">
                  {roadmap.map((item, index) => {
                    const course = item.course;
                    const gradientClass = courseThumbBg[index % courseThumbBg.length];
                    const letter = course?.title ? course.title.charAt(0).toUpperCase() : `${index + 1}`;

                    return (
                      <div
                        key={course?.id || index}
                        className="flex items-center justify-between gap-4 p-4 rounded-xl border border-slate-200/80 bg-white hover:border-blue-300 hover:shadow-sm transition-all"
                      >
                        {/* Kiri: Nomor + Icon Kotak + Judul & Tags */}
                        <div className="flex items-center gap-4 min-w-0">
                          <span className="text-sm font-medium text-slate-400 w-4 text-center">
                            {index + 1}
                          </span>

                          {/* Icon Kotak Warna */}
                          <div
                            className={`w-11 h-11 rounded-xl bg-gradient-to-br ${gradientClass} text-white flex items-center justify-center font-bold text-base shadow-sm shrink-0`}
                          >
                            {letter}
                          </div>

                          {/* Judul & Detail */}
                          <div className="flex flex-col gap-1 min-w-0">
                            <h5 className="text-sm font-medium text-slate-900 truncate">
                              {course?.title || item.title}
                            </h5>

                            {/* Tags & Artikel */}
                            <div className="flex flex-wrap items-center gap-2">
                              {course?.level && (
                                <span className="text-[11px] font-medium text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-md">
                                  {course.level}
                                </span>
                              )}
                              <span className="text-xs text-slate-400">
                                📄 {course?.module_count || 1} artikel
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Kanan: Progress % Badge */}
                        <div className="w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center text-xs font-semibold text-slate-400 shrink-0">
                          0%
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
