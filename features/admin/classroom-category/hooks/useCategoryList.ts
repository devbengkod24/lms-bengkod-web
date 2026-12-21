import { useEffect, useState, type ChangeEvent } from "react";
import { useTableQuery } from "@/features/shared/hooks/useTableQuery";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { loadCategories, removeCategory } from "../services/classroomCategoryService";
import type { Category, CategoryPage, DeleteTarget } from "../types";

export function useCategoryList() {
  const token = Cookies.get("access_token");
  const role = Cookies.get("user_role");
  const { search, page: currentPage, setPage: setCurrentPage, replacePage,
    searchInput, setSearchInput, isSearching, querySuffix } = useTableQuery();
  const [revision, setRevision] = useState(0);
  const [pagination, setPagination] = useState<CategoryPage>();
  const [classroomCategoryData, setRows] = useState<Category[]>();
  const [classroomCategoryToDelete, setTarget] = useState<DeleteTarget | null>(null);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchInput(event.target.value);
  };

  useEffect(() => {
    if (!token || (role !== "admin" && role !== "superadmin") || isSearching) return;
    let active = true;

    loadCategories(search, currentPage)
      .then(result => {
        if (!active) return;
        const lastPage = result.pagination?.total_pages;
        if (lastPage !== undefined && currentPage > Math.max(1, lastPage)) {
          // Deleting the last row on a page can reduce the number of pages.
          replacePage(Math.max(1, lastPage));
          return;
        }
        setRows(result.rows);
        setPagination(result.pagination);
      })
      .catch(() => {
        // Preserve the existing rows when refreshing fails.
      });

    return () => { active = false; };
  }, [role, token, isSearching, search, currentPage, revision, replacePage]);

  const openDeleteModal = (id: number, title: string) => setTarget({ id, title });
  const closeDeleteModal = () => setTarget(null);

  const confirmDelete = async () => {
    if (!classroomCategoryToDelete) return;
    closeDeleteModal();
    try {
      const message = await removeCategory(classroomCategoryToDelete.id);
      toast.success(message);
      setRevision(value => value + 1);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menghapus kategori kelas"));
    }
  };

  return {
    classroomCategoryData, currentPage, pagination, setCurrentPage, handleSearchChange, searchInput, querySuffix,
    classroomCategoryToDelete, openDeleteModal, closeDeleteModal, confirmDelete,
  };
}
