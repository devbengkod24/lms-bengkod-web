"use client";

import type { ClassroomDetailModel } from "../../hooks/useClassroomDetail";
import PertemuanSection from "./sections/PertemuanSection";
import InformasiSection from "./sections/InformasiSection";
import MahasiswaSection from "./sections/MahasiswaSection";
import TugasSection from "./sections/TugasSection";
import PenilaianModulSection from "./sections/PenilaianModulSection";
import { SECTIONS } from "./PremiumTabs";

interface Props {
  model: ClassroomDetailModel;
  kelasItem: ClassroomDetailModel["kelas"][number];
}

export function teachingTabs({ model, kelasItem }: Props) {
  const taskCount = model.role_user === "lecture" ? model.assignmentTotal : model.tugas.length;
  return SECTIONS.filter(section => !section.roles || section.roles.includes(model.role_user ?? ""))
    .map(section => ({
      ...section,
      count: section.id === "mahasiswa" ? kelasItem.students.length : section.id === "tugas" ? taskCount : undefined,
    }));
}

export function PremiumClassSections({ model, kelasItem }: Props) {
  const {
    classroomId, role_user, tugas, searchTerm, setSearchTerm, currentPage, setCurrentPage,
    currentPageInfo, setCurrentPageInfo, totalPages, activeSection,
    isMobile, today, isModalOpen, modalMode, selectedMeeting, handleOpenModal, handleCloseModal,
    handleSaveMeeting, handleAddPresence, handleDeletePresence, chartOptions, selectedInformation,
    handleOpenModalInfo, handleCloseModalInfo, handleSaveInfo, handleUpdateInfo, handleDeleteInfo,
    currentDataInfo, totalPagesInfo, handleOpenDeleteModal, setIsAddStudentModalOpen,
    setIsDeleteStudentModalOpen, setStudentToDelete, setIsMoveStudentModalOpen, setStudentToMove,
    handleScoreConfirmation, handleDownloadRecap, handleDeleteAssignment, fetchClassrooms,
  } = model;
  return (
    <article className="mt-4 mx-auto w-full">
      <section
        id="group-content"
        className={`px-2 lg:px-4 py-4 w-full rounded-b-lg rounded-tr-lg ${role_user === "assistant" ? "bg-white" : "bg-slate-50"}`}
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
            isFreeClass={false}
            today={today}
            onDownloadRecap={handleDownloadRecap}
            onScoreConfirmation={handleScoreConfirmation}
            onOpenDeleteStudentModal={(student) => {
              setStudentToDelete({
                student,
                classroomId: kelasItem.classroom.id,
              });
              setIsDeleteStudentModalOpen(true);
            }}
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

        {activeSection === "penilaian" && role_user !== "admin" && (
          <PenilaianModulSection classroomId={classroomId} role_user={role_user} />
        )}

        {activeSection === "tugas" && (
          <TugasSection
            status={model.assignmentStatus}
            retry={model.retryAssignments}
            tugas={tugas}
            kelasItem={kelasItem}
            isMobile={isMobile}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            totalPages={totalPages}
            onOpenDeleteModal={handleOpenDeleteModal}
            onDeleteAssignment={handleDeleteAssignment}
            fetchClassrooms={fetchClassrooms}
            role_user={role_user}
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
  );
}
