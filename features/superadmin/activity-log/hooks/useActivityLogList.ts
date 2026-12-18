"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import {
  listActivityLogs,
  removeActivityLog,
  removeActivityLogsBulk,
} from "../services/activityLogService";
import type { ActivityLogItem, ActivityLogPaginationMeta } from "../types";

export function useActivityLogList() {
  const [logs, setLogs] = useState<ActivityLogItem[]>([]);
  const [pagination, setPagination] = useState<ActivityLogPaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [logToDelete, setLogToDelete] = useState<ActivityLogItem | null>(null);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await listActivityLogs(searchTerm, currentPage, 10);
      setLogs(result.items);
      setPagination(result.pagination);
      setSelectedIds([]);
    } catch (err) {
      setError(getApiErrorMessage(err, "Gagal memuat data log aktivitas."));
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, currentPage]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    if (logs.length > 0 && selectedIds.length === logs.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(logs.map((l) => l.id));
    }
  };

  const confirmDeleteSingle = async () => {
    if (!logToDelete) return;
    setIsDeleting(true);
    try {
      const res = await removeActivityLog(logToDelete.id);
      toast.success(getApiSuccessMessage(res, "Berhasil menghapus log aktivitas"));
      setLogToDelete(null);
      await fetchLogs();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal menghapus log aktivitas"));
    } finally {
      setIsDeleting(false);
    }
  };

  const openBulkDelete = () => {
    if (selectedIds.length === 0) {
      toast.info("Pilih minimal satu log aktivitas yang ingin dihapus");
      return;
    }
    setIsBulkDeleteOpen(true);
  };

  const confirmDeleteBulk = async () => {
    if (selectedIds.length === 0) return;
    setIsDeleting(true);
    try {
      await removeActivityLogsBulk(selectedIds);
      toast.success(`Berhasil menghapus ${selectedIds.length} log aktivitas`);
      setIsBulkDeleteOpen(false);
      await fetchLogs();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal menghapus beberapa log aktivitas"));
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    logs,
    pagination,
    isLoading,
    error,
    searchTerm,
    currentPage,
    setCurrentPage,
    handleSearchChange,
    selectedIds,
    toggleSelect,
    toggleSelectAll,
    refetch: fetchLogs,
    logToDelete,
    isBulkDeleteOpen,
    isDeleting,
    openDeleteSingle: setLogToDelete,
    closeDeleteSingle: () => {
      if (!isDeleting) setLogToDelete(null);
    },
    confirmDeleteSingle,
    openBulkDelete,
    closeBulkDelete: () => {
      if (!isDeleting) setIsBulkDeleteOpen(false);
    },
    confirmDeleteBulk,
  };
}
