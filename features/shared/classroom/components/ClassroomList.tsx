"use client";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import SkletonListKelas from "@/features/shared/skeletons/SkletonListKelas";
import Pagination from "@/features/shared/components/PaginationCustom";
import type { ClassroomListModel } from "../hooks/useClassroomList";
import { ClassroomCards } from "./ClassroomCards";
import { ClassroomTable } from "./ClassroomTable";
import { ClassroomToolbar } from "./ClassroomToolbar";

export function ClassroomList({ model }: { model: ClassroomListModel }) {
  const { kelas, loading, error, isMobile, itemsPerPage, filters, pagination } = model;

  if (loading) return <SkletonListKelas />;
  if (error) return <p>{error}</p>;

  return (
    <>
      <div className="overflow-x-auto">
        {/* Page heading */}
        <div className="mb-4 px-2 sm:px-0">
          <h3 className="text-lg font-semibold text-[#1E3A8A]">
            Daftar Kelas
          </h3>
          <p className="text-sm text-[#888888]">
            Kelola kelas dan informasi pembelajaran
          </p>
        </div>
        <ClassroomToolbar handleSearchChange={filters.handleSearchChange} />
        {isMobile ? (
          <ClassroomCards kelas={kelas} />
        ) : (
          <ClassroomTable
            kelas={kelas}
            currentPage={pagination.currentPage}
            itemsPerPage={itemsPerPage}
          />
        )}
      </div>
      {!isMobile && <Pagination {...pagination} pageSizeOptions={[10, 25, 50]} />}
      <ToastContainer />
    </>
  );
}
