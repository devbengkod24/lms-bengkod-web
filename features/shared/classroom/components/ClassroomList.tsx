"use client";

import { useParams } from "next/navigation";
import "react-toastify/dist/ReactToastify.css";
import SkletonListKelas from "@/features/shared/skeletons/SkletonListKelas";
import Pagination from "@/features/shared/components/PaginationCustom";
import { useClassroomList } from "../hooks/useClassroomList";
import { ClassroomCards } from "./ClassroomCards";
import { ClassroomTable } from "./ClassroomTable";
import { ClassroomToolbar } from "./ClassroomToolbar";
import { ClassroomDialogs } from "./ClassroomDialogs";
import { ClassroomManagement } from "./management/ClassroomManagement";

export function ClassroomList() {
  const { user } = useParams<{ user: string }>();
  const model = useClassroomList();
  const {
    role, kelas, loading, error, isMobile, itemsPerPage, actions, filters, pagination, dialogs,
  } = model;

  // The server and browser must render the same skeleton before cookies are available.
  const managementView = loading ? user === "admin" || user === "superadmin" : actions.canManage;
  if (managementView) return <ClassroomManagement model={model} />;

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
        <ClassroomToolbar
          canManage={actions.canManage}
          filters={filters}
          onAdd={() => dialogs.setIsTypeModalOpen(true)}
        />
        {isMobile ? (
          <ClassroomCards kelas={kelas} {...actions} />
        ) : (
          <ClassroomTable
            kelas={kelas}
            actions={actions}
            currentPage={pagination.currentPage}
            itemsPerPage={itemsPerPage}
          />
        )}
      </div>
      {!isMobile && <Pagination {...pagination} pageSizeOptions={[10, 25, 50]} />}
      <ClassroomDialogs role={role} {...dialogs} />
    </>
  );
}
