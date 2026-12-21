"use client";

import { Suspense } from "react";
import Link from "next/link";
import { RiAddLine } from "@remixicon/react";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import { usePathCategoryList } from "../../hooks/usePathCategoryList";
import { DeletePathCategoryModal } from "./DeletePathCategoryModal";
import { PathCategoryFooter } from "./PathCategoryFooter";
import { PathCategoryTable } from "./PathCategoryTable";
import { PathCategoryToolbar } from "./PathCategoryToolbar";

export function PathCategoryList() {
  return <Suspense fallback={null}><PathCategoryListContent /></Suspense>;
}

function PathCategoryListContent() {
  const {
    categoryData, isLoading, loadError, retry, currentPage, setCurrentPage, totalPages, total, pageSize,
    querySuffix, searchTerm, searching, handleSearchChange, deleteTarget, openDeleteModal, closeDeleteModal, confirmDelete,
  } = usePathCategoryList();
  const ready = Boolean(categoryData) && !loadError;

  return (
    <section className="min-w-0 text-ink">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="!text-2xl font-bold leading-8">Kategori Learning Path</h1>
          <p className="mt-1 !text-sm leading-5 text-slate-500">
            Kelola daftar kategori untuk mengelompokkan learning path di Bengkel Koding
          </p>
        </div>
        <Link href={"kategori-learning-path/tambah" + querySuffix}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-navy800 px-4 text-[13px] font-semibold text-white hover:bg-navy900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700 focus-visible:ring-offset-2">
          <RiAddLine size={16} aria-hidden /><span className="sr-only">Tambah</span> Kategori Learning Path
        </Link>
      </header>

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <PathCategoryToolbar searchTerm={searchTerm} onSearchChange={handleSearchChange}
          total={ready ? total : undefined} busy={ready && isLoading} />
        <PathCategoryTable
          querySuffix={querySuffix}
          categoryData={categoryData}
          isLoading={isLoading}
          loadError={loadError}
          searching={searching}
          currentPage={currentPage}
          pageSize={pageSize}
          onDelete={openDeleteModal}
          onRetry={retry}
        />
        {ready && total > 0 && (
          <PathCategoryFooter currentPage={currentPage} totalPages={totalPages} pageSize={pageSize}
            count={categoryData?.length ?? 0} total={total} setCurrentPage={setCurrentPage} />
        )}
      </div>

      <DeletePathCategoryModal target={deleteTarget} onClose={closeDeleteModal} onConfirm={confirmDelete} />
      <ToastContainer />
    </section>
  );
}
