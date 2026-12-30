"use client";

import { useEffect, useState } from "react";
import { ToastContainer } from "@/features/shared/toast";
import SkletonListKelas from "@/features/shared/skeletons/SkletonListKelas";
import Pagination from "@/features/shared/components/PaginationCustom";
import type { ClassroomListModel } from "../hooks/useClassroomList";
import { ClassroomCards } from "./ClassroomCards";
import { ClassroomTable } from "./ClassroomTable";
import { TeachingClassroomList } from "./list/TeachingClassroomList";
import { ClassroomToolbar } from "./ClassroomToolbar";

export function ClassroomList({ model }: { model: ClassroomListModel }) {
  const { kelas, loading, error, isMobile, itemsPerPage, filters, pagination } = model;
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <SkletonListKelas />;
  if (loading && (model.role === "lecture" || model.role === "assistant" || model.teachingRole)) {
    return (
      <div role="status" className="space-y-5 motion-safe:animate-pulse">
        <span className="sr-only">Memuat daftar kelas…</span>
        <div className="space-y-2">
          <div className="h-7 w-52 rounded-lg bg-line" />
          <div className="h-4 w-full max-w-sm rounded-lg bg-line" />
        </div>
        <div className="divide-y divide-line rounded-2xl border border-line bg-white">
          <div className="p-5"><div className="h-6 w-56 rounded-lg bg-line" /></div>
          {[1, 2].map(key => (
            <div key={key} className="space-y-3 p-5">
              <div className="h-5 w-2/3 max-w-xs rounded bg-line" />
              <div className="h-4 w-36 rounded bg-line" />
              <div className="h-4 w-full max-w-sm rounded bg-line" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (loading) return <SkletonListKelas />;
  if (model.teachingRole) {
    return <TeachingClassroomList table={model.table} role={model.teachingRole} classes={kelas} error={error} retry={model.refresh} />;
  }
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
        <ClassroomToolbar searchInput={filters.searchInput} handleSearchChange={filters.handleSearchChange} />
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
