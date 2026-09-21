"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ClassroomData } from "@/app/interface/Kelas";
import { Student } from "@/app/interface/DetailSesi";
import { ClassInformation } from "@/app/interface/Kelas";
import ClassHeader from "../ClassHeader";
import SectionTabs from "../SectionTabs";
import MahasiswaSection from "./sections/MahasiswaSection";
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
  { id: "informasi", label: "Informasi" },
];

export default function FreeClassDetailView(
  props: FreeClassDetailViewProps
) {
  const { kelasItem, role_user } = props;

  React.useEffect(() => {
    if (props.activeSection === "pertemuan") {
      props.setActiveSection("mahasiswa");
    }
  }, []);

  return (
    <>
      <ClassHeader kelasItem={kelasItem} today={""} role_user={props.role_user} onDownloadRecap={async () => { }} />

      {/* Kursus Tersedia */}
      <div className="mt-4">
        <div>
          <h3 className="inline-flex gap-2 bg-blue1 text-white items-center py-1 px-6 text-base rounded-t-[8px]">
            <svg
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
            Kursus Tersedia
          </h3>

          <div className="flex-1 pt-3 px-2 pb-2 border rounded-b-[12px] rounded-tr-[12px] bg-white">
            {kelasItem.courses && kelasItem.courses.length > 0 ? (
              <div className="max-h-[380px] overflow-y-auto pr-1.5 pt-1 pb-1 custom-scrollbar">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                  {kelasItem.courses.map((k) => {
                    const subId = k.first_article_id;

                    const href = subId
                      ? `/kursus/${k.id}/sub-section/${subId}`
                      : `/kursus/${k.id}`;

                    return (
                      <Link
                        key={k.id}
                        href={href}
                        target="_blank"
                        className="group flex flex-col overflow-hidden rounded-[12px] border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1"
                      >
                        <div className="aspect-video w-full overflow-hidden">
                          <Image
                            src={k.image}
                            alt={k.title}
                            width={400}
                            height={225}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>

                        <div className="p-2">
                          <p className="text-xs font-semibold text-center leading-tight text-[#1E3A8A] line-clamp-2">
                            {k.title}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8">
                <div className="bg-[#F0F5FE] p-5 rounded-full mb-3 shadow-inner">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"
                      fill="#1E3A8A"
                    />
                  </svg>
                </div>

                <p className="font-semibold text-[#1E3A8A] text-sm mb-1">
                  Belum ada kursus
                </p>

                <p className="text-xs text-[#888888] text-center">
                  Kursus untuk kelas ini belum tersedia
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 lg:p-6 gap-x-4 gap-y-6 mt-4 border rounded-[8px] flex flex-col gap-2">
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
                onOpenDeleteStudentModal={(student) => {
                  props.setStudentToDelete({
                    student,
                    classroomId: kelasItem.classroom.id,
                  });
                  props.setIsDeleteStudentModalOpen(true);
                }}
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
