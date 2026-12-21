"use client";

import type { ClassroomDetailModel } from "../../hooks/useClassroomDetail";
import DeleteConfirmModal from "./modals/DeleteConfirmModal";
import MoveStudentModal from "./modals/MoveStudentModal";
import AddStudentModal from "./modals/AddStudentModal";
import { ToastContainer } from "@/features/shared/toast";

export function ClassroomDialogs({ model }: { model: ClassroomDetailModel }) {
  const {
    role_user, kelas, searchTerm, setSearchTerm, isDeleteModalOpen, setIsDeleteModalOpen,
    handleConfirmDelete, isAddStudentModalOpen, setIsAddStudentModalOpen, isDeleteStudentModalOpen,
    setIsDeleteStudentModalOpen, studentToDelete, setStudentToDelete, isMoveStudentModalOpen,
    setIsMoveStudentModalOpen, studentToMove, setStudentToMove, classroomList, setClassroomList,
    selectedClassroomId, setSelectedClassroomId, searchStudentTerm, setSearchStudentTerm,
    studentSearchResults, selectedStudent, setSelectedStudent, handleConfirmDeleteStudent,
    handleConfirmMoveStudent, handleAddStudentToClassroom, handleSearchStudentChange,
  } = model;
  return (
    <>
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
        }}
        onConfirm={handleConfirmDelete}
      />

      <DeleteConfirmModal
        isOpen={isDeleteStudentModalOpen}
        title="Konfirmasi Hapus Mahasiswa"
        message={`Apakah Anda yakin ingin menghapus mahasiswa ${studentToDelete?.student.name} dari kelas?`}
        onClose={() => {
          setIsDeleteStudentModalOpen(false);
          setStudentToDelete(null);
        }}
        onConfirm={handleConfirmDeleteStudent}
      />

      <MoveStudentModal
        isOpen={isMoveStudentModalOpen}
        onClose={() => {
          setIsMoveStudentModalOpen(false);
          setStudentToMove(null);
          setSelectedClassroomId(null);
        }}
        studentToMove={studentToMove}
        selectedClassroomId={selectedClassroomId}
        setSelectedClassroomId={setSelectedClassroomId}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        classroomList={classroomList}
        setClassroomList={setClassroomList}
        role_user={role_user}
        onConfirm={handleConfirmMoveStudent}
      />

      <AddStudentModal
        isOpen={isAddStudentModalOpen}
        onClose={() => setIsAddStudentModalOpen(false)}
        searchStudentTerm={searchStudentTerm}
        setSearchStudentTerm={setSearchStudentTerm}
        studentSearchResults={studentSearchResults}
        selectedStudent={selectedStudent}
        setSelectedStudent={setSelectedStudent}
        onSearchChange={handleSearchStudentChange}
        onAdd={handleAddStudentToClassroom}
      />

      <ToastContainer />
    </>
  );
}
