"use client";

import React from "react";
import type { ClassroomDetailModel } from "../../hooks/useClassroomDetail";
import ClassHeader from "./ClassHeader";
import SectionTabs from "./SectionTabs";
import MahasiswaSection from "./sections/MahasiswaSection";
import InformasiSection from "./sections/InformasiSection";
import { ClassroomDialogs } from "./ClassroomDialogs";
import { FreeCourses } from "./FreeCourses";

const FREE_SECTIONS = [
  { id: "mahasiswa", label: "Mahasiswa" },
  { id: "informasi", label: "Informasi" },
];

interface Props {
  model: ClassroomDetailModel;
  kelasItem: ClassroomDetailModel["kelas"][number];
}

export default function FreeClassDetailView({ model: props, kelasItem }: Props) {
  const { role_user, setActiveSection } = props;
  React.useEffect(() => {
    setActiveSection((current) => current === "pertemuan" ? "mahasiswa" : current);
  }, [setActiveSection]);

  return (
    <>
      <ClassHeader kelasItem={kelasItem} today={""} role_user={props.role_user} onDownloadRecap={async () => { }} />
      <FreeCourses kelasItem={kelasItem} />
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
                onOpenModalInfo={props.handleOpenModalInfo}
                onCloseModalInfo={props.handleCloseModalInfo}
                onSaveInfo={props.handleSaveInfo}
                onUpdateInfo={props.handleUpdateInfo}
                onOpenDeleteModal={props.handleOpenDeleteModal}
                onDeleteInfo={props.handleDeleteInfo}
                onSearchChange={(e) => {
                  props.setSearchTerm(e.target.value);
                  props.setCurrentPage(1);
                }}
              />
            )}
          </section>
        </article>
      </div>
      <ClassroomDialogs model={props} />
    </>
  );
}
