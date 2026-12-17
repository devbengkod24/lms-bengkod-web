import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { loadPathCategories, removePathCategory } from "../services/pathCategoryService";
import { loadErrorKind } from "../utils/loadError";
import type { DeleteTarget, LoadErrorKind, PathCategory } from "../types";

export function usePathCategoryList() {
  const accessToken = Cookies.get("access_token");

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pageSize, setPageSize] = useState<number>(10);
  const [categoryData, setCategoryData] = useState<PathCategory[]>();
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<LoadErrorKind | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setCurrentPage(1);
  };

  const fetchData = useCallback(async () => {
    if (!accessToken) return;
    try {
      setIsLoading(true);
      const result = await loadPathCategories(currentPage, searchTerm, pageSize);
      if (result) {
        setCategoryData(result.rows);
        setTotalPages(result.totalPages);
      }
      setLoadError(result ? null : "other");
    } catch (error) {
      setLoadError(loadErrorKind(error));
    } finally {
      setIsLoading(false);
    }
  }, [accessToken, currentPage, searchTerm, pageSize]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openDeleteModal = (id: number, title: string) => setDeleteTarget({ id, title });
  const closeDeleteModal = () => setDeleteTarget(null);

  const handleDelete = async (id: number) => {
    try {
      toast.success(await removePathCategory(id));
      fetchData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menghapus kategori learning path"));
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    handleDelete(deleteTarget.id);
    closeDeleteModal();
  };

  return {
    categoryData, isLoading, loadError, retry: fetchData, currentPage, setCurrentPage, totalPages, pageSize,
    setPageSize, searchTerm, handleSearchChange, deleteTarget, openDeleteModal, closeDeleteModal, confirmDelete,
  };
}
