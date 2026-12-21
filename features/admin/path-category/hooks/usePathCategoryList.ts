import { useEffect, useState, type ChangeEvent } from "react";
import { useTableQuery } from "@/features/shared/hooks/useTableQuery";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { loadPathCategories, removePathCategory } from "../services/pathCategoryService";
import { loadErrorKind } from "../utils/loadError";
import type { DeleteTarget, LoadErrorKind, PathCategory } from "../types";

const pageSize = 10;

export function usePathCategoryList() {
  const accessToken = Cookies.get("access_token");

  const {
    search: query, searchInput: searchTerm, setSearchInput, isSearching,
    page: currentPage, setPage: setCurrentPage, replacePage, querySuffix,
  } = useTableQuery();
  const [revision, setRevision] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [categoryData, setCategoryData] = useState<PathCategory[]>();
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<LoadErrorKind | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchInput(event.target.value);
  };

  const retry = () => setRevision(value => value + 1);

  useEffect(() => {
    if (!accessToken || isSearching) return;
    let active = true;
    setIsLoading(true);

    loadPathCategories(currentPage, query, pageSize)
      .then(result => {
        if (!active) return;
        if (result) {
          const lastPage = Math.max(1, result.totalPages);
          if (currentPage > lastPage) {
            replacePage(lastPage);
            return;
          }
          setCategoryData(result.rows);
          setTotalPages(result.totalPages);
          setTotal(result.total);
        }
        setLoadError(result ? null : "other");
      })
      .catch(error => {
        if (active) setLoadError(loadErrorKind(error));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => { active = false; };
  }, [accessToken, currentPage, query, isSearching, replacePage, revision]);

  const openDeleteModal = (id: number, title: string) => setDeleteTarget({ id, title });
  const closeDeleteModal = () => setDeleteTarget(null);

  const handleDelete = async (id: number) => {
    try {
      toast.success(await removePathCategory(id));
      retry();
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
    categoryData, isLoading, loadError, retry, querySuffix, currentPage, setCurrentPage, totalPages, total,
    pageSize, searchTerm, searching: query.trim() !== "", handleSearchChange, deleteTarget, openDeleteModal, closeDeleteModal, confirmDelete,
  };
}
