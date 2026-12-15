import { useEffect, useState, type ChangeEvent } from "react";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { loadCategories, removeCategory } from "../services/classroomCategoryService";
import type { Category, CategoryPage, DeleteTarget } from "../types";

export function useCategoryList() {
  const token = Cookies.get("access_token");
  const role = Cookies.get("user_role");
  const [pendingSearch, setPendingSearch] = useState<string | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [revision, setRevision] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<CategoryPage>();
  const [classroomCategoryData, setRows] = useState<Category[]>();
  const [classroomCategoryToDelete, setTarget] = useState<DeleteTarget | null>(null);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPendingSearch(event.target.value);
  };

  useEffect(() => {
    if (pendingSearch === null) return;
    const timeout = setTimeout(() => {
      setDebouncedSearch(pendingSearch);
      setPendingSearch(null);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timeout);
  }, [pendingSearch]);

  useEffect(() => {
    if (!token || (role !== "admin" && role !== "superadmin") || pendingSearch !== null) return;
    let active = true;

    loadCategories(debouncedSearch, currentPage)
      .then(result => {
        if (!active) return;
        const lastPage = result.pagination?.total_pages;
        if (lastPage !== undefined && currentPage > Math.max(1, lastPage)) {
          // Deleting the last row on a page can reduce the number of pages.
          setCurrentPage(Math.max(1, lastPage));
          return;
        }
        setRows(result.rows);
        setPagination(result.pagination);
      })
      .catch(() => {
        // Preserve the existing rows when refreshing fails.
      });

    return () => { active = false; };
  }, [role, token, pendingSearch, debouncedSearch, currentPage, revision]);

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
    classroomCategoryData, currentPage, pagination, setCurrentPage, handleSearchChange,
    classroomCategoryToDelete, openDeleteModal, closeDeleteModal, confirmDelete,
  };
}
