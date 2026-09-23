"use client";
import React, { useState, ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DetailPathResponse, PivotCourseResponse } from "@/app/interface/LearningPath";
import { enrollPath } from "@/app/api/student/path";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Modal from "@/app/component/general/Modal";
import { useClassroom } from "@/app/component/dashboard/student/ClassroomContext";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { getCourseSectionsClient } from "@/app/api/kursus";

interface PathHeroProps {
  detail: DetailPathResponse | null;
  pivotCourses: PivotCourseResponse[] | null;
  idPath: number;
  onEnrollSuccess?: () => void;
  children?: ReactNode;
}

// Icons
const StarIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="#FBBF24" className="shrink-0">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

const UserGroupIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const LevelIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
    <path d="M3 3v18h18" />
    <path d="M7 16l4-8 4 4 5-9" />
  </svg>
);

const CertificateIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-emerald-600">
    <circle cx="12" cy="8" r="6" />
    <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
  </svg>
);

const TagIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400 shrink-0">
    <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
    <path d="M7 7h.01" />
  </svg>
);

const BookIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400 shrink-0">
    <rect width="16" height="20" x="4" y="2" rx="2" />
    <line x1="8" x2="16" y1="6" y2="6" />
    <line x1="16" x2="16" y1="14" y2="18" />
    <path d="M16 10h.01" />
    <path d="M12 10h.01" />
    <path d="M8 10h.01" />
  </svg>
);

const PlayIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500">
    <rect width="18" height="18" x="3" y="3" rx="2" />
    <path d="M7 3v18" />
    <path d="M17 3v18" />
    <path d="M3 7.5h4" />
    <path d="M3 12h18" />
    <path d="M3 16.5h4" />
    <path d="M17 7.5h4" />
    <path d="M17 16.5h4" />
  </svg>
);

const AwardIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="9" r="6" />
    <path d="m8.21 13.89-1.21 7.11L12 17.77l5 3.23-1.21-7.12" />
  </svg>
);

const MailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500 shrink-0">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

const PathHero = ({
  detail,
  pivotCourses,
  idPath,
  onEnrollSuccess,
}: PathHeroProps) => {
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"detail" | "courses">("detail");
  const [firstSubSectionMap, setFirstSubSectionMap] = useState<Record<number, number>>({});
  const router = useRouter();
  const { refresh: refreshClassrooms } = useClassroom();

  const firstPivot = pivotCourses?.[0];
  const courseCount = pivotCourses?.length ?? 0;
  const totalArticles = (pivotCourses ?? []).reduce(
    (sum, p) => sum + (p.course?.total_article ?? 0),
    0
  );
  const level = firstPivot?.course?.level || "Pemula";
  const rating = 5.0;
  const studentCount = 120;

  // Resolusi target sub_section id untuk kursus
  const resolveSubSectionId = async (
    courseId: number,
    lastArticleId?: number | null
  ): Promise<number | null> => {
    if (lastArticleId && lastArticleId > 0) return lastArticleId;
    if (firstSubSectionMap[courseId]) return firstSubSectionMap[courseId];
    try {
      const res = await getCourseSectionsClient(courseId);
      const sections = res?.data?.sections || res?.sections || [];
      for (const s of sections) {
        if (s.sub_sections && s.sub_sections.length > 0) {
          const uncompleted = s.sub_sections.find(
            (sub: any) => !sub.is_completed && !sub.completed
          );
          const target = uncompleted || s.sub_sections[0];
          if (target?.id) {
            setFirstSubSectionMap((prev) => ({ ...prev, [courseId]: target.id }));
            return target.id;
          }
        }
      }
    } catch {
      // fallback
    }
    return null;
  };

  const handleOpenCourse = async (
    courseId: number,
    lastArticleId?: number | null
  ) => {
    const subId = await resolveSubSectionId(courseId, lastArticleId);
    if (subId) {
      window.open(
        `/kursus/${courseId}/sub-section/${subId}?path_id=${idPath}`,
        "_blank",
        "noopener,noreferrer"
      );
    } else {
      window.open(
        `/kursus/${courseId}/sub-section/1?path_id=${idPath}`,
        "_blank",
        "noopener,noreferrer"
      );
    }
  };

  // Categories list HANYA dari field category (string bebas dipecah per koma)
  const categoriesList: string[] =
    typeof detail?.category === "string" && detail.category.trim()
      ? detail.category
          .split(",")
          .map((c: string) => c.trim())
          .filter(Boolean)
      : [];

  // Master Category HANYA dari object path_category
  const masterCategoryName = detail?.path_category?.name || null;

  // Action Button Logic
  const handleEnroll = async () => {
    if (isEnrolling) return;
    setIsEnrolling(true);
    try {
      const response = await enrollPath(idPath);
      const classroomName = response?.data?.classroom?.name ?? detail?.name;
      const classroomId = response?.data?.classroom?.id;
      toast.success(
        getApiSuccessMessage(response, `Berhasil enroll di ${classroomName ?? "kelas"}!`)
      );
      await refreshClassrooms();
      if (onEnrollSuccess) onEnrollSuccess();
      if (classroomId) {
        router.push(`/dashboard/student/classroom/${classroomId}`);
      }
    } catch (e: any) {
      if (e?.status === 409) {
        toast.info(getApiErrorMessage(e, "Anda sudah terdaftar di path ini."));
        if (onEnrollSuccess) onEnrollSuccess();
      } else if (e?.status === 422) {
        toast.error(getApiErrorMessage(e, "Tidak ada kelas gratis. Hubungi admin."));
      } else if (e?.status === 401) {
        toast.error(getApiErrorMessage(e, "Sesi habis. Silakan login ulang."));
      } else {
        toast.error(getApiErrorMessage(e, "Gagal enroll. Coba lagi."));
      }
    } finally {
      setIsEnrolling(false);
    }
  };

  const hasFreePivot = pivotCourses?.some((p) => p.is_free_eligible === true) ?? false;
  const hasNonFreePivot = pivotCourses?.some((p) => p.is_free_eligible === false) ?? false;
  const isMixedPath =
    detail?.enrollment_path_status === "available_mixed" ||
    (pivotCourses && pivotCourses.length > 1 && hasFreePivot && hasNonFreePivot);

  const renderActionButtons = () => {
    if (!detail) return null;

    // Already enrolled
    if (detail.is_enrolled === true || firstPivot?.is_enrolled_by_path) {
      // Prioritaskan kursus yang belum selesai, atau fallback ke kursus pertama
      const targetPivot =
        pivotCourses?.find((p) => (p.course?.course_progress ?? 0) < 100) ||
        firstPivot;
      const targetCourse = targetPivot?.course;

      return (
        <button
          onClick={async () => {
            if (targetCourse?.id) {
              await handleOpenCourse(
                targetCourse.id,
                targetCourse.last_article_id || detail.last_course?.last_read_article?.id
              );
            } else {
              setActiveTab("courses");
            }
          }}
          className="bg-[#1E3A8A] hover:bg-[#162d6b] text-white font-semibold text-sm sm:text-base px-7 py-3 rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
        >
          Lanjutkan Belajar →
        </button>
      );
    }

    // Mixed path
    if (isMixedPath) {
      return (
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleEnroll}
            disabled={isEnrolling}
            className="bg-[#1E3A8A] hover:bg-[#162d6b] text-white font-semibold text-sm sm:text-base px-7 py-3 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-60"
          >
            {isEnrolling ? "Memproses..." : "Daftar Gratis"}
          </button>
          <button
            onClick={() => setShowPremiumModal(true)}
            className="bg-white border border-[#1E3A8A] text-[#1E3A8A] hover:bg-blue-50/50 font-semibold text-sm sm:text-base px-7 py-3 rounded-xl shadow-sm transition-all duration-200"
          >
            Daftar Premium
          </button>
        </div>
      );
    }

    // Free class eligible
    if (firstPivot?.is_free_eligible === true) {
      return (
        <button
          onClick={handleEnroll}
          disabled={isEnrolling}
          className="bg-[#1E3A8A] hover:bg-[#162d6b] text-white font-semibold text-sm sm:text-base px-7 py-3 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-60"
        >
          {isEnrolling ? "Memproses..." : "Daftar Gratis Sekarang"}
        </button>
      );
    }

    // Default Premium
    return (
      <button
        onClick={() => setShowPremiumModal(true)}
        className="bg-[#1E3A8A] hover:bg-[#162d6b] text-white font-semibold text-sm sm:text-base px-7 py-3 rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
      >
        Daftar Premium Sekarang →
      </button>
    );
  };

  return (
    <div className="w-full">
      {/* HERO SECTION — Bagian Atas Menempel dengan Tab Nav */}
      <div className="relative rounded-t-2xl overflow-hidden border border-b-0 border-slate-200/90 shadow-sm bg-gradient-to-br from-[#E9F0FE] via-[#EFF4FF] to-[#E5ECF9] text-slate-900 p-6 sm:p-8 lg:p-10">
        {/* Ambient Blur Dekoratif */}
        <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-blue-400/20 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-400/15 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
          {/* Kolom Kiri: Info Utama & CTA */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {/* Master Path Category Badge */}
            {masterCategoryName && (
              <div>
                <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-[#1E3A8A] border border-blue-200">
                  {masterCategoryName}
                </span>
              </div>
            )}

            {/* Judul Besar Learning Path */}
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
              {detail?.name ?? "Memuat Alur Pembelajaran..."}
            </h1>

            {/* Ringkasan Singkat (Short Description) */}
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-4xl">
              {detail?.short_description ||
                detail?.description ||
                "Tingkatkan keahlian profesional Anda melalui alur pembelajaran terpadu dengan materi praktis dan terstruktur."}
            </p>

            {/* Metadata Badges */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-5 pt-1 text-xs sm:text-sm text-slate-600">
              <div className="flex items-center gap-1.5 font-semibold text-amber-500">
                <StarIcon />
                <span>{rating.toFixed(1)}</span>
                <span className="text-slate-500 font-normal">({studentCount} ulasan)</span>
              </div>

              <div className="flex items-center gap-1.5">
                <UserGroupIcon />
                <span>{studentCount} Siswa Terdaftar</span>
              </div>

              <div className="flex items-center gap-1.5">
                <LevelIcon />
                <span>Tingkat {level}</span>
              </div>

              <div className="flex items-center gap-1.5 text-emerald-600 font-medium">
                <CertificateIcon />
                <span>Sertifikat</span>
              </div>
            </div>

            {/* CTA Action Buttons & Progress */}
            <div className="pt-2 flex flex-col gap-3">
              <div>{renderActionButtons()}</div>

              {detail?.is_enrolled && (
                <div className="flex flex-col gap-1.5 max-w-sm pt-1">
                  <div className="flex items-center justify-between text-xs text-slate-700 font-semibold">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-600" />
                      Progres Belajar
                    </span>
                    <span className="text-blue-700 font-bold">{detail.progress_percentage}%</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-white border border-blue-200/70 overflow-hidden shadow-sm">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-[#1E3A8A] transition-all duration-500"
                      style={{
                        width: `${Math.min(100, Math.max(0, detail.progress_percentage))}%`,
                      }}
                    />
                  </div>
                  {detail.certificate && (
                    <a
                      href={detail.certificate.certificate_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs text-[#1E3A8A] hover:underline w-fit font-semibold mt-0.5"
                    >
                      <AwardIcon />
                      Lihat Sertifikat
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Kolom Kanan: Gambar Learning Path & Total Kursus */}
          <div className="lg:col-span-4 w-full">
            <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-md">
              {/* Gambar Learning Path */}
              <div className="relative w-full aspect-video bg-slate-100 rounded-xl overflow-hidden mb-3.5 border border-slate-200 flex items-center justify-center">
                {detail?.image ? (
                  <img
                    src={detail.image}
                    alt={detail.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-400 gap-1.5 text-center p-4">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                      <circle cx="9" cy="9" r="2" />
                      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                    </svg>
                    <span className="text-[11px] font-medium text-slate-400">Belum ada gambar</span>
                  </div>
                )}
              </div>

              {/* Ringkasan Kursus & Modul */}
              <div className="space-y-2.5 px-1 text-xs text-slate-600">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-slate-500">Jumlah Kursus:</span>
                  <span className="font-semibold text-slate-900">{courseCount} Kursus</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Total Modul:</span>
                  <span className="font-semibold text-slate-900">{totalArticles} Artikel / Modul</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STICKY TAB NAVIGATION BAR — Menempel di atas hero saat awal, dan sticky saat scroll */}
      <div className="bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-b-2xl shadow-sm sticky top-0 md:top-14 z-30 mb-6">
        <div className="flex items-center gap-8 px-6 sm:px-10">
          <button
            onClick={() => setActiveTab("detail")}
            className={`py-3.5 text-sm font-semibold transition-colors relative ${
              activeTab === "detail" ? "text-blue-600" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Detail Learning Path
            {activeTab === "detail" && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
            )}
          </button>

          <button
            onClick={() => setActiveTab("courses")}
            className={`py-3.5 text-sm font-semibold transition-colors relative flex items-center gap-1.5 ${
              activeTab === "courses" ? "text-blue-600" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            List Kursus ({courseCount})
            {activeTab === "courses" && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
            )}
          </button>
        </div>
      </div>

      {/* MAIN BODY CONTENT */}
      <div>
        {/* TAB 1: DETAIL LEARNING PATH */}
        {activeTab === "detail" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Kolom Kiri: Deskripsi Lengkap */}
            <div className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col h-full">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
                DESKRIPSI LENGKAP
              </h3>
              <div className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-wrap flex-1">
                {detail?.description || "Belum ada deskripsi untuk alur pembelajaran ini."}
              </div>
            </div>

            {/* Kolom Kanan: Video Trailer & Kategori / Total Kursus */}
            <div className="lg:col-span-4 flex flex-col gap-6 h-full justify-between">
              {/* Card Video Trailer */}
              <div className="bg-slate-950 rounded-2xl overflow-hidden aspect-video shadow-sm flex flex-col items-center justify-center relative border border-slate-800 shrink-0">
                {detail?.url_trailer ? (
                  <iframe
                    src={detail.url_trailer
                      .replace("watch?v=", "embed/")
                      .replace("youtu.be/", "www.youtube.com/embed/")}
                    title="Trailer Video"
                    frameBorder={0}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-400 gap-2 p-4 text-center">
                    <PlayIcon />
                    <span className="text-xs font-medium text-slate-400">Trailer belum tersedia</span>
                  </div>
                )}
              </div>

              {/* Card Kategori Learning Path & Total Kursus */}
              <div className="bg-white border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden divide-y divide-slate-100 flex-1 flex flex-col justify-center">
                {/* Kategori Learning Path */}
                <div className="p-5 flex flex-col gap-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <TagIcon />
                    <span>Kategori</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {categoriesList.length > 0 ? (
                      categoriesList.map((cat: string, idx: number) => (
                        <span
                          key={idx}
                          className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#1E3A8A] border border-blue-100"
                        >
                          {cat}
                        </span>
                      ))
                    ) : (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#1E3A8A] border border-blue-100">
                        umum
                      </span>
                    )}
                  </div>
                </div>

                {/* Total Kursus */}
                <div className="p-5 flex flex-col gap-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <BookIcon />
                    <span>TOTAL KURSUS</span>
                  </div>
                  <span className="text-sm font-semibold text-slate-800">{courseCount} kursus</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LIST KURSUS */}
        {activeTab === "courses" && (
          <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-md font-bold text-slate-900">
                  Daftar Kursus dalam Alur Pembelajaran Ini
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Terdapat {courseCount} kursus berurutan dalam alur ini untuk membimbing Anda langkah demi langkah.
                </p>
              </div>
            </div>

            {!pivotCourses || pivotCourses.length === 0 ? (
              <p className="text-sm text-slate-400 italic text-center py-8">
                Belum ada kursus yang ditambahkan pada path ini.
              </p>
            ) : (
              <div className="space-y-4">
                {pivotCourses.map((pivot, index) => (
                  <div
                    key={pivot.id || index}
                    className="border border-slate-200/80 rounded-2xl p-5 hover:border-blue-400 hover:shadow-md transition-all duration-200 bg-white"
                  >
                    <div className="flex flex-col sm:flex-row gap-5 items-start justify-between">
                      {/* Kiri: Thumbnail Kursus & Detail */}
                      <div className="flex flex-col sm:flex-row gap-5 items-start flex-1 min-w-0">
                        {/* Thumbnail Kursus */}
                        <div className="w-full sm:w-44 h-28 bg-slate-100 rounded-xl overflow-hidden relative shrink-0 border border-slate-200/80">
                          {pivot.course?.image ? (
                            <img
                              src={pivot.course.image}
                              alt={pivot.course.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-700 to-indigo-800 text-white p-2 text-center">
                              <span className="text-xs font-semibold">Kursus {index + 1}</span>
                              <span className="text-[10px] text-blue-200 mt-0.5">Bengkel Koding</span>
                            </div>
                          )}
                          <span className="absolute top-2 left-2 bg-slate-900/80 text-white text-[10px] font-semibold px-2 py-0.5 rounded-md backdrop-blur-sm">
                            Kursus {index + 1}
                          </span>
                        </div>

                        {/* Teks Informasi Kursus */}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-base font-bold text-slate-900 leading-snug mb-1 truncate">
                            {pivot.course?.title}
                          </h4>

                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3">
                            {pivot.course?.description || "Pelajari materi esensial secara praktis dan mendalam."}
                          </p>

                          {/* Badges Metadata Kursus */}
                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-1 font-medium text-amber-500">
                              <StarIcon />
                              5.0
                            </span>

                            <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                              <BookIcon />
                              {pivot.course?.total_article || 8} Modul
                            </span>

                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-green-50 text-green-700 border border-green-200">
                              {pivot.course?.level || "Pemula"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Kanan: Action Button / Progress */}
                      <div className="flex sm:flex-col items-center justify-end gap-2 shrink-0 self-end sm:self-center w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        {detail?.is_enrolled ? (
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-semibold text-blue-700">
                              {pivot.course?.course_progress ?? 0}% Selesai
                            </span>
                            <button
                              onClick={() => {
                                if (pivot.course?.id) {
                                  handleOpenCourse(
                                    pivot.course.id,
                                    pivot.course.last_article_id
                                  );
                                }
                              }}
                              className="px-4 py-2 bg-[#1E3A8A] hover:bg-[#162d6b] text-white rounded-xl text-xs font-semibold transition-all shadow-sm cursor-pointer"
                            >
                              Buka Kursus →
                            </button>
                          </div>
                        ) : (
                          <span className="px-3.5 py-1.5 bg-slate-100 text-slate-500 rounded-xl text-xs font-medium border border-slate-200">
                            Terkunci
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <ToastContainer position="top-right" autoClose={3000} />

      {/* Modal Daftar Premium */}
      <Modal
        isOpen={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
        title="Daftar Premium"
      >
        <div className="pt-4 space-y-4">
          <p className="text-sm text-gray-600 leading-relaxed">
            Kelas yang tersedia pada alur pembelajaran ini adalah premium. Untuk mendaftar, silakan hubungi admin
            melalui email berikut.
          </p>

          <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
            <MailIcon />
            <a
              href="mailto:bengkelkodingdev@gmail.com"
              className="text-sm font-medium text-blue-700 hover:underline flex-1 truncate"
            >
              bengkelkodingdev@gmail.com
            </a>
            <button
              onClick={() => navigator.clipboard.writeText("bengkelkodingdev@gmail.com")}
              className="text-xs font-medium px-2.5 py-1 rounded-md bg-white border border-gray-300 hover:bg-gray-50 transition-colors"
            >
              Salin
            </button>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setShowPremiumModal(false)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              Tutup
            </button>
            <a
              href={`https://mail.google.com/mail/?view=cm&fs=1&to=bengkelkodingdev@gmail.com&su=${encodeURIComponent(
                `Daftar Learning Path: ${detail?.name ?? ""}`
              )}&body=${encodeURIComponent(
                `Halo Admin Bengkel Koding,\n\nSaya ingin mendaftar Learning Path berikut:\nLearning Path: ${detail?.name ?? ""}\n\nBerikut data saya:\nNama: \nNIM: \nEmail: \nNo. HP: \n\nTerima kasih.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 text-sm font-medium text-white bg-[#1E3A8A] rounded-md hover:bg-[#16306f] transition-colors"
            >
              Buka Email
            </a>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PathHero;
