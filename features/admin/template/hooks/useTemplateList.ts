"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { listTemplates, removeTemplate } from "../services/templateService";
import type { TemplateFilter, TemplateItem, TemplatePaginationMeta } from "../types";

export function useTemplateList() {
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [pagination, setPagination] = useState<TemplatePaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<TemplateFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<TemplateItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 350);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchTemplates = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await listTemplates(debouncedSearch, categoryFilter, currentPage, 10);
      setTemplates(res.items);
      setPagination(res.pagination);
    } catch (err) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 404) {
        setTemplates([]);
        setPagination({ total: 0, current_page: 1, last_page: 1, per_page: 10 });
      } else {
        setError(getApiErrorMessage(err, "Gagal memuat data template."));
      }
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, categoryFilter, currentPage]);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleFilterChange = (filter: TemplateFilter) => {
    setCategoryFilter(filter);
    setCurrentPage(1);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      const res = await removeTemplate(itemToDelete.id);
      toast.success(
        getApiSuccessMessage(res, `Berhasil menghapus template ${itemToDelete.name}`),
      );
      setItemToDelete(null);
      await fetchTemplates();
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, `Gagal menghapus template ${itemToDelete.name}`),
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    templates,
    pagination,
    isLoading,
    error,
    searchTerm,
    categoryFilter,
    currentPage,
    setCurrentPage,
    handleSearchChange,
    handleFilterChange,
    refetch: fetchTemplates,
    isCreateOpen,
    setIsCreateOpen,
    itemToDelete,
    isDeleting,
    openDeleteModal: setItemToDelete,
    closeDeleteModal: () => {
      if (!isDeleting) setItemToDelete(null);
    },
    confirmDelete,
  };
}
