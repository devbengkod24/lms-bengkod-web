"use client";

import Link from "next/link";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import Pagination from "@/features/shared/components/PaginationCustom";
import { useLearningPathActions } from "../../hooks/useLearningPathActions";
import { useLearningPathList } from "../../hooks/useLearningPathList";
import { PAGE_SIZE_OPTIONS } from "../../utils/learningPathList";
import type { LoadErrorKind } from "../../types";
import { LoadErrorNotice } from "../LoadErrorNotice";
import { StatePanel } from "../StatePanel";
import { ArchiveLearningPathModal } from "./ArchiveLearningPathModal";
import { ArchivedLearningPathGrid } from "./ArchivedLearningPathGrid";
import { CategoryPills } from "./CategoryPills";
import { LearningPathGrid } from "./LearningPathGrid";
import { LearningPathSearchBar } from "./LearningPathSearchBar";
import { PermanentDeleteLearningPathModal } from "./PermanentDeleteLearningPathModal";
import { RestoreLearningPathModal } from "./RestoreLearningPathModal";

const LOAD_ERROR_COPY: Record<LoadErrorKind, { title: string; description: string }> = {
  connection: {
    title: "Koneksi terputus",
    description:
      "Server tidak bisa dihubungi, jadi daftar learning path belum termuat. Ini bukan berarti belum ada learning path. Periksa koneksi internet, lalu coba lagi.",
  },
  other: {
    title: "Daftar learning path tidak berhasil dimuat",
    description:
      "Server bermasalah atau akun ini tidak punya akses. Ini bukan berarti belum ada learning path. Coba lagi, atau muat ulang halaman.",
  },
};

export function LearningPathList() {
  const {
    list, isLoading, loadError, pills, tab, changeTab, categoryId, changeCategory, handleSearchChange, refresh,
    currentPage, setCurrentPage, totalPages, pageSize, setPageSize, isSuperadmin,
  } = useLearningPathList();
  const { targetName, archive, restore, remove } = useLearningPathActions(refresh);

  return (
    <>
      <div className="overflow-x-auto">
        {/* Tabs */}
        <div className="flex gap-1 mb-4 border-b border-gray-200">
          <button
            onClick={() => changeTab("active")}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all ${
              tab === "active"
                ? "bg-[#1E3A8A] text-white"
                : "text-gray-500 hover:text-[#1E3A8A]"
            }`}
          >
            Aktif
          </button>
          <button
            onClick={() => changeTab("archived")}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-t-lg transition-all ${
              tab === "archived"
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

        <CategoryPills pills={pills} activeId={categoryId} onChange={changeCategory} />

        {/* Searching + Button */}
        <div className="flex flex-column sm:flex-row flex-wrap space-y-4 sm:space-y-0 items-center justify-between pb-4">
          <LearningPathSearchBar onChange={handleSearchChange} />

          {/* Add (hanya di tab aktif) */}
          {tab === "active" && (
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

        {loadError ? (
          <StatePanel>
            <LoadErrorNotice kind={loadError} {...LOAD_ERROR_COPY[loadError]} busy={isLoading} onRetry={refresh} />
          </StatePanel>
        ) : !list ? (
          <StatePanel>
            <p>Memuat learning path...</p>
          </StatePanel>
        ) : tab === "active" ? (
          <LearningPathGrid data={list} isSuperadmin={isSuperadmin} onArchive={archive.open} />
        ) : (
          <ArchivedLearningPathGrid
            data={list}
            isSuperadmin={isSuperadmin}
            onRestore={restore.open}
            onPermanentDelete={remove.open}
          />
        )}

        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          pageSize={pageSize}
          setPageSize={setPageSize}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
        />
      </div>

      <ArchiveLearningPathModal
        isOpen={archive.isOpen}
        onClose={archive.close}
        onDelete={archive.confirm}
        learningPathName={targetName}
        errorMessage={archive.error}
      />

      <RestoreLearningPathModal
        isOpen={restore.isOpen}
        learningPathName={targetName}
        onClose={restore.close}
        onRestore={restore.confirm}
      />

      {isSuperadmin && (
        <PermanentDeleteLearningPathModal
          isOpen={remove.isOpen}
          learningPathName={targetName}
          errorMessage={remove.error}
          onClose={remove.close}
          onDelete={remove.confirm}
        />
      )}

      <ToastContainer />
    </>
  );
}
