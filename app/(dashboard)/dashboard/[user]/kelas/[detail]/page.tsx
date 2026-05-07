"use client";
import React from "react";
import { usePathname } from "next/navigation";
import Cookies from "js-cookie";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import SkeletonDetailKelas from "@/app/component/skleton/SkeletonDetailKelas";

import ClassHeader from "./ClassHeader";
import AssistantCard from "./AssistantCard";
import CourseCard from "./CourseCard";
import SectionTabs from "./SectionTabs";
import PertemuanSection from "./_components/sections/PertemuanSection";
import InformasiSection from "./_components/sections/InformasiSection";
import DeleteConfirmModal from "./_components/modals/DeleteConfirmModal";
import MahasiswaSection from "./_components/sections/MahasiswaSection";
import ClassroomAssignment from "./_components/ClasroomAssignment";
import TugasSection from "./_components/sections/TugasSection";
import MoveStudentModal from "./_components/modals/MoveStudentModal";
import AddStudentModal from "./_components/modals/AddStudentModal";

import { useClassroom } from "./hooks/useClassroom";

const SECTIONS = [
  { id: "pertemuan", label: "Pertemuan" },
  { id: "mahasiswa", label: "Mahasiswa" },
  { id: "tugas", label: "Tugas" },
  { id: "informasi", label: "Informasi" },
];

export default function DashboardDetailKelasPage() {
  const url = usePathname();
  const parts = url.split("/");
  const classroomId = parts[4];

  let role_user = Cookies.get("user_role");
  const access = Cookies.get("access_token");
  if (role_user === "superadmin") role_user = "admin";

  const {
    kelas,
    tugas,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    currentPage,
    setCurrentPage,
    currentPageInfo,
    setCurrentPageInfo,
    totalPages,
    activeSection,
    setActiveSection,
    isMobile,
    today,
    isModalOpen,
    modalMode,
    selectedMeeting,
    handleOpenModal,
    handleCloseModal,
    handleSaveMeeting,
    handleAddPresence,
    handleDeletePresence,
    chartOptions,
    selectedInformation,
    handleOpenModalInfo,
    handleCloseModalInfo,
    handleSaveInfo,
    handleUpdateInfo,
    handleDeleteInfo,
    currentDataInfo,
    totalPagesInfo,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    handleOpenDeleteModal,
    handleConfirmDelete,
    handleSaveAssist,
    handleDeleteAssist,
    isAddStudentModalOpen,
    setIsAddStudentModalOpen,
    isDeleteStudentModalOpen,
    setIsDeleteStudentModalOpen,
    studentToDelete,
    setStudentToDelete,
    isMoveStudentModalOpen,
    setIsMoveStudentModalOpen,
    studentToMove,
    setStudentToMove,
    classroomList,
    setClassroomList,
    selectedClassroomId,
    setSelectedClassroomId,
    searchStudentTerm,
    setSearchStudentTerm,
    studentSearchResults,
    selectedStudent,
    setSelectedStudent,
    handleScoreConfirmation,
    handleConfirmDeleteStudent,
    handleConfirmMoveStudent,
    handleAddStudentToClassroom,
    handleSearchStudentChange,
    handleDownloadRecap,
    fetchClassrooms,
  } = useClassroom({ classroomId, role_user, access });

  if (loading) return <SkeletonDetailKelas />;
  if (error) return <p>Kelas Tidak ditemukan</p>;

  return (
    <>
      {kelas.map((kelasItem, index) => (
        <div key={index}>
          <ClassHeader
            kelasItem={kelasItem}
            today={""}
            onDownloadRecap={function (
              today: string,
              id: number,
              name: string,
            ): Promise<void> {
              throw new Error("Function not implemented.");
            }}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <AssistantCard
              assistants={kelasItem.assistants}
              role_user={role_user}
              classroomId={kelasItem.classroom.id}
              onAdd={(assistant?: any) => handleOpenModalInfo()}
              onDelete={handleDeleteAssist}
            />
            <CourseCard courses={kelasItem.courses} />
          </div>

          <div className="p-4 lg:p-6 gap-x-4 gap-y-6 mt-2 border rounded-[8px] flex flex-col gap-2">
            <SectionTabs
              sections={SECTIONS}
              activeSection={activeSection}
              onSectionChange={setActiveSection}
            />

            <article className="mt-4 mx-auto w-full">
              <section
                id="group-content"
                className="px-2 lg:px-4 py-4 w-full bg-slate-50 rounded-b-lg rounded-tr-lg"
              >
                {activeSection === "pertemuan" && (
                  <PertemuanSection
                    kelasItem={kelasItem}
                    presences={kelasItem.presences}
                    chartOptions={chartOptions}
                    role_user={role_user}
                    isMobile={isMobile}
                    isModalOpen={isModalOpen}
                    modalMode={modalMode}
                    selectedMeeting={selectedMeeting}
                    onOpenModal={handleOpenModal}
                    onCloseModal={handleCloseModal}
                    onSaveMeeting={handleSaveMeeting}
                    onAddPresence={handleAddPresence}
                    onOpenDeleteModal={handleOpenDeleteModal}
                    onDeletePresence={handleDeletePresence}
                  />
                )}

                {activeSection === "mahasiswa" && (
                  <MahasiswaSection
                    kelasItem={kelasItem}
                    role_user={role_user}
                    isMobile={isMobile}
                    today={today}
                    onDownloadRecap={handleDownloadRecap}
                    onScoreConfirmation={handleScoreConfirmation}
                    onOpenDeleteStudentModal={(student) =>
                      setStudentToDelete({
                        student,
                        classroomId: kelasItem.classroom.id,
                      })
                    }
                    onOpenMoveStudentModal={(student) => {
                      setStudentToMove({
                        student,
                        classroomId: kelasItem.classroom.id,
                      });
                      setIsMoveStudentModalOpen(true);
                    }}
                    onOpenAddStudentModal={() => setIsAddStudentModalOpen(true)}
                  />
                )}

                {activeSection === "tugas" && (
                  <TugasSection
                    tugas={tugas}
                    kelasItem={kelasItem}
                    isMobile={isMobile}
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    totalPages={totalPages}
                    onOpenDeleteModal={handleOpenDeleteModal}
                    fetchClassrooms={fetchClassrooms}
                    role_user={role_user}
                    deleteAssignment={function (
                      classroomId: number,
                      assignmentId: string,
                      role_user: string,
                    ): Promise<void> {
                      throw new Error("Function not implemented.");
                    }}
                  />
                )}

                {activeSection === "informasi" && (
                  <InformasiSection
                    classroomId={kelasItem.classroom.id}
                    currentDataInfo={currentDataInfo}
                    totalPagesInfo={totalPagesInfo}
                    currentPageInfo={currentPageInfo}
                    setCurrentPageInfo={setCurrentPageInfo}
                    isModalOpen={isModalOpen}
                    selectedInformation={selectedInformation}
                    onOpenModalInfo={handleOpenModalInfo}
                    onCloseModalInfo={handleCloseModalInfo}
                    onSaveInfo={handleSaveInfo}
                    onUpdateInfo={handleUpdateInfo}
                    onOpenDeleteModal={handleOpenDeleteModal}
                    onDeleteInfo={handleDeleteInfo}
                    onSearchChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                  />
                )}
              </section>
            </article>
          </div>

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
        </div>
      ))}
    </>
  );
}
