"use client";

import { useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { getClassroomRole, listClassrooms, deleteClassroom } from "../services/classroomService";
import type { Classroom, DeleteModalState } from "../types";
import { classroomAccess } from "../utils/classroomList";

const closedModal: DeleteModalState = { open: false, classroomId: null, classroomName: "" };

export function useClassroomList() {
  const role = Cookies.get("user_role");
  const accessToken = Cookies.get("access_token");
  const [apiRole, setApiRole] = useState("");
  const [kelas, setKelas] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState(closedModal);
  const [searchTerm, setSearchTerm] = useState<string>("");

  // filter
  const [statusFilter, setStatusFilter] = useState("all");
  const [kategoriFilter, setKategoriFilter] = useState("all");
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState<number>();
  const [isMobile, setIsMobile] = useState<boolean>(false);

  const itemsPerPage = isMobile ? 1000 : pageSize;

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  useEffect(() => {
    getClassroomRole().then(setApiRole).catch(() => {
      setError("Gagal memuat peran pengguna");
      setLoading(false);
    });
  }, []);

  const fetchData = useCallback(async () => {
    if (!apiRole) return;
    try {
      const result = await listClassrooms({
        role: apiRole, searchTerm, currentPage, itemsPerPage, statusFilter, kategoriFilter, isMobile,
      });
      setKelas(result.rows);
      setTotalPages(result.totalPages);
      setTotal(result.total);
      setError(null);
      setLoading(false);
    } catch {
      setError("Gagal mengambil data kelas");
      setLoading(false);
    }
  }, [apiRole, searchTerm, currentPage, itemsPerPage, statusFilter, kategoriFilter, isMobile]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 650);
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData, accessToken]);

  function onDelete(classroom: Classroom) {
    if (classroom.student_count === 0) {
      setDeleteModal({ open: true, classroomId: classroom.id, classroomName: classroom.name });
    }
  }

  const closeDeleteModal = () => setDeleteModal(closedModal);

  async function handleDeleteKelas() {
    if (!deleteModal.classroomId) return;
    try {
      await deleteClassroom(deleteModal.classroomId);
      toast.success(`Kelas "${deleteModal.classroomName}" berhasil dihapus.`);
      closeDeleteModal();
      fetchData();
    } catch (error) {
      const { response } = error as { response?: { data?: { meta?: { message?: string }; message?: string } } };
      toast.error(response?.data?.meta?.message || response?.data?.message || "Gagal menghapus kelas.");
      closeDeleteModal();
    }
  }

  return {
    role, kelas, loading, error, isMobile, itemsPerPage, total,
    actions: { ...classroomAccess(role), onDelete },
    filters: { handleSearchChange, statusFilter, setStatusFilter, kategoriFilter, setKategoriFilter, setCurrentPage },
    pagination: { totalPages, currentPage, setCurrentPage, pageSize, setPageSize },
    dialogs: { isTypeModalOpen, setIsTypeModalOpen, deleteModal, closeDeleteModal, handleDeleteKelas },
  };
}
