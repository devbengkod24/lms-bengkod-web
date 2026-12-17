"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { importStudentsExcel, listUsers, removeUser } from "../services/userService";
import { USER_ROLE_CONFIG } from "../utils/userConfig";
import type { UserPaginationMeta, UserRecord, UserRoleKind, UserStatusFilter } from "../types";

export function useUserList(kind: UserRoleKind) {
  const config = USER_ROLE_CONFIG[kind];
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [pagination, setPagination] = useState<UserPaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<UserStatusFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [userToDelete, setUserToDelete] = useState<{ id: number; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await listUsers(kind, searchTerm, currentPage, 10);
      setUsers(result.items);
      setPagination(result.pagination);
    } catch (err) {
      setError(getApiErrorMessage(err, `Gagal memuat data ${config.label.toLowerCase()}.`));
    } finally {
      setIsLoading(false);
    }
  }, [kind, searchTerm, currentPage, config.label]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    if (statusFilter === "active") return users.filter((u) => u.isActive);
    if (statusFilter === "inactive") return users.filter((u) => !u.isActive);
    return users;
  }, [users, statusFilter]);

  const activeCount = useMemo(() => users.filter((u) => u.isActive).length, [users]);
  const inactiveCount = useMemo(() => users.filter((u) => !u.isActive).length, [users]);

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
      await fetchUsers();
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
      await fetchUsers();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal import data mahasiswa"));
    } finally {
      setIsImporting(false);
    }
  };

  return {
    config,
    users: filteredUsers,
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
    refetch: fetchUsers,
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
