import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { loadPathCategories, removePathCategory } from "../services/pathCategoryService";
import { loadErrorKind } from "../utils/loadError";
import type { DeleteTarget, LoadErrorKind, PathCategory } from "../types";

const pageSize = 10;
const searchDelay = 300;

export function usePathCategoryList() {
  const accessToken = Cookies.get("access_token");

  const [searchTerm, setSearchTerm] = useState("");
  const [query, setQuery] = useState("");
  const latestRequest = useRef(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [categoryData, setCategoryData] = useState<PathCategory[]>();
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<LoadErrorKind | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  useEffect(() => {
    if (searchTerm === query) return;
    const timeout = setTimeout(() => {
      setQuery(searchTerm);
      setCurrentPage(1);
    }, searchDelay);
    return () => clearTimeout(timeout);
  }, [searchTerm, query]);

  const fetchData = useCallback(async () => {
    if (!accessToken) return;
    const request = ++latestRequest.current;
    const isLatest = () => request === latestRequest.current;
    try {
      setIsLoading(true);
      const result = await loadPathCategories(currentPage, query, pageSize);
      if (!isLatest()) return;
      if (result) {
        setCategoryData(result.rows);
        setTotalPages(result.totalPages);
        setTotal(result.total);
      }
      setLoadError(result ? null : "other");
    } catch (error) {
      if (isLatest()) setLoadError(loadErrorKind(error));
    } finally {
      if (isLatest()) setIsLoading(false);
    }
  }, [accessToken, currentPage, query]);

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
    categoryData, isLoading, loadError, retry: fetchData, currentPage, setCurrentPage, totalPages, total,
    pageSize, searchTerm, searching: query.trim() !== "", handleSearchChange, deleteTarget, openDeleteModal, closeDeleteModal, confirmDelete,
  };
}
