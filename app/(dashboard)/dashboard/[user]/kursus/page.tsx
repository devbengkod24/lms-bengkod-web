"use client";
import { deleteAdminCourse, getAdminListCourses, getAdminSectionCourse } from "@/app/api/admin/course";
import Button from "@/app/component/general/Button";
import Modal from "@/app/component/general/Modal";
import Image from "next/image";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import Input from "@/app/component/general/Input";
import { CourseResponse } from "@/app/interface/dashboard/admin/Courses";
import Pagination from "@/app/component/general/PaginationCustom";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { cacheBreadcrumbLabels } from "@/app/component/dashboard/admin/breadcrumb/label-cache";
import { entityKey } from "@/app/component/dashboard/admin/breadcrumb/routes";

// Course Thumbnail with Fallback
const CourseImageThumbnail = ({ src, alt }: { src?: string; alt?: string }) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className="w-full h-full bg-slate-100 border border-slate-200/60 rounded-xl flex flex-col items-center justify-center text-slate-400 gap-2 p-4 select-none">
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-slate-300"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        <span className="text-xs font-normal text-slate-400">Belum ada background</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt || "Kursus"}
      fill
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
      onError={() => setHasError(true)}
    />
  );
};

const DashboardKursus = () => {
  const access_token = Cookies.get("access_token");
  const role_user = Cookies.get("user_role");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [listCourses, setListCourses] = useState<CourseResponse>();
  const [previewSubSectionIds, setPreviewSubSectionIds] = useState<Record<number, number>>({});

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [activeLevel, setActiveLevel] = useState<string>("Semua");
  const [pageSize, setPageSize] = useState<number>(9);

  const [isMobile, setIsMobile] = useState(false);
  const [isMobileWarningOpen, setIsMobileWarningOpen] = useState(false);
  const [pendingSectionUrl, setPendingSectionUrl] = useState<string | null>(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  // Get first sub-section ID for preview
  const getFirstSubSectionId = async (courseId: number): Promise<number | null> => {
    try {
      const response = await getAdminSectionCourse(String(courseId));
      const sections = response.data || [];
      for (const section of sections) {
        if (section.sub_sections?.length > 0) {
          return section.sub_sections[0].id;
        }
      }
      return null;
    } catch (error) {
      return null;
    }
  };

  const fetchData = useCallback(async () => {
    if (!access_token) {
      throw new Error("Access token not found");
    }
    try {
      let response;
      if (
        role_user &&
        (role_user === "superadmin" ||
          role_user === "admin" ||
          role_user === "lecture")
      ) {
        response = await getAdminListCourses(
          searchTerm,
          currentPage,
          pageSize
        );
      }

      if (response) {
        setListCourses(response);
        setTotalPages(response.meta.pagination.total_pages);
        setIsLoading(false);
      }
    } catch (error) {
      //
    }
  }, [role_user, searchTerm, access_token, currentPage, pageSize]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!listCourses?.data) return;
    cacheBreadcrumbLabels(
      Object.fromEntries(listCourses.data.map((course) => [entityKey("course", course.id), course.title])),
    );
  }, [listCourses]);

  // Fetch preview IDs
  useEffect(() => {
    const fetchPreviewIds = async () => {
      if (!listCourses?.data) return;
      const newPreviewIds: Record<number, number> = {};
      for (const k of listCourses.data) {
        const subSectionId = await getFirstSubSectionId(k.id);
        if (subSectionId) {
          newPreviewIds[k.id] = subSectionId;
        }
      }
      setPreviewSubSectionIds(newPreviewIds);
    };
    fetchPreviewIds();
  }, [listCourses]);

  const [courseId, setCourseId] = useState(0);
  const [courseTitle, setCourseTitle] = useState("");
  const [confirmCourseDelete, setConfirmCourseDelete] = useState("");

  // Modal delete kursus
  const [isModalOpen, setIsModalOpen] = useState(false);
  const handleOpenModal = (id_course: number, title_course: string) => {
    setIsModalOpen(true);
    setCourseId(id_course);
    setCourseTitle(title_course);
  };
  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleDeleteKursus = async () => {
    try {
      const response = await deleteAdminCourse(courseId);
      toast.success(getApiSuccessMessage(response, "Berhasil menghapus kursus"));
      setIsModalOpen(false);
      await fetchData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menghapus kursus"));
      setIsModalOpen(false);
    }
  };

  // Filter courses by activeLevel
  const filteredCourses = React.useMemo(() => {
    if (!listCourses?.data) return [];
    if (activeLevel === "Semua") return listCourses.data;
    return listCourses.data.filter(
      (c) => c.level?.toLowerCase() === activeLevel.toLowerCase()
    );
  }, [listCourses, activeLevel]);

  // Available levels
  const levelOptions = React.useMemo(() => {
    const set = new Set<string>();
    (listCourses?.data ?? []).forEach((c) => {
      if (c.level) set.add(c.level.trim());
    });
    return ["Semua", ...Array.from(set)];
  }, [listCourses]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Skeleton search bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4">
          <div className="w-full sm:w-[260px] h-10 bg-slate-100 animate-pulse rounded-xl" />
          <div className="flex gap-3">
            <div className="w-28 h-10 bg-slate-100 animate-pulse rounded-xl" />
            <div className="w-28 h-10 bg-slate-100 animate-pulse rounded-xl" />
          </div>
        </div>
        {/* Skeleton grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="w-full rounded-2xl bg-white p-4 flex flex-col gap-3 border border-slate-200/70">
              <div className="w-full h-[160px] bg-slate-100 animate-pulse rounded-xl" />
              <div className="h-4 bg-slate-100 animate-pulse rounded w-1/3 mt-2" />
              <div className="h-5 bg-slate-100 animate-pulse rounded w-3/4" />
              <div className="h-4 bg-slate-100 animate-pulse rounded w-1/2" />
              <div className="flex gap-2 mt-2">
                <div className="h-6 w-16 bg-slate-100 animate-pulse rounded-full" />
                <div className="h-6 w-16 bg-slate-100 animate-pulse rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row flex-wrap sm:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative w-full sm:w-auto">
            <div className="absolute inset-y-0 left-0 flex items-center ps-3.5 pointer-events-none text-slate-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </div>

            <input
              type="text"
              id="table-search"
              onChange={handleSearchChange}
              className="block w-full sm:w-[240px] lg:w-[320px] py-2.5 ps-10 pe-4 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#1E3A8A] text-sm bg-white shadow-sm transition-all"
              placeholder="Cari kursus..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
            <Link
              href={"/dashboard/admin/template"}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 text-xs sm:text-sm font-medium rounded-xl transition-all shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 0 24 24" width="18px" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12h14" />
              </svg>
              <span>Template</span>
            </Link>

            <Link
              href={"kursus/tambah"}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-[#1E3A8A] hover:bg-[#162d6b] text-white px-4 py-2.5 text-xs sm:text-sm font-medium rounded-xl transition-all shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 0 24 24" width="18px" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12h14" />
              </svg>
              <span>Kursus</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Cards Grid Kursus */}
      <section
        id="kursus"
        aria-label="Kursus Bengkel Koding"
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {filteredCourses && filteredCourses.length > 0 ? (
          filteredCourses.map((k, index) => {
            const toolsList = (k.tools || "")
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean);

            return (
              <div
                key={k.id || index}
                className="group bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_28px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                <div>
                  {/* Image Banner */}
                  <div className="p-4 pb-0">
                    <div className="relative w-full h-[200px] rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                      <CourseImageThumbnail src={k.image} alt={k.title} />
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 pt-3 flex flex-col gap-1.5">

                    {/* Course Title */}
                    <Link
                      href={`kursus/${k.id}`}
                      className="text-[15px] sm:text-[16px] font-semibold text-slate-900 leading-snug line-clamp-2 mt-0.5 group-hover:text-blue-700 transition-colors"
                      title={k.title}
                    >
                      {k.title}
                    </Link>

                    {/* Informasi Jumlah Mahasiswa, Rating, dan Level dengan Icon */}
                    <div className="flex items-center gap-3.5 pt-1 text-xs">
                      {/* Mahasiswa */}
                      <div className="flex items-center gap-1">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          height="16px"
                          viewBox="0 0 24 24"
                          width="16px"
                          className="fill-blue-500"
                        >
                          <path d="M0 0h24v24H0V0z" fill="none" />
                          <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V18c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-1.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05.02.01.03.03.04.04 1.14.83 1.93 1.94 1.93 3.41V18c0 .35-.07.69-.18 1H22c.55 0 1-.45 1-1v-1.5c0-2.33-4.67-3.5-7-3.5z" />
                        </svg>
                        <span className="text-slate-700 font-semibold text-xs">
                          {k.student_count || 0}
                        </span>
                      </div>

                      {/* Rating */}
                      <div className="flex items-center gap-1">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          height="16px"
                          viewBox="0 0 24 24"
                          width="16px"
                          className="fill-amber-400"
                        >
                          <path d="m12 17.27 4.15 2.51c.76.46 1.69-.22 1.49-1.08l-1.1-4.72 3.67-3.18c.67-.58.31-1.68-.57-1.75l-4.83-.41-1.89-4.46c-.34-.81-1.5-.81-1.84 0L9.19 8.63l-4.83.41c-.88.07-1.24 1.17-.57 1.75l3.67 3.18-1.1 4.72c-.2.86.73 1.54 1.49 1.08l4.15-2.5z" />
                        </svg>
                        <span className="text-slate-700 font-semibold text-xs">
                          {k.rating || 0}
                        </span>
                      </div>

                      {/* Level dengan icon tangga hijau */}
                      <div className="flex items-center gap-1">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          height="16px"
                          viewBox="0 -960 960 960"
                          width="16px"
                          className="fill-emerald-500"
                        >
                          <path d="M120-200q-17 0-28.5-11.5T80-240q0-17 11.5-28.5T120-280h200v-200q0-17 11.5-28.5T360-520h200v-200q0-17 11.5-28.5T600-760h240q17 0 28.5 11.5T880-720q0 17-11.5 28.5T840-680H640v200q0 17-11.5 28.5T600-440H400v200q0 17-11.5 28.5T360-200H120Z" />
                        </svg>
                        <span className="text-slate-700 font-semibold text-xs">
                          {k.level || "Pemula"}
                        </span>
                      </div>
                    </div>

                    {/* Tools / Tag Pills */}
                    {toolsList.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {toolsList.slice(0, 5).map((tool, tIdx) => (
                          <span
                            key={tIdx}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-50 text-blue-600 border border-sky-100"
                          >
                            {tool}
                          </span>
                        ))}
                        {toolsList.length > 5 && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-sky-50/70 text-blue-500 border border-sky-100">
                            +{toolsList.length - 5}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Action Buttons */}
                <div className="px-4 pb-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 mt-2">
                  <span className="text-xs text-slate-400 font-normal">
                    {k.student_count || 0} Mahasiswa
                  </span>

                  <div className="flex items-center gap-1.5">
                    {/* Preview Web (Globe) */}
                    <a
                      href={`/kursus/${k.id}/sub-section/${previewSubSectionIds[k.id] || k.first_article_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200 hover:bg-emerald-100 hover:text-emerald-700 hover:border-emerald-300 flex items-center justify-center transition-all duration-150"
                      title="Preview Materi"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="2" y1="12" x2="22" y2="12" />
                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                      </svg>
                    </a>

                    {/* List Section / Materi */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        const url = `kursus/${k.id}/section`;
                        if (isMobile) {
                          setPendingSectionUrl(url);
                          setIsMobileWarningOpen(true);
                        } else {
                          window.location.href = url;
                        }
                      }}
                      className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 hover:text-blue-700 hover:border-blue-300 flex items-center justify-center transition-all duration-150"
                      title="Kelola Silabus & Section"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="16" y1="13" x2="8" y2="13" />
                        <line x1="16" y1="17" x2="8" y2="17" />
                        <polyline points="10 9 9 9 8 9" />
                      </svg>
                    </button>

                    {/* Edit */}
                    <Link
                      href={`kursus/${k.id}/edit`}
                      className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 border border-amber-200 hover:bg-amber-100 hover:text-amber-700 hover:border-amber-300 flex items-center justify-center transition-all duration-150"
                      title="Edit Kursus"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </Link>

                    {/* Hapus */}
                    <button
                      onClick={() => handleOpenModal(k.id, k.title)}
                      className="w-8 h-8 rounded-lg bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 hover:text-red-700 hover:border-red-300 flex items-center justify-center transition-all duration-150"
                      title="Hapus Kursus"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                        <path d="M10 11v6M14 11v6" />
                        <path d="M9 6V4h6v2" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="w-full mx-auto col-span-1 sm:col-span-2 lg:col-span-3 text-center py-16 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1E3A8A] mx-auto mb-3">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-slate-800">Kursus Tidak Ditemukan</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Tidak ada kursus yang cocok dengan pencarian atau filter yang dipilih.
            </p>
          </div>
        )}
      </section>

      {/* Pagination */}
      <div className="overflow-x-auto max-w-7xl pt-2">
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          pageSize={pageSize}
          setPageSize={setPageSize}
          pageSizeOptions={[9, 18, 27, 45]}
        />
      </div>

      {/* Delete Modal */}
      <Modal
        title="Hapus Kursus"
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      >
        <div className="mt-4">
          <p className="mb-4 text-sm text-slate-600">
            Konfirmasi hapus kursus dengan menginputkan teks berikut:{" "}
            <b className="text-slate-900">{courseTitle}</b>
          </p>
          <Input
            label=""
            type="text"
            name="confirmCourseDelete"
            placeholder="Masukkan Judul Kursus"
            required
            onChange={(e) => setConfirmCourseDelete(e.target.value)}
          />
          <div className="mt-4">
            {courseTitle !== confirmCourseDelete ? (
              <Button
                text="Hapus Kursus"
                className="w-full hover:bg-white"
                theme="tertiary"
                disabled
              />
            ) : (
              <Button
                text="Hapus Kursus"
                className="w-full"
                onClick={handleDeleteKursus}
              />
            )}
          </div>
        </div>
      </Modal>

      {/* Mobile Screen Warning Modal */}
      <Modal
        title="Buka di Layar Lebih Besar"
        isOpen={isMobileWarningOpen}
        onClose={() => {
          setIsMobileWarningOpen(false);
          setPendingSectionUrl(null);
        }}
      >
        <div className="mt-4">
          <p className="text-sm text-neutral2 mb-4">
            Mengelola konten kursus lebih nyaman di layar besar. Tetap lanjut di sini?
          </p>
          <div className="flex flex-row gap-2 justify-end">
            <button
              onClick={() => {
                setIsMobileWarningOpen(false);
                setPendingSectionUrl(null);
              }}
              className="flex-1 sm:flex-none px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
            >
              Batal
            </button>
            <button
              onClick={() => {
                if (pendingSectionUrl) window.location.href = pendingSectionUrl;
              }}
              className="flex-1 sm:flex-none px-4 py-2 bg-primary1 hover:bg-primary2 text-white rounded-lg text-sm font-medium transition-all"
            >
              Lanjutkan Saja
            </button>
          </div>
        </div>
      </Modal>

      <ToastContainer />
    </div>
  );
};

export default DashboardKursus;
