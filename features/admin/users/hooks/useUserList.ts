"use client";

import { useCallback, useState } from "react";
import { useAdminList } from "@/features/admin/shared/list/useAdminList";
import { collectPages, pageOf } from "@/features/admin/shared/list/pagination";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { importStudentsExcel, listUsers, removeUser } from "../services/userService";
import { USER_ROLE_CONFIG } from "../utils/userConfig";
import type { UserRoleKind, UserStatusFilter } from "../types";

export function useUserList(kind: UserRoleKind) {
  const config = USER_ROLE_CONFIG[kind];
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<UserStatusFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [userToDelete, setUserToDelete] = useState<{ id: number; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const filtered = kind !== "asisten" && statusFilter !== "all";
  const active = kind === "asisten" && statusFilter !== "all" ? statusFilter === "active" : undefined;
  const serverPage = filtered ? 1 : currentPage;
  const load = useCallback(async (signal: AbortSignal) => {
    if (!filtered) return listUsers(kind, searchTerm, serverPage, 10, active);
    const items = await collectPages((page) => listUsers(kind, searchTerm, page, 100), signal);
    return { items, pagination: null };
  }, [kind, searchTerm, serverPage, filtered, active]);

  const { data, isLoading, error, refetch } = useAdminList(
    load, searchTerm, `Gagal memuat data ${config.label.toLowerCase()}.`,
  );
  const users = data?.items ?? [];
  const activeCount = users.filter((user) => user.isActive).length;
  const inactiveCount = users.length - activeCount;
  const result = filtered
    ? pageOf(users.filter((user) => user.isActive === (statusFilter === "active")), currentPage)
    : data;

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const openDeleteModal = (id: number, name: string) => setUserToDelete({ id, name });
  const closeDeleteModal = () => {
    if (!isDeleting) setUserToDelete(null);
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);
    try {
      const res = await removeUser(kind, userToDelete.id);
      toast.success(
        getApiSuccessMessage(res, `Berhasil menghapus ${config.label} ${userToDelete.name}`),
      );
      setUserToDelete(null);
      refetch();
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, `Gagal menghapus ${config.label} ${userToDelete.name}`),
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleImportStudents = async (file: File | null) => {
    if (!file) {
      toast.error("Mohon pilih file Excel (.xlsx) terlebih dahulu");
      return;
    }
    const allowed = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
    ];
    if (!allowed.includes(file.type) && !file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      toast.error("File harus bertipe .xlsx atau .xls");
      return;
    }
    setIsImporting(true);
    try {
      const res = await importStudentsExcel(file);
      toast.success(getApiSuccessMessage(res, "Berhasil import data mahasiswa!"));
      setIsImportOpen(false);
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal import data mahasiswa"));
    } finally {
      setIsImporting(false);
    }
  };

  return {
    config,
    users: result?.items ?? [],
    activeCount,
    inactiveCount,
    pagination: result?.pagination ?? null,
    isLoading,
    error,
    searchTerm,
    statusFilter,
    setStatusFilter: (value: UserStatusFilter) => { setStatusFilter(value); setCurrentPage(1); },
    currentPage: result?.pagination?.current_page ?? currentPage,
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
  };
}
