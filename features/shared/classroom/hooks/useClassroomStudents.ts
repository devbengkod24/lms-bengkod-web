"use client";

import { useState } from "react";
import { Student } from "@/app/interface/DetailSesi";
import { toast } from "react-toastify";
import { getApiMessage, getErrorMessage, TOAST_OPTS } from "../utils/classroomMessages";
import {
  addStudentClassroom, deleteFinalScore, deleteStudentClassroom, exportGradesAndAttendance,
  postFinalScore, updateStudentClassroom, searchClassroomStudents,
} from "../services/classroomDetailService";
import type { ActionContext } from "../types/classroomDetail";

export function useClassroomStudents({
  kelas, role_user, access, fetchClassrooms, setSearchTerm,
}: ActionContext & { setSearchTerm: (term: string) => void }) {
  const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false);
  const [isDeleteStudentModalOpen, setIsDeleteStudentModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<{ student: Student; classroomId: number } | null>(null);
  const [isMoveStudentModalOpen, setIsMoveStudentModalOpen] = useState(false);
  const [studentToMove, setStudentToMove] = useState<{ student: Student; classroomId: number } | null>(null);
  const [classroomList, setClassroomList] = useState<{ id: number; name: string }[]>([]);
  const [selectedClassroomId, setSelectedClassroomId] = useState<number | null>(null);
  const [searchStudentTerm, setSearchStudentTerm] = useState("");
  const [studentSearchResults, setStudentSearchResults] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const handleScoreConfirmation = async (classroomId: number, studentId: number, savedScore: number | null) => {
    try {
      const response = savedScore
        ? await deleteFinalScore(classroomId, studentId, role_user)
        : await postFinalScore(classroomId, studentId, role_user, access);
      fetchClassrooms();
      toast.success(getApiMessage(response, "Data berhasil diperbarui"), TOAST_OPTS);
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal memperbarui data"), TOAST_OPTS);
    }
  };

  const handleConfirmDeleteStudent = async () => {
    if (!studentToDelete) return;
    try {
      const response = await deleteStudentClassroom(studentToDelete.classroomId, studentToDelete.student.id);
      toast.success(getApiMessage(response, "Mahasiswa berhasil dihapus dari kelas"), TOAST_OPTS);
      fetchClassrooms();
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal menghapus mahasiswa"), TOAST_OPTS);
    }
    setIsDeleteStudentModalOpen(false);
    setStudentToDelete(null);
  };

  const handleConfirmMoveStudent = async () => {
    if (!studentToMove || !selectedClassroomId) return;
    try {
      const response = await updateStudentClassroom(studentToMove.classroomId, studentToMove.student.id, selectedClassroomId);
      toast.success(getApiMessage(response, "Mahasiswa berhasil dipindahkan"), TOAST_OPTS);
      fetchClassrooms();
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal memindahkan mahasiswa"), TOAST_OPTS);
    }
    setIsMoveStudentModalOpen(false);
    setStudentToMove(null);
    setSelectedClassroomId(null);
    setSearchTerm("");
  };

  const handleAddStudentToClassroom = async () => {
    if (!selectedStudent || !kelas[0]) return;
    try {
      const response = await addStudentClassroom(kelas[0].classroom.id, selectedStudent.id);
      toast.success(getApiMessage(response, "Mahasiswa berhasil ditambahkan"), TOAST_OPTS);
      fetchClassrooms();
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal menambahkan mahasiswa"), TOAST_OPTS);
    }
    setIsAddStudentModalOpen(false);
    setSelectedStudent(null);
    setSearchStudentTerm("");
  };

  const handleSearchStudentChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchStudentTerm(e.target.value);
    setSelectedStudent(null);
    const term = e.target.value.trim();
    if (term.length < 3) {
      setStudentSearchResults([]);
      return;
    }

    try {
      setStudentSearchResults(await searchClassroomStudents(term));
    } catch (error) {
      setStudentSearchResults([]);
    }
  };

  const handleDownloadRecap = async (date: string, classroomId: number, name: string) => {
    try {
      const response = await exportGradesAndAttendance(classroomId);
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${date}_${name}_Nilai dan Kehadiran.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch {
      // Keep the existing silent failure for downloads.
    }
  };

  return {
    isAddStudentModalOpen, setIsAddStudentModalOpen, isDeleteStudentModalOpen, setIsDeleteStudentModalOpen,
    studentToDelete, setStudentToDelete, isMoveStudentModalOpen, setIsMoveStudentModalOpen,
    studentToMove, setStudentToMove, classroomList, setClassroomList, selectedClassroomId,
    setSelectedClassroomId, searchStudentTerm, setSearchStudentTerm, studentSearchResults,
    setStudentSearchResults, selectedStudent, setSelectedStudent, handleScoreConfirmation,
    handleConfirmDeleteStudent, handleConfirmMoveStudent, handleAddStudentToClassroom,
    handleSearchStudentChange, handleDownloadRecap,
  };
}
