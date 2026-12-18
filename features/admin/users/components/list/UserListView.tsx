"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RiAddLine, RiSearchLine, RiUpload2Line } from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Modal from "@/features/shared/components/Modal";
import { useUserList } from "../../hooks/useUserList";
import type { UserRoleKind, UserStatusFilter } from "../../types";
import { ImportStudentModal } from "./ImportStudentModal";
import { UserPagination } from "./UserPagination";
import { UserTable } from "./UserTable";

export function UserListView({ kind }: { kind: UserRoleKind }) {
  const {
    config,
    users,
    activeCount,
    inactiveCount,
    pagination,
    isLoading,
    error,
    searchTerm,
    statusFilter,
    setStatusFilter,
    currentPage,
    setCurrentPage,
    handleSearchChange,
    refetch,
    userToDelete,
    isDeleting,
    openDeleteModal,
    closeDeleteModal,
    confirmDelete,
    isImportOpen,
    setIsImportOpen,
    isImporting,
    handleImportStudents,
  } = useUserList(kind);

  const pathname = usePathname();
  const addHref = `${pathname.replace(/\/$/, "")}/tambah`;

  return (
    <section className="min-w-0 text-ink">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="!text-2xl !font-bold !leading-8 text-ink">{config.pluralLabel}</h1>
          <p className="mt-1 !text-sm leading-5 text-muted-foreground">{config.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {config.hasImport && (
            <button
              type="button"
              onClick={() => setIsImportOpen(true)}
              className="inline-flex h-[38px] items-center gap-2 rounded-lg border border-lineStrong bg-white px-4 text-[13px] font-semibold text-ink hover:bg-navy50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700"
            >
              <RiUpload2Line size={16} aria-hidden /> Import Excel
            </button>
          )}
          <Link
            href={addHref}
            aria-label={config.addButtonLabel}
            className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-navy800 px-4 text-[13px] font-semibold text-white transition-colors hover:bg-navy700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700 focus-visible:ring-offset-2"
          >
            <RiAddLine size={16} aria-hidden /> {config.addButtonLabel}
          </Link>
        </div>
      </header>

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="relative w-full sm:w-[280px]">
              <RiSearchLine size={16} aria-hidden className="absolute left-3 top-2.5 text-muted-foreground" />
              <input
                type="text"
                value={searchTerm}
                onChange={handleSearchChange}
                aria-label={`Cari ${config.label}`}
                placeholder={config.searchPlaceholder}
                className="h-9 w-full rounded-lg border border-line bg-slate-50/70 pl-9 pr-3 text-sm text-ink outline-none placeholder:text-muted-foreground focus:border-navy700 focus:bg-white focus:ring-2 focus:ring-navy100"
              />
            </label>
            <select
              aria-label="Filter status pengguna"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as UserStatusFilter)}
              className="h-9 rounded-lg border border-lineStrong bg-white px-3 text-sm text-ink outline-none focus:border-navy700 focus:ring-2 focus:ring-navy100"
            >
              <option value="all">Semua Status</option>
              <option value="active">Aktif</option>
              <option value="inactive">Nonaktif</option>
            </select>
          </div>
          <span aria-live="polite" className="text-[13px] font-medium text-muted-foreground">
            {statusFilter === "all"
              ? `Halaman ini · ${activeCount} aktif · ${inactiveCount} nonaktif`
              : `${pagination?.total ?? 0} pengguna ${statusFilter === "active" ? "aktif" : "nonaktif"}`}
          </span>
        </div>

        <UserTable
          config={config}
          users={users}
          isLoading={isLoading}
          error={error}
          offset={((pagination?.current_page ?? 1) - 1) * (pagination?.per_page ?? 10)}
          editBasePath={addHref}
          onRetry={refetch}
          onDelete={openDeleteModal}
        />

        {pagination && (
          <UserPagination
            pagination={pagination}
            currentPage={currentPage}
            count={users.length}
            unitLabel={config.kind}
            setCurrentPage={setCurrentPage}
          />
        )}
      </div>

      <Modal isOpen={!!userToDelete} onClose={closeDeleteModal} title="Konfirmasi Hapus">
        <p className="pt-4 text-sm text-text">
          Apakah Anda yakin ingin menghapus {config.label.toLowerCase()}{" "}
          <strong className="font-semibold text-ink">{userToDelete?.name}</strong>?
        </p>
        <div className="mt-5 flex justify-end gap-2 text-[13px]">
          <button
            type="button"
            onClick={closeDeleteModal}
            disabled={isDeleting}
            className="h-[38px] rounded-lg border border-lineStrong bg-white px-4 text-text hover:bg-navy50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            disabled={isDeleting}
            className="h-[38px] rounded-lg bg-danger px-4 font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {isDeleting ? "Menghapus..." : "Hapus"}
          </button>
        </div>
      </Modal>

      {config.hasImport && (
        <ImportStudentModal
          isOpen={isImportOpen}
          isImporting={isImporting}
          onClose={() => setIsImportOpen(false)}
          onSubmit={handleImportStudents}
        />
      )}

      <ToastContainer />
    </section>
  );
}
