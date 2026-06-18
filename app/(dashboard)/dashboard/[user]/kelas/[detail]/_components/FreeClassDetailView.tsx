"use client";
import React from "react";
import { ClassroomData } from "@/app/interface/Kelas";
import { Student } from "@/app/interface/DetailSesi";
import { ClassInformation } from "@/app/interface/Kelas";
import ClassHeader from "../ClassHeader";
import SectionTabs from "../SectionTabs";
import MahasiswaSection from "./sections/MahasiswaSection";
import KursusSection from "./sections/KursusSection";
import InformasiSection from "./sections/InformasiSection";
import DeleteConfirmModal from "./modals/DeleteConfirmModal";
import MoveStudentModal from "./modals/MoveStudentModal";
import AddStudentModal from "./modals/AddStudentModal";
import { ToastContainer } from "react-toastify";

interface FreeClassDetailViewProps {
  kelasItem: ClassroomData;
  role_user: string | undefined;
  isMobile: boolean;
  today: string;
  activeSection: string;
  setActiveSection: (section: string) => void;
  searchTerm: string;
  setSearchTerm: (s: string) => void;
  currentPage: number;
  setCurrentPage: (p: number) => void;
  currentPageInfo: number;
  setCurrentPageInfo: (p: number) => void;
  totalPages: number;
  totalPagesInfo: number;
  currentDataInfo: ClassInformation[];
  // Pertemuan state (tidak dipakai, tapi sesuai type)
  isModalOpen: boolean;
  modalMode: "edit" | "create" | null;
  selectedMeeting: any;
  selectedInformation: ClassInformation | null;
  onOpenModal: (mode: "edit" | "create", presence?: any) => void;
  onCloseModal: () => void;
  onSaveMeeting: (...args: any[]) => Promise<void>;
  onAddPresence: (...args: any[]) => Promise<void>;
  onDeletePresence: (...args: any[]) => Promise<void>;
  onOpenModalInfo: (information?: ClassInformation) => void;
  onCloseModalInfo: () => void;
  onSaveInfo: (info: ClassInformation, classroomId: number) => Promise<void>;
  onUpdateInfo: (
    info: ClassInformation,
    classroomId: number,
    infoId: number
  ) => Promise<void>;
  onDeleteInfo: (classroomId: number, infoId: number) => Promise<void>;
  chartOptions: any;
  // Delete modal
  isDeleteModalOpen: boolean;
  setIsDeleteModalOpen: (v: boolean) => void;
  handleOpenDeleteModal: (fn: () => Promise<void>) => void;
  handleConfirmDelete: () => Promise<void>;
  // Student modals
  isAddStudentModalOpen: boolean;
  setIsAddStudentModalOpen: (v: boolean) => void;
  isDeleteStudentModalOpen: boolean;
  setIsDeleteStudentModalOpen: (v: boolean) => void;
  studentToDelete: { student: Student; classroomId: number } | null;
  setStudentToDelete: (v: any) => void;
  isMoveStudentModalOpen: boolean;
  setIsMoveStudentModalOpen: (v: boolean) => void;
  studentToMove: { student: Student; classroomId: number } | null;
  setStudentToMove: (v: any) => void;
  classroomList: { id: number; name: string }[];
  setClassroomList: (v: any) => void;
  selectedClassroomId: number | null;
  setSelectedClassroomId: (v: number | null) => void;
  searchStudentTerm: string;
  setSearchStudentTerm: (s: string) => void;
  studentSearchResults: Student[];
  selectedStudent: Student | null;
  setSelectedStudent: (v: any) => void;
  handleScoreConfirmation: (
    classroomId: number,
    studentId: number,
    savedScore: number | null
  ) => void;
  handleConfirmDeleteStudent: () => Promise<void>;
  handleConfirmMoveStudent: () => Promise<void>;
  handleAddStudentToClassroom: () => Promise<void>;
  handleSearchStudentChange: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  handleDownloadRecap: (today: string, id: number, name: string) => void;
  handleDeleteAssignment: (...args: any[]) => Promise<void>;
  fetchClassrooms: () => Promise<void>;
}

const FREE_SECTIONS = [
  { id: "mahasiswa", label: "Mahasiswa" },
  { id: "kursus", label: "Kursus" },
  { id: "informasi", label: "Informasi" },
];

export default function FreeClassDetailView(
  props: FreeClassDetailViewProps
) {
  const { kelasItem, role_user } = props;

  return (
    <>
      <ClassHeader kelasItem={kelasItem} today={""} onDownloadRecap={async () => { }} />

      <div className="p-4 lg:p-6 gap-x-4 gap-y-6 mt-2 border rounded-[8px] flex flex-col gap-2">
        <SectionTabs
          sections={FREE_SECTIONS}
          activeSection={props.activeSection}
          onSectionChange={props.setActiveSection}
        />

        <article className="mt-4 mx-auto w-full">
          <section
            id="group-content"
            className="px-2 lg:px-4 py-4 w-full bg-slate-50 rounded-b-lg rounded-tr-lg"
          >
            {props.activeSection === "mahasiswa" && (
              <MahasiswaSection
                kelasItem={kelasItem}
                role_user={role_user}
                isMobile={props.isMobile}
                isFreeClass={true}
                today={props.today}
                onDownloadRecap={props.handleDownloadRecap}
                onScoreConfirmation={props.handleScoreConfirmation}
                onOpenDeleteStudentModal={(student) =>
                  props.setStudentToDelete({
                    student,
                    classroomId: kelasItem.classroom.id,
                  })
                }
                onOpenMoveStudentModal={(student) => {
                  props.setStudentToMove({
                    student,
                    classroomId: kelasItem.classroom.id,
                  });
                  props.setIsMoveStudentModalOpen(true);
                }}
                onOpenAddStudentModal={() => props.setIsAddStudentModalOpen(true)}
              />
            )}

            {props.activeSection === "kursus" && (
              <KursusSection courses={kelasItem.courses ?? []} />
            )}

            {props.activeSection === "informasi" && (
              <InformasiSection
                classroomId={kelasItem.classroom.id}
                currentDataInfo={props.currentDataInfo}
                totalPagesInfo={props.totalPagesInfo}
                currentPageInfo={props.currentPageInfo}
                setCurrentPageInfo={props.setCurrentPageInfo}
                isModalOpen={props.isModalOpen}
                selectedInformation={props.selectedInformation}
                onOpenModalInfo={props.onOpenModalInfo}
                onCloseModalInfo={props.onCloseModalInfo}
                onSaveInfo={props.onSaveInfo}
                onUpdateInfo={props.onUpdateInfo}
                onOpenDeleteModal={props.handleOpenDeleteModal}
                onDeleteInfo={props.onDeleteInfo}
                onSearchChange={(e) => {
                  props.setSearchTerm(e.target.value);
                  props.setCurrentPage(1);
                }}
              />
            )}
          </section>
        </article>
      </div>

      {/* Modals */}
      <DeleteConfirmModal
        isOpen={props.isDeleteModalOpen}
        onClose={() => props.setIsDeleteModalOpen(false)}
        onConfirm={props.handleConfirmDelete}
      />

      <DeleteConfirmModal
        isOpen={props.isDeleteStudentModalOpen}
        title="Konfirmasi Hapus Mahasiswa"
        message={`Apakah Anda yakin ingin menghapus mahasiswa ${props.studentToDelete?.student.name} dari kelas?`}
        onClose={() => {
          props.setIsDeleteStudentModalOpen(false);
          props.setStudentToDelete(null);
        }}
        onConfirm={props.handleConfirmDeleteStudent}
      />

      <MoveStudentModal
        isOpen={props.isMoveStudentModalOpen}
        onClose={() => {
          props.setIsMoveStudentModalOpen(false);
          props.setStudentToMove(null);
          props.setSelectedClassroomId(null);
        }}
        studentToMove={props.studentToMove}
        selectedClassroomId={props.selectedClassroomId}
        setSelectedClassroomId={props.setSelectedClassroomId}
        searchTerm={props.searchTerm}
        setSearchTerm={props.setSearchTerm}
        classroomList={props.classroomList}
        setClassroomList={props.setClassroomList}
        role_user={props.role_user}
        onConfirm={props.handleConfirmMoveStudent}
      />

      <AddStudentModal
        isOpen={props.isAddStudentModalOpen}
        onClose={() => props.setIsAddStudentModalOpen(false)}
        searchStudentTerm={props.searchStudentTerm}
        setSearchStudentTerm={props.setSearchStudentTerm}
        studentSearchResults={props.studentSearchResults}
        selectedStudent={props.selectedStudent}
        setSelectedStudent={props.setSelectedStudent}
        onSearchChange={props.handleSearchStudentChange}
        onAdd={props.handleAddStudentToClassroom}
      />

      <ToastContainer />
    </>
  );
}
