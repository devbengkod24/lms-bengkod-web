"use client";

import { useState } from "react";
import { ClassInformation, Presence, Assistant } from "@/app/interface/Kelas";
import { toast } from "react-toastify";
import { getApiMessage, getErrorMessage, TOAST_OPTS } from "../utils/classroomMessages";
import {
  deleteAssignmentAdmin, deleteAssignmentAssistant, addPresence, deletePresence, updatePresence,
  deleteAssistant, postAssistant, deleteInformation, postInformation, updateInformation,
} from "../services/classroomDetailService";
import type { ActionContext } from "../types/classroomDetail";

export function useClassroomActivities({ kelas, role_user, access, fetchClassrooms }: ActionContext) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"edit" | "create" | null>(null);
  const [selectedMeeting, setSelectedMeeting] = useState<Presence | null>(null);
  const [selectedInformation, setSelectedInformation] = useState<ClassInformation | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteAction, setDeleteAction] = useState<(() => Promise<void>) | null>(null);

  const handleOpenModal = (mode: "edit" | "create", presence?: Presence) => {
    setModalMode(mode);
    if (mode === "edit" && presence) setSelectedMeeting(presence);
    setIsModalOpen(true);
  };
  const handleCloseModal = () => {
    setModalMode(null);
    setSelectedMeeting(null);
    setIsModalOpen(false);
  };

  const handleSaveMeeting = async (updatedMeeting: Presence) => {
    const presences = kelas.flatMap((item) => item.presences);
    const duplicate = presences.find((p) => p.presence_date === updatedMeeting.presence_date && p.id !== updatedMeeting.id);
    if (duplicate) { toast.error(`Tanggal digunakan pada pertemuan week ${duplicate.week}`, TOAST_OPTS); return; }
    try {
      const response = await updatePresence(updatedMeeting.id, updatedMeeting.presence_date, role_user);
      handleCloseModal();
      fetchClassrooms();
      toast.success(getApiMessage(response, "Tanggal berhasil dirubah"), TOAST_OPTS);
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Tanggal gagal dirubah"), TOAST_OPTS);
    }
  };

  const handleAddPresence = async (classroomId: number, date: string) => {
    const presences = kelas.flatMap((item) => item.presences);
    const duplicate = presences.find((p) => p.presence_date === date);
    if (duplicate) { toast.error(`Tanggal digunakan pada pertemuan week ${duplicate.week}`, TOAST_OPTS); return; }
    try {
      const response = await addPresence(classroomId, date, role_user);
      handleCloseModal();
      fetchClassrooms();
      toast.success(getApiMessage(response, "Tanggal berhasil ditambah"), TOAST_OPTS);
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Tanggal gagal ditambah"), TOAST_OPTS);
    }
  };

  const handleDeletePresence = async (presenceId: string) => {
    try {
      const response = await deletePresence(presenceId, role_user);
      toast.success(getApiMessage(response, "Pertemuan berhasil dihapus"), TOAST_OPTS);
      fetchClassrooms();
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal menghapus pertemuan"), TOAST_OPTS);
    }
  };

  const handleOpenDeleteModal = (fn: () => Promise<void>) => {
    setDeleteAction(() => fn);
    setIsDeleteModalOpen(true);
  };
  const handleConfirmDelete = async () => {
    if (!deleteAction) return;
    await deleteAction();
    setIsDeleteModalOpen(false);
    setDeleteAction(null);
  };

  const handleOpenModalInfo = (information?: ClassInformation) => {
    setSelectedInformation(information ?? { title: "", description: "", id: null });
    setIsModalOpen(true);
  };
  const handleCloseModalInfo = () => {
    setIsModalOpen(false);
    setSelectedInformation(null);
  };
  const handleSaveInfo = async (info: ClassInformation, classroomId: number) => {
    try {
      const response = await postInformation(classroomId, info.title, info.description, role_user);
      handleCloseModalInfo();
      fetchClassrooms();
      toast.success(getApiMessage(response, "Informasi berhasil ditambahkan"), TOAST_OPTS);
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal menambahkan informasi"), TOAST_OPTS);
    }
  };
  const handleUpdateInfo = async (info: ClassInformation, classroomId: number, infoId: number) => {
    try {
      const response = await updateInformation(classroomId, infoId, info.title, info.description, access, role_user);
      handleCloseModalInfo();
      fetchClassrooms();
      toast.success(getApiMessage(response, "Informasi berhasil diperbarui"), TOAST_OPTS);
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal memperbarui informasi"), TOAST_OPTS);
    }
  };
  const handleDeleteInfo = async (classroomId: number, infoId: number) => {
    try {
      const response = await deleteInformation(classroomId, infoId, role_user);
      toast.success(getApiMessage(response, "Berhasil menghapus Informasi"), TOAST_OPTS);
      fetchClassrooms();
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal menghapus Informasi"), TOAST_OPTS);
    }
  };

  const handleSaveAssist = async (postedUser: Assistant, classroomId: number) => {
    if (!postedUser.id) { toast.error("Gagal menyimpan, assistant ID tidak valid", TOAST_OPTS); return; }
    try {
      const response = await postAssistant(classroomId, postedUser.id.toString());
      toast.success(getApiMessage(response, "Asisten berhasil ditambahkan"), TOAST_OPTS);
      fetchClassrooms();
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal menambahkan Asisten"), TOAST_OPTS);
    }
  };
  const handleDeleteAssist = async (classroomId: number, assistantId: string) => {
    try {
      const response = await deleteAssistant(classroomId, assistantId);
      toast.success(getApiMessage(response, "Asisten berhasil dihapus"), TOAST_OPTS);
      fetchClassrooms();
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal menghapus Asisten"), TOAST_OPTS);
    }
  };

  const handleDeleteAssignment = async (classroomId: number, assignmentId: string) => {
    try {
      const effectiveRole = role_user === "superadmin" ? "admin" : role_user;
      const response = effectiveRole === "admin"
        ? await deleteAssignmentAdmin(classroomId.toString(), assignmentId)
        : await deleteAssignmentAssistant(classroomId.toString(), assignmentId);
      toast.success(getApiMessage(response, "Tugas berhasil dihapus"), TOAST_OPTS);
      fetchClassrooms();
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal menghapus tugas"), TOAST_OPTS);
    }
  };

  return {
    isModalOpen, modalMode, selectedMeeting, handleOpenModal, handleCloseModal, handleSaveMeeting,
    handleAddPresence, handleDeletePresence, selectedInformation, handleOpenModalInfo,
    handleCloseModalInfo, handleSaveInfo, handleUpdateInfo, handleDeleteInfo, isDeleteModalOpen,
    setIsDeleteModalOpen, deleteAction, handleOpenDeleteModal, handleConfirmDelete, handleSaveAssist,
    handleDeleteAssist, handleDeleteAssignment,
  };
}
