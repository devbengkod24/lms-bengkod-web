"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import type { Classroom } from "@/features/shared/classroom";
import { deleteClassroom } from "../services/classroomService";
import type { DeleteModalState } from "../types/classroomList";

const closedModal: DeleteModalState = { open: false, classroomId: null, classroomName: "" };

export function useClassroomDialogs(refresh: () => Promise<void>) {
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState(closedModal);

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
      refresh();
    } catch (error) {
      const { response } = error as { response?: { data?: { meta?: { message?: string }; message?: string } } };
      toast.error(response?.data?.meta?.message || response?.data?.message || "Gagal menghapus kelas.");
      closeDeleteModal();
    }
  }

  return {
    onDelete,
    dialogs: { isTypeModalOpen, setIsTypeModalOpen, deleteModal, closeDeleteModal, handleDeleteKelas },
  };
}
