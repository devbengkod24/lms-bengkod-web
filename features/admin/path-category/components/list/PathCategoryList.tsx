"use client";

import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import Pagination from "@/features/shared/components/PaginationCustom";
import { usePathCategoryList } from "../../hooks/usePathCategoryList";
import { DeletePathCategoryModal } from "./DeletePathCategoryModal";
import { PathCategoryTable } from "./PathCategoryTable";
import { PathCategoryToolbar } from "./PathCategoryToolbar";

const PAGE_SIZE_OPTIONS = [10, 25, 50];

export function PathCategoryList() {
  const {
    categoryData, isLoading, loadError, retry, currentPage, setCurrentPage, totalPages, pageSize,
    setPageSize, searchTerm, handleSearchChange, deleteTarget, openDeleteModal, closeDeleteModal, confirmDelete,
  } = usePathCategoryList();

  return (
    <>
      <div className="relative overflow-x-auto">
        <PathCategoryToolbar searchTerm={searchTerm} onSearchChange={handleSearchChange} />
        <PathCategoryTable
          categoryData={categoryData}
          isLoading={isLoading}
          loadError={loadError}
          currentPage={currentPage}
          pageSize={pageSize}
          onDelete={openDeleteModal}
          onRetry={retry}
        />
        <DeletePathCategoryModal target={deleteTarget} onClose={closeDeleteModal} onConfirm={confirmDelete} />
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          pageSize={pageSize}
          setPageSize={setPageSize}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
        />
      </div>
      <ToastContainer />
    </>
  );
}
