"use client";

import type { ClassroomDetailModel } from "../../hooks/useClassroomDetail";
import ClassHeader from "./ClassHeader";
import PengajarCard from "./PengajarCard";
import CourseCard from "./CourseCard";
import SectionTabs from "./SectionTabs";
import PertemuanSection from "./sections/PertemuanSection";
import InformasiSection from "./sections/InformasiSection";
import MahasiswaSection from "./sections/MahasiswaSection";
import TugasSection from "./sections/TugasSection";
import TugasKelasSection from "./sections/TugasKelasSection";
import PenilaianModulSection from "./sections/PenilaianModulSection";
import { ClassroomDialogs } from "./ClassroomDialogs";
import { SECTIONS } from "./PremiumTabs";

interface Props {
  model: ClassroomDetailModel;
  kelasItem: ClassroomDetailModel["kelas"][number];
}

export default function PremiumClassDetailView({ model, kelasItem }: Props) {
  const {
    classroomId, role_user, tugas, searchTerm, setSearchTerm, currentPage, setCurrentPage,
    currentPageInfo, setCurrentPageInfo, totalPages, activeSection, setActiveSection,
    isMobile, today, isModalOpen, modalMode, selectedMeeting, handleOpenModal, handleCloseModal,
    handleSaveMeeting, handleAddPresence, handleDeletePresence, chartOptions, selectedInformation,
    handleOpenModalInfo, handleCloseModalInfo, handleSaveInfo, handleUpdateInfo, handleDeleteInfo,
    currentDataInfo, totalPagesInfo, handleOpenDeleteModal, setIsAddStudentModalOpen,
    setIsDeleteStudentModalOpen, setStudentToDelete, setIsMoveStudentModalOpen, setStudentToMove,
    handleScoreConfirmation, handleDownloadRecap, handleDeleteAssignment, fetchClassrooms,
  } = model;
  return (
    <div>
      <ClassHeader
        kelasItem={kelasItem}
        today={""}
        role_user={role_user}
        onDownloadRecap={function (
          today: string,
          id: number,
          name: string,
        ): Promise<void> {
          throw new Error("Function not implemented.");
        }}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        <PengajarCard
          lecture={kelasItem.lecture}
          assistants={kelasItem.assistants}
        />
        <CourseCard courses={kelasItem.courses} />
      </div>

      <div className="p-4 lg:p-6 gap-x-4 gap-y-6 mt-2 border rounded-[8px] flex flex-col gap-2">
        <SectionTabs
          sections={SECTIONS.filter(
            (s) => !s.roles || s.roles.includes(role_user as string)
          ).map((s) => ({
            ...s,
            count: s.id === "mahasiswa" ? kelasItem.students.length : s.id === "tugas" ? tugas.length : undefined,
          }))}
          activeSection={activeSection}
          onSectionChange={setActiveSection}
        />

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

            {activeSection === "tugas" &&
              (role_user === "assistant" ? (
                <TugasKelasSection
                  tugas={tugas}
                  classroomId={kelasItem.classroom.id}
                  onOpenDeleteModal={handleOpenDeleteModal}
                  onDeleteAssignment={handleDeleteAssignment}
                />
              ) : (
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
                  onDeleteAssignment={handleDeleteAssignment}
                  fetchClassrooms={fetchClassrooms}
                  role_user={role_user}
                />
              ))}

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
      <ClassroomDialogs model={model} />
    </div>
  );
}
