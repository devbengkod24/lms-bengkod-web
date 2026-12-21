"use client";

import { Suspense } from "react";
import Link from "next/link";
import { RiAddLine, RiSearchLine } from "@remixicon/react";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import Modal from "@/features/shared/components/Modal";
import { useCategoryList } from "../../hooks/useCategoryList";
import { CategoryTable } from "./CategoryTable";
import { CategoryPagination } from "./CategoryPagination";

export function ClassroomCategoryList() {
  return <Suspense fallback={null}><CategoryListContent /></Suspense>;
}

function CategoryListContent() {
  const {
    classroomCategoryData, pagination, currentPage, setCurrentPage, handleSearchChange, searchInput, querySuffix,
    classroomCategoryToDelete, openDeleteModal, closeDeleteModal, confirmDelete,
  } = useCategoryList();

  return (
    <section className="min-w-0 text-ink">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="!text-2xl font-bold leading-8">Kategori Kelas</h1>
          <p className="mt-1 !text-sm leading-5 text-slate-500">
            Kelola daftar kategori untuk mengelompokkan kelas di Bengkel Koding
          </p>
        </div>
        <Link href={"kategori-kelas/tambah" + querySuffix} aria-label="Tambah kategori kelas"
          className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-navy800 px-4 text-[13px] font-semibold text-white hover:bg-navy900 focus-visible:ring-2 focus-visible:ring-navy700 focus-visible:ring-offset-2">
          <RiAddLine size={16} aria-hidden /> Kategori Kelas
        </Link>
      </header>
      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
          <label className="relative w-full sm:w-[300px]">
            <RiSearchLine size={16} aria-hidden className="absolute left-3 top-2.5 text-slate-400" />
            <input type="text" id="table-search" aria-label="Cari kategori kelas" value={searchInput} onChange={handleSearchChange}
              className="h-9 w-full rounded-lg border border-line bg-slate-50 pl-9 pr-3 text-sm text-ink outline-none placeholder:text-slate-400 focus:border-navy700 focus:ring-2 focus:ring-navy100"
              placeholder="Cari kategori kelas..." />
          </label>
          {classroomCategoryData && (
            <span aria-live="polite" className="rounded-full bg-slate-100 px-2.5 py-1 text-[13px] text-slate-500">
              {pagination?.total ?? classroomCategoryData.length} kategori
            </span>
          )}
        </div>
        <CategoryTable querySuffix={querySuffix} classroomCategoryData={classroomCategoryData} openDeleteModal={openDeleteModal}
          offset={((pagination?.current_page ?? 1) - 1) * (pagination?.per_page ?? 0)} />
        {pagination && (
          <CategoryPagination pagination={pagination} count={classroomCategoryData?.length ?? 0}
            currentPage={currentPage} setCurrentPage={setCurrentPage} />
        )}
      </div>

      <Modal isOpen={!!classroomCategoryToDelete} onClose={closeDeleteModal} title="Konfirmasi Hapus">
        <p>Apakah Anda yakin ingin menghapus Kategori Kelas {classroomCategoryToDelete?.title}?</p>
        <div className="mt-4 flex justify-end gap-2 text-[13px]">
          <button type="button" onClick={closeDeleteModal}
            className="rounded-lg border border-lineStrong bg-white px-4 py-2 text-text hover:bg-navy50">Batal</button>
          <button type="button" onClick={confirmDelete}
            className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700">Hapus</button>
        </div>
      </Modal>
      <ToastContainer />
    </section>
  );
}
