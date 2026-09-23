"use client";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import Pagination from "@/app/component/general/PaginationCustom";
import {
  deleteAdminLerningPath,
  getAdminListLearningPath,
  getAdminListLearningPathByStatus,
  restoreAdminLearningPath,
  permanentDeleteLearningPath,
} from "@/app/api/admin/learning-path";
import { LearningPathResponse } from "@/app/interface/dashboard/admin/LearningPath";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { getAllPathCategories, getDropdownPathCategories } from "@/app/api/pathCategory";
import { PathCategoryItem, PathCategoryDropdownItem } from "@/app/interface/PathCategory";
import ListLearningPathSearchBar from "./_components/ListLearningPathSearchBar";
import ListLearningPath from "./_components/ListLearningPath";
import ListLearningPathDeleteModal from "./_components/ListLearningPathDeleteModal";
import ArchivedLearningPathGrid from "./_components/ArchivedLearningPathGrid";
import Modal from "@/app/component/general/Modal";

type TabType = "active" | "archived";

const HomeDashboardLearningPathPage = () => {
  const access_token = Cookies.get("access_token");
  const role_user = Cookies.get("user_role");
  const isSuperadmin = role_user === "superadmin";

  const [listLearningPath, setListLearningPath] =
    useState<LearningPathResponse>();
  const [pathCategories, setPathCategories] = useState<(PathCategoryItem | PathCategoryDropdownItem)[]>([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [activeTab, setActiveTab] = useState<TabType>("active");
  const [activeCategory, setActiveCategory] = useState<string>("Semua");
  const [pageSize, setPageSize] = useState<number>(8);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await getAllPathCategories(1, "", 100);
        if (res && res.data && Array.isArray(res.data)) {
          setPathCategories(res.data);
        } else {
          const dropdownRes = await getDropdownPathCategories();
          if (dropdownRes && dropdownRes.data && Array.isArray(dropdownRes.data)) {
            setPathCategories(dropdownRes.data);
          }
        }
      } catch (err) {
        try {
          const dropdownRes = await getDropdownPathCategories();
          if (dropdownRes && dropdownRes.data && Array.isArray(dropdownRes.data)) {
            setPathCategories(dropdownRes.data);
          }
        } catch {
          // fallback
        }
      }
    };
    fetchCategories();
  }, []);

  const categoryNavRef = React.useRef<HTMLDivElement>(null);

  const scrollNavLeft = () => {
    categoryNavRef.current?.scrollBy({ left: -200, behavior: "smooth" });
  };

  const scrollNavRight = () => {
    categoryNavRef.current?.scrollBy({ left: 200, behavior: "smooth" });
  };

  const categories = React.useMemo(() => {
    // Kumpulkan hanya master kategori terdaftar (path_category), abaikan category legacy & Lainnya
    const masterNames = pathCategories
      .map((c) => c.name?.trim())
      .filter((c: string) => Boolean(c) && c.toLowerCase() !== "lainnya") as string[];

    const lpNames: string[] = [];
    if (listLearningPath?.data && Array.isArray(listLearningPath.data)) {
      listLearningPath.data.forEach((lp) => {
        if (lp.path_category?.name) {
          const trimmed = lp.path_category.name.trim();
          if (trimmed && trimmed.toLowerCase() !== "lainnya") {
            lpNames.push(trimmed);
          }
        }
      });
    }

    return ["Semua", ...Array.from(new Set([...masterNames, ...lpNames]))];
  }, [pathCategories, listLearningPath]);

  const filteredLearningPath = React.useMemo(() => {
    if (!listLearningPath) return listLearningPath;
    if (activeCategory === "Semua") return listLearningPath;
    const target = activeCategory.toLowerCase();
    return {
      ...listLearningPath,
      data: listLearningPath.data.filter((lp) => {
        return (
          lp.path_category?.name &&
          lp.path_category.name.trim().toLowerCase() === target
        );
      }),
    };
  }, [listLearningPath, activeCategory]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const fetchData = useCallback(async () => {
    if (!access_token) {
      throw new Error("Access token not found");
    }
    try {
      let response;
      if (role_user && (role_user === "superadmin" || role_user === "admin")) {
        if (activeTab === "archived") {
          response = await getAdminListLearningPathByStatus(
            searchTerm,
            currentPage,
            pageSize,
            "archived"
          );
        } else {
          response = await getAdminListLearningPath(
            searchTerm,
            currentPage,
            pageSize
          );
        }
      }

      if (response) {
        setListLearningPath(response);
        setTotalPages(response.meta.pagination.total_pages);
      }
    } catch (error) {
      //
    }
  }, [role_user, searchTerm, access_token, currentPage, pageSize, activeTab]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── Arsipkan (superadmin) ───────────────────────────────────────
  const [learningPathId, setLearningPathId] = useState(0);
  const [learningPathName, setLearningPathName] = useState("");
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [archiveErrorMsg, setArchiveErrorMsg] = useState("");

  const handleOpenArchiveModal = (id: number, name: string) => {
    setLearningPathId(id);
    setLearningPathName(name);
    setArchiveErrorMsg("");
    setIsArchiveModalOpen(true);
  };

  const handleCloseArchiveModal = () => {
    setIsArchiveModalOpen(false);
    setArchiveErrorMsg("");
  };

  const handleArchive = async () => {
    try {
      const response = await deleteAdminLerningPath(learningPathId);
      toast.success(
        getApiSuccessMessage(
          response,
          `Berhasil mengarsipkan alur pembelajaran ${learningPathName}`
        )
      );
      fetchData();
      handleCloseArchiveModal();
    } catch (error: any) {
      const msg = getApiErrorMessage(
        error,
        `Gagal mengarsipkan alur pembelajaran: ${learningPathName}`
      );
      // Kalau 422 (masih ada kelas aktif), tampilkan pesan dari BE di dalam modal
      if (error?.response?.status === 422) {
        setArchiveErrorMsg(getApiErrorMessage(error, msg));
      } else {
        toast.error(msg);
        handleCloseArchiveModal();
      }
    }
  };

  // ── Pulihkan (superadmin & admin) ──────────────────────────────
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);

  const handleOpenRestoreModal = (id: number, name: string) => {
    setLearningPathId(id);
    setLearningPathName(name);
    setIsRestoreModalOpen(true);
  };

  const handleRestore = async () => {
    try {
      const response = await restoreAdminLearningPath(learningPathId);
      toast.success(
        getApiSuccessMessage(
          response,
          `Berhasil memulihkan alur pembelajaran ${learningPathName}`
        )
      );
      fetchData();
      setIsRestoreModalOpen(false);
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          `Gagal memulihkan alur pembelajaran: ${learningPathName}`
        )
      );
    }
  };

  // ── Hapus Permanen (superadmin only) ───────────────────────────
  const [isPermanentDeleteModalOpen, setIsPermanentDeleteModalOpen] =
    useState(false);
  const [permanentDeleteError, setPermanentDeleteError] = useState("");

  const handleOpenPermanentDeleteModal = (id: number, name: string) => {
    setLearningPathId(id);
    setLearningPathName(name);
    setPermanentDeleteError("");
    setIsPermanentDeleteModalOpen(true);
  };

  const handlePermanentDelete = async () => {
    try {
      const response = await permanentDeleteLearningPath(learningPathId);
      toast.success(
        getApiSuccessMessage(
          response,
          `Berhasil menghapus permanen alur pembelajaran ${learningPathName}`
        )
      );
      fetchData();
      setIsPermanentDeleteModalOpen(false);
    } catch (error: any) {
      const msg = getApiErrorMessage(
        error,
        `Gagal menghapus permanen: ${learningPathName}`
      );
      if (error?.response?.status === 422) {
        setPermanentDeleteError(getApiErrorMessage(error, msg));
      } else {
        toast.error(msg);
        setIsPermanentDeleteModalOpen(false);
      }
    }
  };

  return (
    <>
      <div className="overflow-x-auto">
        {/* Tabs */}
        <div className="flex gap-1 mb-4 border-b border-gray-200">
          <button
            onClick={() => {
              setActiveTab("active");
              setCurrentPage(1);
            }}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all ${
              activeTab === "active"
                ? "bg-[#1E3A8A] text-white"
                : "text-gray-500 hover:text-[#1E3A8A]"
            }`}
          >
            Aktif
          </button>
          <button
            onClick={() => {
              setActiveTab("archived");
              setCurrentPage(1);
            }}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-t-lg transition-all ${
              activeTab === "archived"
                ? "bg-amber-500 text-white"
                : "text-gray-500 hover:text-amber-600"
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="14px"
              viewBox="0 -960 960 960"
              width="14px"
              className="fill-current"
            >
              <path d="M200-120q-33 0-56.5-23.5T120-200v-499q0-14 4.5-27t13.5-24l50-61q11-14 27.5-21.5T248-840h464q18 0 34.5 7.5T774-811l50 61q9 11 12.5 24t3.5 27v499q0 33-23.5 56.5T760-120H200Zm16-600h528l-34-40H250l-34 40Zm-16 80v400h560v-400H200Zm280 320 160-160-56-56-64 64v-168h-80v168l-64-64-56 56 160 160Zm-280 80h560-560Z" />
            </svg>
            Diarsipkan
          </button>
        </div>

        {/* Kategori Pills (sesuai color palette Bengkel Koding dengan Prev/Next Scroll) */}
        {categories.length > 1 && (
          <div className="flex items-center gap-2 pb-4 pt-1">
            {/* Tombol Prev (<) */}
            <button
              type="button"
              onClick={scrollNavLeft}
              className="flex w-8 h-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 hover:border-blue-300 text-slate-600 hover:text-[#1E3A8A] transition-all shadow-sm active:scale-95"
              aria-label="Kategori Sebelumnya"
              title="Kategori Sebelumnya"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            {/* Container Pills */}
            <div
              ref={categoryNavRef}
              className="flex-1 flex flex-nowrap gap-2.5 overflow-x-auto py-1 scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:none]"
            >
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 ${
                      isActive
                        ? "bg-[#1E3A8A] text-white shadow-sm border border-[#1E3A8A] hover:bg-[#162d6b]"
                        : "bg-white text-slate-700 border border-slate-200 hover:border-blue-300 hover:text-[#1E3A8A] hover:bg-blue-50/50"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Tombol Next (>) */}
            <button
              type="button"
              onClick={scrollNavRight}
              className="flex w-8 h-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 hover:border-blue-300 text-slate-600 hover:text-[#1E3A8A] transition-all shadow-sm active:scale-95"
              aria-label="Kategori Berikutnya"
              title="Kategori Berikutnya"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        )}

        {/* Searching + Button */}
        <div className="flex flex-column sm:flex-row flex-wrap space-y-4 sm:space-y-0 items-center justify-between pb-4">
          {/* Search */}
          <ListLearningPathSearchBar onChange={handleSearchChange} />

          {/* Add (hanya di tab aktif) */}
          {activeTab === "active" && (
            <Link
              href={"learning-path/tambah"}
              className="flex items-center gap-2 bg-primary1 text-white fill-white hover:bg-primary2 focus:ring-primary5 px-4 py-2 lg:px-5 lg:py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="20px"
                viewBox="0 0 24 24"
                width="20px"
              >
                <path d="M0 0h24v24H0V0z" fill="none" />
                <path d="M18 13h-5v5c0 .55-.45 1-1 1s-1-.45-1-1v-5H6c-.55 0-1-.45-1-1s.45-1 1-1h5V6c0-.55.45-1 1-1s1 .45 1 1v5h5c.55 0 1 .45 1 1s-.45 1-1 1z" />
              </svg>
              <p>Learning Path</p>
            </Link>
          )}
        </div>

        {/* Tab Aktif — card grid */}
        {activeTab === "active" && (
          <ListLearningPath
            allLearningPath={filteredLearningPath}
            onClickArchive={handleOpenArchiveModal}
            userRole={role_user}
          />
        )}

        {/* Tab Diarsipkan — card grid modern */}
        {activeTab === "archived" && (
          <ArchivedLearningPathGrid
            data={filteredLearningPath}
            isSuperadmin={isSuperadmin}
            onRestore={handleOpenRestoreModal}
            onPermanentDelete={handleOpenPermanentDeleteModal}
          />
        )}

        {/* Pagination */}
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          pageSize={pageSize}
          setPageSize={setPageSize}
          pageSizeOptions={[8, 12, 20, 40, 100]}
        />
      </div>

      {/* Modal Arsipkan */}
      <ListLearningPathDeleteModal
        isOpen={isArchiveModalOpen}
        onClose={handleCloseArchiveModal}
        onDelete={handleArchive}
        learningPathName={learningPathName}
        errorMessage={archiveErrorMsg}
      />

      {/* Modal Pulihkan */}
      <Modal
        title="Pulihkan Learning Path"
        isOpen={isRestoreModalOpen}
        onClose={() => setIsRestoreModalOpen(false)}
      >
        <div className="mt-4 space-y-4">
          <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="20px"
              viewBox="0 -960 960 960"
              width="20px"
              className="fill-blue-600 shrink-0 mt-0.5"
            >
              <path d="M440-122q-121-15-200.5-105.5T160-440q0-66 26-124.5T260-672l57 57q-38 34-57.5 79T240-440q0 88 56 155.5T440-202v80Zm80 0v-80q87-16 143.5-83T720-440q0-100-70-170t-170-70h-3l44 44-56 56-140-140 140-140 56 56-44 44h3q134 0 227 93t93 227q0 121-79.5 211.5T520-122Z" />
            </svg>
            <p className="text-sm text-blue-800">
              Path akan dipulihkan dan muncul kembali di katalog untuk pendaftar
              baru.
            </p>
          </div>
          <p className="text-sm text-gray-700">
            Pulihkan learning path <b>{learningPathName}</b>?
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setIsRestoreModalOpen(false)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
            >
              Batal
            </button>
            <button
              onClick={handleRestore}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-all"
            >
              Pulihkan
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal Hapus Permanen (superadmin only) */}
      {isSuperadmin && (
        <Modal
          title="Hapus Permanen"
          isOpen={isPermanentDeleteModalOpen}
          onClose={() => {
            setIsPermanentDeleteModalOpen(false);
            setPermanentDeleteError("");
          }}
        >
          <div className="mt-4 space-y-4">
            <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="20px"
                viewBox="0 -960 960 960"
                width="20px"
                className="fill-red-600 shrink-0 mt-0.5"
              >
                <path d="M480-280q17 0 28.5-11.5T520-320q0-17-11.5-28.5T480-360q-17 0-28.5 11.5T440-320q0 17 11.5 28.5T480-280Zm-40-160h80v-240h-80v240Zm40 360q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z" />
              </svg>
              <div>
                <p className="text-sm font-medium text-red-800">
                  Ini tidak dapat dibatalkan
                </p>
                <p className="text-xs text-red-700 mt-1">
                  Hanya path yang benar-benar kosong (0 kelas, 0 pendaftaran, 0
                  sertifikat) yang bisa dihapus permanen.
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-700">
              Hapus permanen <b>{learningPathName}</b>?
            </p>
            {permanentDeleteError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700">{permanentDeleteError}</p>
              </div>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setIsPermanentDeleteModalOpen(false);
                  setPermanentDeleteError("");
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
              >
                Batal
              </button>
              <button
                onClick={handlePermanentDelete}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-all"
              >
                Hapus Permanen
              </button>
            </div>
          </div>
        </Modal>
      )}

      <ToastContainer />
    </>
  );
};

export default HomeDashboardLearningPathPage;

