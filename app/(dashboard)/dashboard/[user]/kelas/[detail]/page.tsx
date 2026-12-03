"use client";
import React from "react";
import { usePathname, useRouter } from "next/navigation";
import Cookies from "js-cookie";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import SkeletonFreeDetail from "@/features/shared/skeletons/SkeletonFreeDetail";
import SkeletonDetailKelas from "@/features/shared/skeletons/SkeletonDetailKelas";

import ClassHeader from "./ClassHeader";
import PengajarCard from "./PengajarCard";
import CourseCard from "./CourseCard";
import SectionTabs from "./SectionTabs";
import PertemuanSection from "./_components/sections/PertemuanSection";
import InformasiSection from "./_components/sections/InformasiSection";
import DeleteConfirmModal from "./_components/modals/DeleteConfirmModal";
import MahasiswaSection from "./_components/sections/MahasiswaSection";
import ClassroomAssignment from "./_components/ClasroomAssignment";
import TugasSection from "./_components/sections/TugasSection";
import TugasKelasSection from "./_components/sections/TugasKelasSection";
import PenilaianModulSection from "./_components/sections/PenilaianModulSection";
import MoveStudentModal from "./_components/modals/MoveStudentModal";
import AddStudentModal from "./_components/modals/AddStudentModal";

import { useClassroom } from "./hooks/useClassroom";
import { finishClassroomV3, reopenClassroomV3 } from "@/app/api/kelas";
import FreeClassDetailView from "./_components/FreeClassDetailView";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

const SECTIONS: { id: string; label: string; icon: JSX.Element; roles?: string[] }[] = [
  {
    id: "pertemuan",
    label: "Pertemuan",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
  {
    id: "mahasiswa",
    label: "Mahasiswa",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    id: "penilaian",
    label: "Penilaian Modul",
    roles: ["dosen", "asisten", "assistant"],
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
  {
    id: "tugas",
    label: "Tugas Kelas",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
  },
  {
    id: "informasi",
    label: "Informasi",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    ),
  },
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
    handleDeleteAssignment,
    fetchClassrooms,
    isFreeClass: isFreeClassFromHook,
  } = useClassroom({ classroomId, role_user, access });

  const router = useRouter();

  // V3 Classroom History — finish/reopen state & handlers
  const [isFinishLoading, setIsFinishLoading] = React.useState(false);
  const [isReopenOpen, setIsReopenOpen] = React.useState(false);
  const [reopenEndDate, setReopenEndDate] = React.useState<string>("");
  const [isReopenLoading, setIsReopenLoading] = React.useState(false);
  const [isFinishConfirmOpen, setIsFinishConfirmOpen] = React.useState(false);

  const isAdmin = role_user === "admin";
  const firstKelasForHistory = kelas[0];
  const historyClassroom = firstKelasForHistory?.classroom as any;
  const historyIsHistory = historyClassroom?.is_history === true;
  const historyEndClass = historyClassroom?.end_class ?? null;
  const historyStartClass = historyClassroom?.start_class ?? null;
  const historyIsFree = historyClassroom?.is_free === true;
  const isPeriodBased = !historyEndClass;

  const todayISO = React.useMemo(() => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }, []);

  const minReopenDate = React.useMemo(() => {
    if (historyStartClass) {
      const startDate = new Date(historyStartClass);
      const today = new Date(todayISO);
      const candidate = startDate > today ? startDate : today;
      const yyyy = candidate.getFullYear();
      const mm = String(candidate.getMonth() + 1).padStart(2, "0");
      const dd = String(candidate.getDate()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd}`;
    }
    return todayISO;
  }, [historyStartClass, todayISO]);

  const handleFinish = async () => {
    if (!classroomId) return;
    setIsFinishLoading(true);
    try {
      const response = await finishClassroomV3(classroomId);
      toast.success(getApiSuccessMessage(response, "Kelas berhasil diselesaikan"), { icon: false });
      setIsFinishConfirmOpen(false);
      if (typeof window !== "undefined") window.location.reload();
    } catch (err: any) {
      toast.error(getApiErrorMessage(err, "Gagal menyelesaikan kelas"), { icon: false });
    }
    setIsFinishLoading(false);
  };

  const handleOpenReopen = () => {
    setReopenEndDate(minReopenDate);
    setIsReopenOpen(true);
  };

  const handleReopen = async () => {
    if (!classroomId) return;
    if (!reopenEndDate) {
      toast.error("Tanggal end_class wajib diisi", { icon: false });
      return;
    }
    setIsReopenLoading(true);
    try {
      const response = await reopenClassroomV3(classroomId, reopenEndDate);
      toast.success(getApiSuccessMessage(response, "Kelas berhasil dibuka kembali"), { icon: false });
      setIsReopenOpen(false);
      if (typeof window !== "undefined") window.location.reload();
    } catch (err: any) {
      toast.error(getApiErrorMessage(err, "Gagal membuka kembali kelas"), { icon: false });
    }
    setIsReopenLoading(false);
  };

  if (loading) {
    if (isFreeClassFromHook === false) {
      return <SkeletonDetailKelas />;
    }
    return <SkeletonFreeDetail />;
  }
  if (error) return <p>Kelas Tidak ditemukan</p>;

  const firstKelas = kelas[0];
  const isFreeClass = (firstKelas?.classroom as any)?.is_free === true;

  if (isFreeClass && firstKelas) {
    return (
      <FreeClassDetailView
        kelasItem={firstKelas}
        role_user={role_user}
        isMobile={isMobile}
        today={today}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        currentPageInfo={currentPageInfo}
        setCurrentPageInfo={setCurrentPageInfo}
        totalPages={totalPages}
        totalPagesInfo={totalPagesInfo}
        currentDataInfo={currentDataInfo}
        isModalOpen={isModalOpen}
        modalMode={modalMode}
        selectedMeeting={selectedMeeting}
        selectedInformation={selectedInformation}
        onOpenModal={handleOpenModal}
        onCloseModal={handleCloseModal}
        onSaveMeeting={handleSaveMeeting}
        onAddPresence={handleAddPresence}
        onDeletePresence={handleDeletePresence}
        onOpenModalInfo={handleOpenModalInfo}
        onCloseModalInfo={handleCloseModalInfo}
        onSaveInfo={handleSaveInfo}
        onUpdateInfo={handleUpdateInfo}
        onDeleteInfo={handleDeleteInfo}
        chartOptions={chartOptions}
        isDeleteModalOpen={isDeleteModalOpen}
        setIsDeleteModalOpen={setIsDeleteModalOpen}
        handleOpenDeleteModal={handleOpenDeleteModal}
        handleConfirmDelete={handleConfirmDelete}
        isAddStudentModalOpen={isAddStudentModalOpen}
        setIsAddStudentModalOpen={setIsAddStudentModalOpen}
        isDeleteStudentModalOpen={isDeleteStudentModalOpen}
        setIsDeleteStudentModalOpen={setIsDeleteStudentModalOpen}
        studentToDelete={studentToDelete}
        setStudentToDelete={setStudentToDelete}
        isMoveStudentModalOpen={isMoveStudentModalOpen}
        setIsMoveStudentModalOpen={setIsMoveStudentModalOpen}
        studentToMove={studentToMove}
        setStudentToMove={setStudentToMove}
        classroomList={classroomList}
        setClassroomList={setClassroomList}
        selectedClassroomId={selectedClassroomId}
        setSelectedClassroomId={setSelectedClassroomId}
        searchStudentTerm={searchStudentTerm}
        setSearchStudentTerm={setSearchStudentTerm}
        studentSearchResults={studentSearchResults}
        selectedStudent={selectedStudent}
        setSelectedStudent={setSelectedStudent}
        handleScoreConfirmation={handleScoreConfirmation}
        handleConfirmDeleteStudent={handleConfirmDeleteStudent}
        handleConfirmMoveStudent={handleConfirmMoveStudent}
        handleAddStudentToClassroom={handleAddStudentToClassroom}
        handleSearchStudentChange={handleSearchStudentChange}
        handleDownloadRecap={handleDownloadRecap}
        handleDeleteAssignment={handleDeleteAssignment}
        fetchClassrooms={fetchClassrooms}
      />
    );
  }

  return (
    <>
      {kelas.map((kelasItem, index) => (
        <div key={index}>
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

          {/* V3 Classroom History — admin only action bar (premium classes only) */}
          {isAdmin && !historyIsFree && (
            <div className="mt-4 rounded-[10px] border border-neutral4/70 bg-white px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 text-sm text-neutral2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>
                  Status kelas:{" "}
                  {historyIsHistory ? (
                    <span className="font-semibold text-red2">
                      Selesai
                    </span>
                  ) : (
                    <span className="font-semibold text-green2">Aktif</span>
                  )}
                </span>
                {historyEndClass && (
                  <span className="text-neutral3 hidden md:inline">
                    pada{" "}
                    {new Date(historyEndClass).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {!historyIsHistory && !isPeriodBased && (
                  <button
                    type="button"
                    onClick={() => setIsFinishConfirmOpen(true)}
                    disabled={isFinishLoading}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-red2 text-red2 hover:bg-red3/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    Selesaikan Kelas
                  </button>
                )}
                {historyIsHistory && (
                  <button
                    type="button"
                    onClick={handleOpenReopen}
                    disabled={isReopenLoading}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg bg-primary2 text-white hover:bg-primary1 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                      <path d="M3 3v5h5" />
                    </svg>
                    Buka Kembali
                  </button>
                )}
              </div>
            </div>
          )}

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

      {/* V3 Classroom History — finish confirmation modal */}
      {isFinishConfirmOpen && (
        <div
          className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !isFinishLoading && setIsFinishConfirmOpen(false)}
        >
          <div
            className="bg-white w-full max-w-md rounded-xl shadow-xl p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b">
              <h3 className="text-lg font-semibold text-neutral1">
                Selesaikan Kelas?
              </h3>
              <button
                type="button"
                onClick={() => setIsFinishConfirmOpen(false)}
                disabled={isFinishLoading}
                className="text-neutral3 hover:text-neutral1 disabled:opacity-50"
              >
                ×
              </button>
            </div>
            <div className="mt-4">
              <p className="text-sm text-neutral2">
                Kelas akan ditandai selesai dan dipindahkan ke tab{" "}
                <span className="font-medium">Riwayat</span> untuk seluruh
                student. Aksi ini dapat dibuka kembali dengan tombol{" "}
                <span className="font-medium">Buka Kembali</span>.
              </p>
              <div className="flex gap-2 mt-5 justify-end">
                <button
                  type="button"
                  onClick={() => setIsFinishConfirmOpen(false)}
                  disabled={isFinishLoading}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-neutral4 text-neutral2 hover:bg-neutral5 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleFinish}
                  disabled={isFinishLoading}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-red2 text-white hover:bg-red1 disabled:opacity-50"
                >
                  {isFinishLoading ? "Memproses..." : "Ya, Selesaikan"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* V3 Classroom History — reopen modal with date input */}
      {isReopenOpen && (
        <div
          className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !isReopenLoading && setIsReopenOpen(false)}
        >
          <div
            className="bg-white w-full max-w-md rounded-xl shadow-xl p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b">
              <h3 className="text-lg font-semibold text-neutral1">
                Buka Kembali Kelas
              </h3>
              <button
                type="button"
                onClick={() => setIsReopenOpen(false)}
                disabled={isReopenLoading}
                className="text-neutral3 hover:text-neutral1 disabled:opacity-50"
              >
                ×
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <p className="text-sm text-neutral2">
                Masukkan tanggal <span className="font-medium">end_class</span>{" "}
                baru. Kelas akan kembali aktif dan berpindah dari tab Riwayat ke
                tab Aktif untuk seluruh student.
              </p>
              <div>
                <label className="block text-xs font-medium text-neutral2 mb-1">
                  Tanggal end_class baru
                </label>
                <input
                  type="date"
                  value={reopenEndDate}
                  min={minReopenDate}
                  onChange={(e) => setReopenEndDate(e.target.value)}
                  disabled={isReopenLoading}
                  className="w-full border border-neutral4 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary5 focus:border-primary3 disabled:opacity-50"
                />
                <p className="text-[11px] text-neutral3 mt-1">
                  Minimal tanggal hari ini
                  {historyStartClass && (
                    <>
                      {" "}
                      atau{" "}
                      {new Date(historyStartClass).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })}{" "}
                      (start_class)
                    </>
                  )}
                  .
                </p>
              </div>
              <div className="flex gap-2 mt-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsReopenOpen(false)}
                  disabled={isReopenLoading}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-neutral4 text-neutral2 hover:bg-neutral5 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleReopen}
                  disabled={isReopenLoading || !reopenEndDate}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-primary2 text-white hover:bg-primary1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isReopenLoading ? "Memproses..." : "Buka Kembali"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
