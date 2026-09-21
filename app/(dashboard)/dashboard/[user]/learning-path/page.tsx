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
import ListLearningPathSearchBar from "./_components/ListLearningPathSearchBar";
import ListLearningPath from "./_components/ListLearningPath";
import ListLearningPathDeleteModal from "./_components/ListLearningPathDeleteModal";
import Modal from "@/app/component/general/Modal";

type TabType = "active" | "archived";

const HomeDashboardLearningPathPage = () => {
  const access_token = Cookies.get("access_token");
  const role_user = Cookies.get("user_role");
  const isSuperadmin = role_user === "superadmin";

  const [listLearningPath, setListLearningPath] =
    useState<LearningPathResponse>();

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [activeTab, setActiveTab] = useState<TabType>("active");
  const [activeCategory, setActiveCategory] = useState<string>("Semua");
  const itemsPerPage = 10;

  const categories = React.useMemo(() => {
    const all = (listLearningPath?.data ?? []).flatMap((lp) =>
      (lp.category || "")
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean)
    );
    return ["Semua", ...Array.from(new Set(all))];
  }, [listLearningPath]);

  const filteredLearningPath = React.useMemo(() => {
    if (!listLearningPath) return listLearningPath;
    if (activeCategory === "Semua") return listLearningPath;
    return {
      ...listLearningPath,
      data: listLearningPath.data.filter((lp) =>
        (lp.category || "")
          .split(",")
          .map((c) => c.trim())
          .includes(activeCategory)
      ),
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
            itemsPerPage,
            "archived"
          );
        } else {
          response = await getAdminListLearningPath(
            searchTerm,
            currentPage,
            itemsPerPage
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
  }, [role_user, searchTerm, access_token, currentPage, itemsPerPage, activeTab]);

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

        {/* Kategori (hanya tab aktif) */}
        {activeTab === "active" && categories.length > 1 && (
          <div className="flex flex-nowrap gap-2 overflow-x-auto pb-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:none]">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap shrink-0 border transition-all ${
                  activeCategory === cat
                    ? "bg-[#1E3A8A] text-white border-[#1E3A8A]"
                    : "bg-white text-gray-600 border-gray-200 hover:border-[#1E3A8A]/40"
                }`}
              >
                {cat}
              </button>
            ))}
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

        {/* Tab Diarsipkan */}
        {activeTab === "archived" && (
          <ArchivedLearningPathTable
            data={listLearningPath}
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

// ─── Komponen tabel tab Diarsipkan ───────────────────────────────
const ArchivedLearningPathTable = ({
  data,
  isSuperadmin,
  onRestore,
  onPermanentDelete,
}: {
  data: LearningPathResponse | undefined;
  isSuperadmin: boolean;
  onRestore: (id: number, name: string) => void;
  onPermanentDelete: (id: number, name: string) => void;
}) => {
  if (!data || !data.data || data.data.length === 0) {
    return (
      <div className="overflow-x-auto bg-white rounded-[12px] shadow-sm border border-gray-200">
        <div className="px-6 py-12 flex flex-col items-center gap-3 text-gray-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            height="48"
            viewBox="0 -960 960 960"
            width="48"
            className="opacity-30 fill-current"
          >
            <path d="M200-120q-33 0-56.5-23.5T120-200v-499q0-14 4.5-27t13.5-24l50-61q11-14 27.5-21.5T248-840h464q18 0 34.5 7.5T774-811l50 61q9 11 12.5 24t3.5 27v499q0 33-23.5 56.5T760-120H200Zm16-600h528l-34-40H250l-34 40Zm-16 80v400h560v-400H200Zm280 320 160-160-56-56-64 64v-168h-80v168l-64-64-56 56 160 160Zm-280 80h560-560Z" />
          </svg>
          <p className="text-sm">Tidak ada learning path yang diarsipkan</p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto bg-white rounded-[12px] shadow-sm border border-gray-200">
      <table className="min-w-full text-sm">
        <thead className="bg-amber-50 text-amber-800">
          <tr className="text-center">
            <th className="px-6 py-4 text-left font-medium w-16">No</th>
            <th className="px-6 py-4 text-left font-medium min-w-[120px]">
              Gambar
            </th>
            <th className="px-6 py-4 text-left font-medium min-w-[200px]">
              Learning Path
            </th>
            <th className="px-6 py-4 text-left font-medium min-w-[200px]">
              Diarsipkan Pada
            </th>
            <th className="px-6 py-4 text-center font-medium min-w-[160px]">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody>
          {data.data.map((lp: any, index: number) => (
            <tr
              key={index}
              className="border-b border-gray-100 hover:bg-amber-50/50 transition-colors duration-200"
            >
              <td className="px-6 py-4 text-[#888888] w-16">{index + 1}</td>
              <td className="px-6 py-4 min-w-[120px]">
                <img
                  src={lp.image}
                  alt={lp.name}
                  className="w-20 h-12 rounded-[6px] object-cover opacity-60"
                />
              </td>
              <td className="px-6 py-4 min-w-[200px]">
                <p className="font-semibold text-gray-500 whitespace-normal break-words">
                  {lp.name}
                </p>
              </td>
              <td className="px-6 py-4 text-[#888888] min-w-[200px]">
                {lp.archived_at
                  ? new Date(lp.archived_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "—"}
              </td>
              <td className="px-6 py-4 min-w-[160px]">
                <div className="flex gap-1 justify-center">
                  {/* Tombol Pulihkan */}
                  <button
                    onClick={() => onRestore(lp.id, lp.name)}
                    title="Pulihkan"
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-[6px] transition-all duration-300 hover:scale-105"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="14px"
                      viewBox="0 -960 960 960"
                      width="14px"
                      className="fill-white"
                    >
                      <path d="M440-122q-121-15-200.5-105.5T160-440q0-66 26-124.5T260-672l57 57q-38 34-57.5 79T240-440q0 88 56 155.5T440-202v80Zm80 0v-80q87-16 143.5-83T720-440q0-100-70-170t-170-70h-3l44 44-56 56-140-140 140-140 56 56-44 44h3q134 0 227 93t93 227q0 121-79.5 211.5T520-122Z" />
                    </svg>
                    Pulihkan
                  </button>

                  {/* Tombol Hapus Permanen — hanya superadmin */}
                  {isSuperadmin && (
                    <button
                      onClick={() => onPermanentDelete(lp.id, lp.name)}
                      title="Hapus Permanen"
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-[6px] transition-all duration-300 hover:scale-105"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        height="14px"
                        viewBox="0 0 24 24"
                        width="14px"
                        className="fill-white"
                      >
                        <path d="M0 0h24v24H0V0z" fill="none" />
                        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                      </svg>
                      Hapus
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default HomeDashboardLearningPathPage;
