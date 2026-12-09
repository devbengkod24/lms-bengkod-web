"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Header from "@/features/shared/components/Header";
import Footer from "@/features/shared/components/Footer";
import { getHomeListPath, getHomeListPathV3 } from "../../api/homePage";
import { getMenuLearningPath } from "../../api/learning-path/getMenu-learningpaths";
import { getAllPathCategories, getDropdownPathCategories } from "../../api/pathCategory";
import { getDetailLearningPaths } from "../../api/learning-path/API-LearningPath";
import Pagination from "@/features/shared/components/PaginationCustom";

interface PathItem {
  id: number;
  name: string;
  description?: string;
  short_description?: string | null;
  image?: string;
  background_image?: string | null;
  category?: string | null;
  path_category?: {
    id: number;
    name: string;
  } | null;
  level?: string;
  rating?: number;
  student_count?: number;
  course_count?: number;
}

// Icon Level Tangga
const LevelIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    height="14px"
    viewBox="0 -960 960 960"
    width="14px"
    className="fill-current shrink-0"
  >
    <path d="M120-200q-17 0-28.5-11.5T80-240q0-17 11.5-28.5T120-280h200v-200q0-17 11.5-28.5T360-520h200v-200q0-17 11.5-28.5T600-760h240q17 0 28.5 11.5T880-720q0 17-11.5 28.5T840-680H640v200q0 17-11.5 28.5T600-440H400v200q0 17-11.5 28.5T360-200H120Z" />
  </svg>
);

// Icon Siswa (User biru)
const StudentIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    height="14px"
    viewBox="0 0 24 24"
    width="14px"
    className="fill-blue-500 shrink-0"
  >
    <path d="M0 0h24v24H0V0z" fill="none" />
    <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V18c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-1.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05.02.01.03.03.04.04 1.14.83 1.93 1.94 1.93 3.41V18c0 .35-.07.69-.18 1H22c.55 0 1-.45 1-1v-1.5c0-2.33-4.67-3.5-7-3.5z" />
  </svg>
);

// Icon Star (Rating kuning)
const StarIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    height="14px"
    viewBox="0 0 24 24"
    width="14px"
    className="fill-amber-400 shrink-0"
  >
    <path d="M0 0h24v24H0V0z" fill="none" />
    <path d="m12 17.27 4.15 2.51c.76.46 1.69-.22 1.49-1.08l-1.1-4.72 3.67-3.18c.67-.58.31-1.68-.57-1.75l-4.83-.41-1.89-4.46c-.34-.81-1.5-.81-1.84 0L9.19 8.63l-4.83.41c-.88.07-1.24 1.17-.57 1.75l3.67 3.18-1.1 4.72c-.2.86.73 1.54 1.49 1.08l4.15-2.5z" />
  </svg>
);

// Icon Image Kosong
const EmptyImageIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="36"
    height="36"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="text-slate-300"
  >
    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
    <circle cx="9" cy="9" r="2" />
    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
  </svg>
);

export default function LearningPathPage() {
  const [categories, setCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("Semua");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [paths, setPaths] = useState<PathItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const pathNavRef = useRef<HTMLDivElement>(null);

  // Fetch Master Kategori Learning Path & List Learning Paths
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        let v3Categories: string[] = [];
        let v3Paths: PathItem[] = [];

        // 1. Coba ambil dari V3 public paths (Grouped by Category)
        try {
          const resV3 = await getHomeListPathV3();
          if (resV3?.data && Array.isArray(resV3.data)) {
            resV3.data.forEach((cat: any) => {
              const catName = cat.name?.trim();
              if (catName && catName.toLowerCase() !== "lainnya" && cat.id) {
                v3Categories.push(catName);
              }
              if (Array.isArray(cat.paths)) {
                cat.paths.forEach((p: any) => {
                  v3Paths.push({
                    ...p,
                    path_category:
                      catName === "Lainnya" || !cat.id
                        ? null
                        : { id: cat.id, name: catName },
                    level: p.level || "Pemula",
                    rating: p.rating || 5,
                    student_count: p.student_count || 0,
                  });
                });
              }
            });
          }
        } catch {
          // fallback
        }

        // 2. Fetch List Paths dari public homepage / public paths V1 jika V3 kosong atau sebagai pelengkap
        let initialPaths: PathItem[] = [...v3Paths];
        try {
          const resPaths = await getHomeListPath();
          if (resPaths?.data && Array.isArray(resPaths.data) && resPaths.data.length > 0) {
            if (initialPaths.length === 0) {
              initialPaths = resPaths.data;
            } else {
              // Merge jika ada field tambahan dari V1
              initialPaths = initialPaths.map((vp) => {
                const matchedV1 = resPaths.data.find((p: any) => p.id === vp.id);
                if (matchedV1) {
                  return {
                    ...matchedV1,
                    ...vp,
                    path_category: vp.path_category || matchedV1.path_category,
                    image: vp.image || matchedV1.image,
                    short_description: vp.short_description || matchedV1.short_description,
                    description: vp.description || matchedV1.description,
                  };
                }
                return vp;
              });
            }
          }
        } catch {
          try {
            const resMenu = await getMenuLearningPath();
            if (Array.isArray(resMenu) && initialPaths.length === 0) {
              initialPaths = resMenu.map((m) => ({
                id: m.id,
                name: m.name,
              }));
            }
          } catch {
            // fallback
          }
        }

        // 3. Fetch Detail Lengkap Tiap Path secara paralel untuk mendapatkan rating, level, roadmap
        let enrichedPaths: PathItem[] = [...initialPaths];
        if (initialPaths.length > 0) {
          try {
            const detailResults = await Promise.allSettled(
              initialPaths.map((p) => getDetailLearningPaths(p.id))
            );

            enrichedPaths = initialPaths.map((item, idx) => {
              const res = detailResults[idx];
              if (res.status === "fulfilled" && res.value?.data?.path) {
                const d = res.value.data.path;
                const roadmap = res.value.data.roadmap || [];
                return {
                  ...item,
                  name: d.name || item.name,
                  short_description: d.short_description || item.short_description,
                  description: d.description || item.description,
                  image: item.image || d.image,
                  category: d.category || item.category,
                  path_category: item.path_category || d.path_category,
                  level: roadmap[0]?.course?.level || item.level || "Pemula",
                  rating: roadmap[0]?.course?.rating || item.rating || 5,
                  student_count: roadmap[0]?.course?.student_count || item.student_count || 0,
                };
              }
              return item;
            });
          } catch {
            // gunakan initialPaths jika gagal
          }
        }

        // 4. Kumpulkan master kategori terdaftar (hanya master kategori resmi, tanpa "Lainnya")
        let masterCategories: string[] = [];
        try {
          const resCat = await getAllPathCategories(1, "", 100);
          if (resCat?.data && Array.isArray(resCat.data)) {
            masterCategories = resCat.data
              .map((c: any) => c.name?.trim())
              .filter((c: string) => Boolean(c) && c.toLowerCase() !== "lainnya");
          }
        } catch {
          try {
            const dropdownRes = await getDropdownPathCategories();
            if (dropdownRes?.data && Array.isArray(dropdownRes.data)) {
              masterCategories = dropdownRes.data
                .map((c: any) => c.name?.trim())
                .filter((c: string) => Boolean(c) && c.toLowerCase() !== "lainnya");
            }
          } catch {
            // fallback
          }
        }

        // Jika masterCategories masih kosong, gunakan kategori dari v3Categories (yang bukan Lainnya)
        if (masterCategories.length === 0) {
          masterCategories = v3Categories.filter((c) => c.toLowerCase() !== "lainnya");
        }

        // Gabungkan hanya kategori master yang terdaftar
        const finalCategories = [
          "Semua",
          ...Array.from(new Set(masterCategories.map((c) => c.trim()).filter(Boolean))),
        ];

        const requestedCategory = new URLSearchParams(window.location.search).get("category")?.trim().toLowerCase();
        if (requestedCategory) {
          const matchingCategory = finalCategories.find((category) => category.toLowerCase() === requestedCategory);
          if (matchingCategory) setActiveCategory(matchingCategory);
        }

        setCategories(finalCategories);
        setPaths(enrichedPaths);
      } catch (error) {
        console.error("Error loading learning path data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter paths berdasarkan Kategori & Search Term
  const filteredPaths = useMemo(() => {
    return paths.filter((path) => {
      // Filter kategori
      let matchesCategory = false;
      if (activeCategory === "Semua") {
        matchesCategory = true;
      } else {
        const pathCatName = path.path_category?.name || "";
        matchesCategory = pathCatName.toLowerCase() === activeCategory.toLowerCase();
      }

      // Filter search
      const matchesSearch =
        searchTerm.trim() === "" ||
        path.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (path.short_description &&
          path.short_description.toLowerCase().includes(searchTerm.toLowerCase()));

      return matchesCategory && matchesSearch;
    });
  }, [paths, activeCategory, searchTerm]);

  // Pagination State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(8);

  // Reset page ke 1 saat kategori atau pencarian berubah
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, searchTerm]);

  const totalPages = Math.ceil(filteredPaths.length / pageSize) || 1;

  const paginatedPaths = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredPaths.slice(startIndex, startIndex + pageSize);
  }, [filteredPaths, currentPage, pageSize]);

  const scrollNavLeft = () => {
    if (pathNavRef.current) {
      pathNavRef.current.scrollBy({ left: -250, behavior: "smooth" });
    }
  };

  const scrollNavRight = () => {
    if (pathNavRef.current) {
      pathNavRef.current.scrollBy({ left: 250, behavior: "smooth" });
    }
  };

  return (
    <div className="bg-[#f7f9fa] min-h-screen flex flex-col justify-between">
      <div>
        <Header />

        {/* Tab Kategori Learning Path Bar (Pills Bar dengan Prev / Next) */}
        <div className="bg-white border-b border-slate-200/90 shadow-sm sticky top-[65px] z-40">
          <div className="max-w-7xl mx-auto px-4 lg:px-8 py-2.5 flex items-center gap-2">
            {/* Tombol Prev (<) */}
            <button
              onClick={scrollNavLeft}
              className="flex w-8 h-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 hover:border-blue-300 text-slate-600 hover:text-[#1E3A8A] transition-all shadow-sm active:scale-95"
              aria-label="Kategori Sebelumnya"
              title="Kategori Sebelumnya"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            <nav
              ref={pathNavRef}
              className="flex-1 overflow-x-auto no-scrollbar flex items-center gap-2 md:gap-3 py-1 scroll-smooth"
            >
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                      isActive
                        ? "bg-[#1E3A8A] text-white shadow-sm border border-[#1E3A8A]"
                        : "bg-white text-slate-700 border border-slate-200 hover:border-blue-300 hover:text-[#1E3A8A] hover:bg-blue-50/40"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </nav>

            {/* Tombol Next (>) */}
            <button
              onClick={scrollNavRight}
              className="flex w-8 h-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 hover:border-blue-300 text-slate-600 hover:text-[#1E3A8A] transition-all shadow-sm active:scale-95"
              aria-label="Kategori Berikutnya"
              title="Kategori Berikutnya"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 lg:px-8 py-8 w-full">
          {/* Judul Kategori Besar di Atas (Sesuai Gaya Typography Halaman About) */}
          <div className="text-center my-6 sm:my-8">
            <h1 className="max-w-2xl mx-auto text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900 leading-tight mb-3">
              {activeCategory === "Semua" ? "Semua Learning Path" : activeCategory}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Jelajahi alur pembelajaran terstruktur yang dirancang untuk mengasah keahlian Anda dari tingkat dasar hingga mahir.
            </p>
          </div>

          {/* Search Bar Terpusat */}
          <div className="max-w-md mx-auto mb-10">
            <div className="relative flex items-center">
              <span className="absolute left-3.5 text-slate-400 pointer-events-none">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Cari learning path..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 text-slate-400 hover:text-slate-600 p-1"
                  aria-label="Hapus pencarian"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Grid Learning Path Cards */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-200 p-4 animate-pulse space-y-4 shadow-sm"
                >
                  <div className="w-full h-[180px] bg-slate-200 rounded-xl" />
                  <div className="h-5 bg-slate-200 rounded w-3/4" />
                  <div className="h-4 bg-slate-200 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : filteredPaths.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm max-w-lg mx-auto">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3 text-slate-400">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </div>
              <h3 className="font-semibold text-slate-800 text-base mb-1">
                Learning Path Tidak Ditemukan
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Tidak ada learning path yang cocok dengan kategori &quot;{activeCategory}&quot;
                {searchTerm ? ` atau kata kunci "${searchTerm}"` : ""}.
              </p>
              {(activeCategory !== "Semua" || searchTerm) && (
                <button
                  onClick={() => {
                    setActiveCategory("Semua");
                    setSearchTerm("");
                  }}
                  className="text-xs font-semibold text-[#1E3A8A] hover:underline"
                >
                  Tampilkan Semua Learning Path
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginatedPaths.map((item, index) => {
                  const categoryLabel = item.path_category?.name || item.category || "General";
                  const levelLabel = item.level || "Pemula";
                  const ratingValue = item.rating || 5.0;
                  const studentCount = item.student_count ?? 0;

                  return (
                    <Link
                      key={item.id || index}
                      href={`/learning-path/${item.id}`}
                      className="group bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-[0_2px_10px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_28px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between cursor-pointer"
                    >
                      <div>
                        {/* Image Banner */}
                        <div className="relative w-full h-[180px] bg-slate-100 overflow-hidden flex items-center justify-center">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center gap-1.5 p-4 text-center">
                              <EmptyImageIcon />
                              <span className="text-xs font-medium text-slate-400">
                                Belum ada background
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Card Body */}
                        <div className="p-5 flex flex-col gap-2.5">
                          {/* Title */}
                          <h3
                            className="text-[16px] font-semibold text-slate-900 leading-[1.35] line-clamp-2 group-hover:text-[#1E3A8A] transition-colors"
                            title={item.name}
                          >
                            {item.name}
                          </h3>

                          {/* Short Description */}
                          {item.short_description && (
                            <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                              {item.short_description}
                            </p>
                          )}

                          {/* Metadata Row: Siswa, Rating, Level */}
                          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600">
                            {/* Siswa */}
                            <div className="flex items-center gap-1.5">
                              <StudentIcon />
                              <span>{studentCount}</span>
                            </div>

                            {/* Rating */}
                            <div className="flex items-center gap-1.5">
                              <StarIcon />
                              <span>{ratingValue}</span>
                            </div>

                            {/* Level Badge */}
                            <div className="flex items-center gap-1 text-green-700 bg-green-50 border border-green-200/80 px-2 py-0.5 rounded-full text-[11px] font-medium">
                              <LevelIcon />
                              <span>{levelLabel}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Card Footer: Tag Kategori */}
                      <div className="px-5 pb-5 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-[#1E3A8A] border border-blue-100">
                          {categoryLabel}
                        </span>

                        <span className="text-xs font-medium text-blue-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                          Lihat Info
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="9 18 15 12 9 6" />
                          </svg>
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 0 && (
                <div className="pt-4 border-t border-slate-200/80">
                  <Pagination
                    totalPages={totalPages}
                    currentPage={currentPage}
                    setCurrentPage={(page) => {
                      setCurrentPage(page);
                      window.scrollTo({ top: 350, behavior: "smooth" });
                    }}
                    pageSize={pageSize}
                    setPageSize={setPageSize}
                    pageSizeOptions={[8, 12, 20, 40, 100]}
                  />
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