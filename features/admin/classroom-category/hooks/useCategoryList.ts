import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { loadCategories, removeCategory } from "../services/classroomCategoryService";
import type { Category, CategoryPage, DeleteTarget } from "../types";

export function useCategoryList() {
  const token = Cookies.get("access_token");
  const role = Cookies.get("user_role");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<CategoryPage>();
  const [classroomCategoryData, setRows] = useState<Category[]>();
  const [classroomCategoryToDelete, setTarget] = useState<DeleteTarget | null>(null);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setCurrentPage(1);
  };

  const fetchData = useCallback(async () => {
    if (!token) throw new Error("Access token not found");
    if (role !== "admin" && role !== "superadmin") return;
    try {
      const result = await loadCategories();
      setRows(result.rows);
      if (result.pagination) setPagination(result.pagination);
    } catch {
      // Preserve the existing rows when refreshing fails.
    }
  }, [role, token]);

  // The existing endpoint takes no search or page arguments.
  useEffect(() => {
    void fetchData();
  }, [fetchData, searchTerm, currentPage]);

  const openDeleteModal = (id: number, title: string) => setTarget({ id, title });
  const closeDeleteModal = () => setTarget(null);

  const confirmDelete = async () => {
    if (!classroomCategoryToDelete) return;
    closeDeleteModal();
    try {
      const message = await removeCategory(classroomCategoryToDelete.id);
      toast.success(message);
      void fetchData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menghapus kategori kelas"));
    }
  };

  return {
    classroomCategoryData, currentPage, pagination, setCurrentPage, handleSearchChange,
    classroomCategoryToDelete, openDeleteModal, closeDeleteModal, confirmDelete,
  };
}
