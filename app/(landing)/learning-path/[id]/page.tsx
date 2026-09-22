"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Cookies from "js-cookie";
import Header from "@/app/component/general/Header";
import Footer from "@/app/component/general/Footer";
import { PathResponse } from "@/app/interface/LearningPath";
import { getDetailLearningPaths } from "@/app/api/learning-path/API-LearningPath";
import { getHomePathDetailV3, getHomePathDetail, getHomeListPath } from "@/app/api/homePage";
import { loggedIn } from "@/app/api/checkAccessToken";
import { getRolePath } from "@/app/lib/getRolePath";
import SkeletonLearningPath from "@/app/component/skleton/SkeletonLearningPath";

// Icons
const StarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="#FBBF24" className="shrink-0">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

const UserGroupIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const LevelIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 3v18h18" />
    <path d="M7 16l4-8 4 4 5-9" />
  </svg>
);

const CertificateIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="6" />
    <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
  </svg>
);

const getEmbedUrl = (url: string): string => {
  return url
    .replace("watch?v=", "embed/")
    .replace("youtu.be/", "www.youtube.com/embed/");
};

export default function PublicLearningPathDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const pathId = Number(params?.id);

  const [dataPath, setDataPath] = useState<PathResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"detail" | "courses">("detail");

  const isLogin = loggedIn();

  useEffect(() => {
    const fetchPathData = async () => {
      if (!pathId || Number.isNaN(pathId)) {
        setError("ID Learning Path tidak valid.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const [detailRes, v3Res, homeDetailRes] = await Promise.allSettled([
          getDetailLearningPaths(pathId),
          getHomePathDetailV3(pathId),
          getHomePathDetail(pathId),
        ]);

        const rawDetail =
          detailRes.status === "fulfilled" ? detailRes.value?.data : null;
        const v1Path =
          rawDetail?.data?.path ||
          rawDetail?.path ||
          rawDetail?.data ||
          rawDetail;
        const v1Roadmap =
          rawDetail?.data?.roadmap ||
          rawDetail?.roadmap ||
          [];

        const rawV3 =
          v3Res.status === "fulfilled" ? v3Res.value?.data : null;
        const v3Payload = rawV3?.data || rawV3;

        const rawHome =
          homeDetailRes.status === "fulfilled" ? homeDetailRes.value?.data : null;
        const homePayload = rawHome?.data || rawHome;

        if (!v1Path && !v3Payload && !homePayload) {
          setError("Gagal memuat informasi Learning Path.");
          return;
        }

        // Merge attributes secara komprehensif dengan memprioritaskan endpoint V3
        const mergedPath = {
          ...(v1Path && typeof v1Path === "object" ? v1Path : {}),
          ...(homePayload && typeof homePayload === "object" ? homePayload : {}),
          ...(v3Payload && typeof v3Payload === "object" ? v3Payload : {}),
          description:
            v3Payload?.description ||
            v1Path?.description ||
            homePayload?.description ||
            "",
          short_description:
            v3Payload?.short_description ||
            v1Path?.short_description ||
            homePayload?.short_description ||
            "",
          image:
            v3Payload?.image ||
            v1Path?.image ||
            homePayload?.image ||
            (v3Payload as any)?.image_url ||
            (v1Path as any)?.image_url ||
            (v3Payload as any)?.background_image ||
            (v1Path as any)?.background_image ||
            null,
          background_image:
            v3Payload?.background_image ||
            v1Path?.background_image ||
            homePayload?.background_image ||
            (v3Payload as any)?.backgroundImage ||
            (v1Path as any)?.backgroundImage ||
            v3Payload?.image ||
            v1Path?.image ||
            null,
          name: v3Payload?.name || v1Path?.name || homePayload?.name || "",
          path_category:
            v3Payload?.path_category ||
            v1Path?.path_category ||
            homePayload?.path_category ||
            null,
          path_category_id:
            v3Payload?.path_category_id ||
            v1Path?.path_category_id ||
            homePayload?.path_category_id ||
            null,
          category: v3Payload?.category || v1Path?.category || homePayload?.category || null,
          url_trailer: v3Payload?.url_trailer || v1Path?.url_trailer || homePayload?.url_trailer || null,
        };

        // Fallback: Jika image atau description masih kosong, coba cari dari getHomeListPath
        if (!mergedPath.image || !mergedPath.description) {
          try {
            const homeListRes = await getHomeListPath();
            if (homeListRes?.data && Array.isArray(homeListRes.data)) {
              const matched = homeListRes.data.find(
                (p: any) => Number(p.id) === pathId
              );
              if (matched) {
                if (!mergedPath.image && matched.image) {
                  mergedPath.image = matched.image;
                  if (!mergedPath.background_image) {
                    mergedPath.background_image = matched.image;
                  }
                }
                if (!mergedPath.description && matched.description) {
                  mergedPath.description = matched.description;
                }
              }
            }
          } catch {
            // fallback ignore
          }
        }

        const mergedRoadmap =
          v3Payload?.courses && Array.isArray(v3Payload.courses) && v3Payload.courses.length > 0
            ? v3Payload.courses.map((c: any, i: number) => ({
                step: i + 1,
                title: c.title,
                course: {
                  ...c,
                  brief_description: c.brief_description || c.description || "",
                  module_count: c.module_count || 8,
                },
              }))
            : v1Roadmap && Array.isArray(v1Roadmap) && v1Roadmap.length > 0
            ? v1Roadmap
            : homePayload?.courses && Array.isArray(homePayload.courses)
            ? homePayload.courses.map((c: any, i: number) => ({
                step: i + 1,
                title: c.title,
                course: {
                  ...c,
                  brief_description: c.brief_description || c.description || "",
                  module_count: c.module_count || 8,
                },
              }))
            : [];

        setDataPath({
          data: {
            path: mergedPath,
            roadmap: mergedRoadmap,
          },
        });
      } catch (err) {
        setError("Terjadi kesalahan koneksi saat memuat data.");
      } finally {
        setLoading(false);
      }
    };

    fetchPathData();
  }, [pathId]);

  const handleEnrollClick = () => {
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

  if (loading) {
    return (
      <div className="bg-[#F8FAFC] min-h-screen">
        <Header />
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-12">
          <SkeletonLearningPath />
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !dataPath?.data?.path) {
    return (
      <div className="bg-[#F8FAFC] min-h-screen flex flex-col justify-between">
        <Header />
        <div className="max-w-xl mx-auto px-4 py-20 text-center">
          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-800 mb-2">Learning Path Tidak Ditemukan</h2>
            <p className="text-sm text-slate-500 mb-6">{error || "Silakan periksa kembali tautan yang Anda tuju."}</p>
            <Link
              href="/learning-path"
              className="inline-flex items-center gap-2 bg-[#1E3A8A] text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-[#162d6b] transition-all"
            >
              ← Kembali ke Learning Path
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const path = dataPath.data.path;
  const roadmap = dataPath.data.roadmap || [];
  
  // Ambil daftar kategori dari string category (dipecah per koma) persis seperti di admin
  const categoriesList: string[] =
    typeof path.category === "string" && path.category.trim()
      ? path.category
          .split(",")
          .map((c: string) => c.trim())
          .filter(Boolean)
      : (path as any).path_category?.name
      ? [(path as any).path_category.name.trim()]
      : [];

  const categoryName = (path as any).path_category?.name || categoriesList[0] || "";

  // Ambil URL gambar learning path dari field image atau background_image
  const pathImage =
    path.image ||
    (path as any).image_url ||
    (path as any).imageUrl ||
    path.background_image ||
    (path as any).backgroundImage ||
    (dataPath as any).data?.image ||
    (dataPath as any).data?.image_url ||
    null;

  // Ambil teks deskripsi lengkap dengan fallback yang aman
  const fullDescription =
    path.description ||
    (path as any).deskripsi ||
    (dataPath as any)?.data?.description ||
    (dataPath as any)?.data?.path?.description ||
    path.short_description ||
    "Belum ada deskripsi mendalam untuk learning path ini.";

  const courseCount = (path as any).course_count ?? roadmap.length;
  const totalArticles = roadmap.reduce((sum, item) => sum + (item.course?.module_count || 1), 0);
  const level = roadmap[0]?.course?.level || "Pemula";
  const rating = roadmap[0]?.course?.rating || 4.9;
  const studentCount = (path as any).student_count ?? (roadmap.reduce((sum, item) => sum + (item.course?.student_count || 0), 0) || 120);

  // Background image URL dari backend
  const bgImage = path.background_image || (path as any).backgroundImage || pathImage || null;

  return (
    <div className="bg-[#F8FAFC] min-h-screen flex flex-col justify-between">
      <div>
        <Header />

        {/* BREADCRUMB BAR */}
        <div className="bg-[#F1F5F9] border-b border-slate-200/90">
          <div className="max-w-7xl mx-auto px-4 lg:px-8 py-3 flex items-center text-xs text-slate-500">
            <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap">
              <Link href="/" className="hover:text-blue-600 transition-colors">Home</Link>
              <span className="text-slate-400">›</span>
              <Link href="/learning-path" className="hover:text-blue-600 transition-colors">Learning Path</Link>
              {categoryName ? (
                <>
                  <span className="text-slate-400">›</span>
                  <span className="text-blue-600 font-semibold">{categoryName}</span>
                </>
              ) : null}
              <span className="text-slate-400">›</span>
              <span className="text-slate-800 font-semibold truncate max-w-[200px] sm:max-w-none">{path.name}</span>
            </div>
          </div>
        </div>

        {/* HERO SECTION — STYLISH SOFT COLOR GRADIENT */}
        <section className="bg-gradient-to-br from-[#E9F0FE] via-[#EFF4FF] to-[#E5ECF9] text-slate-900 relative overflow-hidden border-b border-slate-200">
          {/* Subtle Decorative Ambient Blurs */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-400/20 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
          <div className="absolute bottom-0 left-0 w-[450px] h-[450px] bg-indigo-400/15 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />
          <div className="absolute top-1/2 left-1/3 w-[300px] h-[300px] bg-sky-300/15 rounded-full blur-2xl pointer-events-none" />

          {/* Background Image dari Learning Path dengan overlay lembut */}
          {bgImage && (
            <>
              <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-15 mix-blend-multiply"
                style={{ backgroundImage: `url('${bgImage}')` }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#E9F0FE]/90 via-[#EFF4FF]/80 to-transparent" />
            </>
          )}

          <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10 lg:py-14 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              
              {/* Kolom Kiri: Info Utama & CTA */}
              <div className="lg:col-span-8 flex flex-col gap-5">
                {/* Path Category Badge (Atas Judul seperti di Admin) */}
                {(path as any).path_category?.name && (
                  <div>
                    <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-[#1E3A8A] border border-blue-200">
                      {(path as any).path_category.name}
                    </span>
                  </div>
                )}

                {/* Judul Besar Learning Path */}
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                  {path.name}
                </h1>

                {/* Ringkasan Singkat (Short Description) */}
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-3xl">
                  {path.short_description || path.description || "Tingkatkan keahlian profesional Anda melalui alur pembelajaran terpadu dengan materi praktis dan terstruktur."}
                </p>

                {/* Metadata Badges */}
                <div className="flex flex-wrap items-center gap-5 pt-2 text-xs sm:text-sm text-slate-600">
                  {/* Rating */}
                  <div className="flex items-center gap-1.5 font-semibold text-amber-500">
                    <StarIcon />
                    <span>{rating.toFixed(1)}</span>
                    <span className="text-slate-500 font-normal">({studentCount} ulasan)</span>
                  </div>

                  {/* Enrolled Count */}
                  <div className="flex items-center gap-1.5">
                    <UserGroupIcon />
                    <span>{studentCount} Siswa Terdaftar</span>
                  </div>

                  {/* Level */}
                  <div className="flex items-center gap-1.5">
                    <LevelIcon />
                    <span>Tingkat {level}</span>
                  </div>

                  {/* Certificate */}
                  <div className="flex items-center gap-1.5 text-emerald-600 font-medium">
                    <CertificateIcon />
                    <span>Sertifikat</span>
                  </div>
                </div>

                {/* CTA Button */}
                <div className="pt-2">
                  <button
                    onClick={handleEnrollClick}
                    className="bg-[#1E3A8A] hover:bg-[#162d6b] text-white font-semibold text-base px-8 py-3.5 rounded-xl shadow-md shadow-blue-900/10 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
                  >
                    {isLogin
                      ? "Lanjutkan Belajar"
                      : path.type_path === "premium"
                      ? "Daftar Premium Sekarang"
                      : "Daftar Gratis Sekarang"}
                  </button>
                </div>
              </div>

              {/* Kolom Kanan: Gambar Learning Path & Total Kursus */}
              <div className="lg:col-span-4 w-full">
                <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-lg">
                  {/* Gambar Learning Path */}
                  <div className="relative w-full aspect-video bg-slate-100 rounded-xl overflow-hidden mb-4 border border-slate-200 flex items-center justify-center">
                    {pathImage ? (
                      <img
                        src={pathImage}
                        alt={path.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-400 gap-2 p-4 text-center">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                          <circle cx="9" cy="9" r="2" />
                          <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                        </svg>
                        <span className="text-xs font-medium text-slate-400">Belum ada gambar</span>
                      </div>
                    )}
                  </div>

                  {/* Ringkasan Kursus & Modul */}
                  <div className="space-y-3 px-1 text-xs text-slate-600">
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
        </section>

        {/* STICKY TAB NAVIGATION BAR */}
        <div className="bg-white border-b border-slate-200 sticky top-[65px] z-40 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 lg:px-8 flex items-center gap-8">
            <button
              onClick={() => setActiveTab("detail")}
              className={`py-4 text-sm font-semibold transition-colors relative ${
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
              className={`py-4 text-sm font-semibold transition-colors relative flex items-center gap-2 ${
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
        <main className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
          {/* TAB 1: DETAIL LEARNING PATH */}
          {activeTab === "detail" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Kolom Kiri: Deskripsi Lengkap (Card tinggi sejajar dengan kolom kanan) */}
              <div className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col h-full">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
                  DESKRIPSI LENGKAP
                </h3>
                <div className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-wrap flex-1">
                  {fullDescription}
                </div>
              </div>

              {/* Kolom Kanan: Video Trailer & Kategori / Total Kursus */}
              <div className="lg:col-span-4 flex flex-col gap-6 h-full justify-between">
                {/* Card Video Trailer */}
                <div className="bg-slate-950 rounded-2xl overflow-hidden aspect-video shadow-sm flex flex-col items-center justify-center relative border border-slate-800 shrink-0">
                  {path.url_trailer ? (
                    <iframe
                      src={getEmbedUrl(path.url_trailer)}
                      title="Trailer Video"
                      frameBorder={0}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-400 gap-2 p-4 text-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="32"
                        height="32"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-slate-500"
                      >
                        <rect width="18" height="18" x="3" y="3" rx="2" />
                        <path d="M7 3v18" />
                        <path d="M17 3v18" />
                        <path d="M3 7.5h4" />
                        <path d="M3 12h18" />
                        <path d="M3 16.5h4" />
                        <path d="M17 7.5h4" />
                        <path d="M17 16.5h4" />
                      </svg>
                      <span className="text-xs font-medium text-slate-400">
                        Trailer belum tersedia
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Kategori Learning Path & Total Kursus */}
                <div className="bg-white border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden divide-y divide-slate-100 flex-1 flex flex-col justify-center">
                  {/* Kategori Learning Path */}
                  <div className="p-5 flex flex-col gap-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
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
                        className="text-slate-400"
                      >
                        <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
                        <path d="M7 7h.01" />
                      </svg>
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
                          Umum
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Total Kursus */}
                  <div className="p-5 flex flex-col gap-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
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
                        className="text-slate-400"
                      >
                        <rect width="16" height="20" x="4" y="2" rx="2" />
                        <line x1="8" x2="16" y1="6" y2="6" />
                        <line x1="16" x2="16" y1="14" y2="18" />
                        <path d="M16 10h.01" />
                        <path d="M12 10h.01" />
                        <path d="M8 10h.01" />
                      </svg>
                      <span>TOTAL KURSUS</span>
                    </div>
                    <span className="text-sm font-semibold text-slate-800">
                      {courseCount} kursus
                    </span>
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
                  <h3 className="text-xl font-bold text-slate-900">
                    Daftar Kursus dalam Alur Pembelajaran Ini
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Terdapat {courseCount} kursus berurutan dalam alur ini untuk membimbing Anda langkah demi langkah.
                  </p>
                </div>
              </div>

              {roadmap.length === 0 ? (
                <p className="text-sm text-slate-400 italic text-center py-8">
                  Belum ada kursus yang ditambahkan pada path ini.
                </p>
              ) : (
                <div className="space-y-4">
                  {roadmap.map((item, idx) => {
                    const course = item.course;
                    const courseLevel = course?.level || "Pemula";
                    const courseRating = course?.rating || 4.9;
                    const courseStudents = course?.student_count || 45;
                    const courseModules = course?.module_count || 8;

                    return (
                      <div
                        key={course?.id || idx}
                        className="group border border-slate-200/80 rounded-2xl p-5 hover:border-blue-400 hover:shadow-md transition-all duration-200 bg-white"
                      >
                        <div className="flex flex-col sm:flex-row gap-5 items-start">
                          {/* Thumbnail Kursus */}
                          <div className="w-full sm:w-44 h-28 bg-slate-100 rounded-xl overflow-hidden relative shrink-0 border border-slate-200/80">
                            {course?.image ? (
                              <img
                                src={course.image}
                                alt={course.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-700 to-indigo-800 text-white p-2 text-center">
                                <span className="text-xs font-semibold">Kursus {idx + 1}</span>
                                <span className="text-[10px] text-blue-200 mt-0.5">Bengkel Koding</span>
                              </div>
                            )}
                            <span className="absolute top-2 left-2 bg-slate-900/80 text-white text-[10px] font-semibold px-2 py-0.5 rounded-md backdrop-blur-sm">
                              Kursus {idx + 1}
                            </span>
                          </div>

                          {/* Detail Kursus */}
                          <div className="flex-1 flex flex-col justify-between h-full">
                            <div>
                              <div className="flex items-center gap-2 mb-1.5">
                                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full">
                                  {courseLevel}
                                </span>
                                <span className="text-xs text-slate-400">•</span>
                                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                                  ⭐ {courseRating.toFixed(1)}
                                </span>
                              </div>

                              <h4 className="text-base font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                                {course?.title || item.title}
                              </h4>

                              <p className="text-xs sm:text-sm text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                                {course?.brief_description || item.description || "Pelajari materi dan praktik langsung yang mendalam dalam kursus terstruktur ini."}
                              </p>
                            </div>

                            {/* Footer Metadata Kursus */}
                            <div className="flex items-center gap-4 pt-3 mt-2 border-t border-slate-100 text-xs text-slate-500">
                              <span>📄 {courseModules} Modul & Artikel</span>
                              <span>👥 {courseStudents} Siswa</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}
