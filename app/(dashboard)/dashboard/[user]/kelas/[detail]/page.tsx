"use client";
import React from "react";
import { usePathname, useRouter } from "next/navigation";
import Cookies from "js-cookie";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import SkeletonFreeDetail from "@/app/component/skleton/SkeletonFreeDetail";
import SkeletonDetailKelas from "@/app/component/skleton/SkeletonDetailKelas";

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
import MoveStudentModal from "./_components/modals/MoveStudentModal";
import AddStudentModal from "./_components/modals/AddStudentModal";

import { useClassroom } from "./hooks/useClassroom";
import { getQuizListByCourse } from "@/app/api/penugasan";
import { getRolePath } from "@/app/lib/getRolePath";
import { finishClassroomV3, reopenClassroomV3 } from "@/app/api/kelas";
import FreeClassDetailView from "./_components/FreeClassDetailView";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

const SECTIONS = [
  { id: "pertemuan", label: "Pertemuan" },
  { id: "mahasiswa", label: "Mahasiswa" },
  { id: "penilaian", label: "Penilaian", roles: ["dosen", "asisten", "assistant"] },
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
    handleDeleteAssignment,
    fetchClassrooms,
    isFreeClass: isFreeClassFromHook,
  } = useClassroom({ classroomId, role_user, access });

  // Sub-tab state for Penugasan section
  const [activeSubTab, setActiveSubTab] = React.useState<"quiz" | "tugas">("quiz");

  // Quiz accordion state
  const [expandedCourses, setExpandedCourses] = React.useState<Set<string>>(new Set());
  const [quizCourses, setQuizCourses] = React.useState<any[]>([]);
  const [quizLoading, setQuizLoading] = React.useState(true);
  const [assignmentCourses, setAssignmentCourses] = React.useState<any[]>([]);
  const [assignmentLoading, setAssignmentLoading] = React.useState(true);

  // Fetch quiz data from API
  React.useEffect(() => {
    const fetchQuizData = async () => {
      if (!classroomId) return;
      setQuizLoading(true);
      try {
        const response = await getQuizListByCourse(classroomId, "QUIZ") as any;
        console.log("Quiz API response:", response);
        const courses = response?.courses || [];
        setQuizCourses(courses);
        // Auto-expand first course with items
        const firstWithItems = courses.find((c: any) => c.items?.length > 0);
        if (firstWithItems) {
          setExpandedCourses(new Set([`course-${firstWithItems.course_id}`]));
        }
      } catch (err) {
        console.error("Failed to fetch quiz data:", err);
      } finally {
        setQuizLoading(false);
      }
    };
    if (activeSubTab === "quiz") {
      fetchQuizData();
    }
  }, [classroomId, activeSubTab]);

  // Fetch assignment data from API
  React.useEffect(() => {
    const fetchAssignmentData = async () => {
      if (!classroomId) return;
      setAssignmentLoading(true);
      try {
        const response = await getQuizListByCourse(classroomId, "ASSIGNMENT") as any;
        console.log("Assignment API response:", response);
        const courses = response?.courses || [];
        setAssignmentCourses(courses);
        // Auto-expand first course with items
        const firstWithItems = courses.find((c: any) => c.items?.length > 0);
        if (firstWithItems) {
          setExpandedCourses(new Set([`course-${firstWithItems.course_id}`]));
        }
      } catch (err) {
        console.error("Failed to fetch assignment data:", err);
      } finally {
        setAssignmentLoading(false);
      }
    };
    if (activeSubTab === "tugas") {
      fetchAssignmentData();
    }
  }, [classroomId, activeSubTab]);

  const toggleCourse = (courseId: string) => {
    setExpandedCourses((prev) => {
      const next = new Set(prev);
      if (next.has(courseId)) {
        next.delete(courseId);
      } else {
        next.add(courseId);
      }
      return next;
    });
  };

  // Helper to get initials and color for a course
  const getCourseStyle = (courseName: string, index: number) => {
    const colors = [
      { bg: "bg-blue-100", text: "text-blue-600" },
      { bg: "bg-purple-100", text: "text-purple-600" },
      { bg: "bg-green-100", text: "text-green-600" },
      { bg: "bg-yellow-100", text: "text-yellow-600" },
      { bg: "bg-red-100", text: "text-red-600" },
      { bg: "bg-indigo-100", text: "text-indigo-600" },
      { bg: "bg-pink-100", text: "text-pink-600" },
      { bg: "bg-teal-100", text: "text-teal-600" },
    ];
    const colorIndex = index % colors.length;
    const words = courseName.split(" ");
    const initials = words.slice(0, 2).map(w => w[0]).join("").toUpperCase();
    return { ...colors[colorIndex], initials };
  };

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
              )}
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
                    isFreeClass={false}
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

                {activeSection === "penilaian" && role_user !== "admin" && (
                  <div className="mt-2">
                    {/* Sub-tabs - Segmented Control */}
                    <div className="inline-flex bg-gray-100 rounded-lg p-1 border border-gray-200 mb-6">
                      <button
                        onClick={() => setActiveSubTab("quiz")}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-md font-medium text-sm transition-all ${activeSubTab === "quiz"
                          ? "bg-white text-primary1 shadow-sm"
                          : "text-gray-500 hover:text-gray-700"
                          }`}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                          <path d="M15 2H9a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1z" />
                          <line x1="9" y1="9" x2="15" y2="9" />
                          <line x1="9" y1="13" x2="15" y2="13" />
                          <line x1="9" y1="17" x2="11" y2="17" />
                        </svg>
                        Quiz
                      </button>
                      <button
                        onClick={() => setActiveSubTab("tugas")}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-md font-medium text-sm transition-all ${activeSubTab === "tugas"
                          ? "bg-white text-primary1 shadow-sm"
                          : "text-gray-500 hover:text-gray-700"
                          }`}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                          <line x1="16" y1="13" x2="8" y2="13" />
                          <line x1="16" y1="17" x2="8" y2="17" />
                          <polyline points="10 9 9 9 8 9" />
                        </svg>
                        Tugas
                      </button>
                    </div>

                    {/* Content based on sub-tab */}
                    {activeSubTab === "quiz" ? (
                      <div className="mt-2">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-[#1E3A8A]">Daftar Quiz</h3>
                            <p className="text-sm text-slate-500 mt-1">Kelola nilai quiz dan lihat submission mahasiswa</p>
                          </div>
                          <input
                            type="text"
                            className="w-full sm:w-56 px-4 py-2 border border-gray-200 rounded-[8px] text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/50 focus:border-[#1E3A8A] transition-all duration-300"
                            placeholder="Cari Kursus"
                          />
                        </div>
                        <div className="flex flex-col gap-3">
                          {quizLoading ? (
                            <div className="text-center py-8 text-slate-500">Memuat...</div>
                          ) : quizCourses.length === 0 ? (
                            <div className="text-center py-8 text-slate-400">Tidak ada quiz</div>
                          ) : (
                            quizCourses.map((course, courseIndex) => {
                              const style = getCourseStyle(course.course_name, courseIndex);
                              const courseKey = `course-${course.course_id}`;
                              return (
                                <div key={course.course_id} className="border border-gray-200 rounded-lg overflow-hidden">
                                  {/* Course Header - Accordion */}
                                  <div
                                    onClick={() => toggleCourse(courseKey)}
                                    className="flex items-center justify-between px-4 py-3 bg-white cursor-pointer hover:bg-slate-50 transition-colors"
                                  >
                                    <div className="flex items-center gap-3">
                                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold ${style.bg} ${style.text}`}>
                                        {style.initials}
                                      </div>
                                      <div>
                                        <p className="text-sm font-semibold text-slate-800">{course.course_name}</p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                      <span className="bg-blue-100 text-blue-600 text-xs font-semibold px-2.5 py-1 rounded-full">
                                        {course.items?.length || 0} Quiz
                                      </span>
                                      <svg
                                        className={`w-4 h-4 text-slate-400 transition-transform ${expandedCourses.has(courseKey) ? "rotate-180" : ""}`}
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                      </svg>
                                    </div>
                                  </div>

                                  {/* Quiz Table - Collapsible */}
                                  {expandedCourses.has(courseKey) && (
                                    <div className="border-t border-gray-100">
                                      {course.items?.length > 0 ? (
                                        <div className="overflow-x-auto">
                                          <table className="w-full text-sm min-w-[560px]">
                                            <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
                                              <tr>
                                                <th className="text-left px-4 py-2.5 text-xs font-semibold tracking-wide w-[5%]">No</th>
                                                <th className="text-left px-4 py-2.5 text-xs font-semibold tracking-wide w-[30%]">Judul Quiz</th>
                                                <th className="text-left px-4 py-2.5 text-xs font-semibold tracking-wide w-[35%]">Terkumpul</th>
                                                <th className="text-left px-4 py-2.5 text-xs font-semibold tracking-wide w-[20%]">Metode Grading</th>
                                                <th className="text-left px-4 py-2.5 text-xs font-semibold tracking-wide w-[10%]">Aksi</th>
                                              </tr>
                                            </thead>
                                            <tbody>
                                              {course.items.map((quiz: any, idx: number) => {
                                                const submitted = quiz.submission_summary?.submitted || 0;
                                                const total = quiz.submission_summary?.total_students || 0;
                                                const progress = total > 0 ? (submitted / total) * 100 : 0;
                                                const needsManualGrading = quiz.builder_fields?.some((field: any) => field.needs_manual_grading || !field.is_auto_graded);
                                                return (
                                                  <tr key={`${quiz.id}-${idx}`} className="border-t border-gray-100 hover:bg-slate-50">
                                                    <td className="px-4 py-3 text-slate-600 text-center">{idx + 1}</td>
                                                    <td className="px-4 py-3 font-medium text-slate-800">{quiz.title}</td>
                                                    <td className="px-4 py-3">
                                                      <div className="flex items-center gap-2">
                                                        <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden max-w-[80px]">
                                                          <div
                                                            className={`h-full rounded-full ${progress === 100 ? "bg-green-500" : progress > 0 ? "bg-yellow-500" : "bg-gray-300"}`}
                                                            style={{ width: `${progress}%` }}
                                                          />
                                                        </div>
                                                        <span className="text-xs text-slate-600 whitespace-nowrap">
                                                          {submitted} / {total}
                                                        </span>
                                                      </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                      <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${needsManualGrading ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>
                                                        {needsManualGrading ? (
                                                          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
                                                        ) : (
                                                          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                                                        )}
                                                        {needsManualGrading ? "Manual" : "Auto"}
                                                      </span>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                      {role_user !== "admin" && (
                                                        <button
                                                          onClick={() => {
                                                            const itemType = quiz.type || "section";
                                                            const url = `/dashboard/${getRolePath(role_user || "")}/kelas/${classroomId}/quiz/${quiz.id}?assignmentId=${quiz.id}&itemType=${itemType}&classroomId=${classroomId}`;
                                                            window.location.href = url;
                                                          }}
                                                          className="bg-green-600 hover:bg-green-700 p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-green-600/50 focus:outline-none"
                                                        >
                                                          <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" className="fill-white">
                                                            <path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h168q13-36 43.5-58t68.5-22q38 0 68.5 22t43.5 58h168q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm80-160h280v-80H280v80Zm0-160h400v-80H280v80Zm0-160h400v-80H280v80Zm200-190q13 0 21.5-8.5T510-820q0-13-8.5-21.5T480-850q-13 0-21.5 8.5T450-820q0 13 8.5 21.5T480-790Z" />
                                                          </svg>
                                                        </button>
                                                      )}
                                                    </td>
                                                  </tr>
                                                );
                                              })}
                                            </tbody>
                                          </table>
                                        </div>
                                      ) : (
                                        <div className="px-4 py-6 text-center text-sm text-slate-400">
                                          Tidak ada quiz di kursus ini
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-[#1E3A8A]">Daftar Assignment</h3>
                            <p className="text-sm text-slate-500 mt-1">Kelola nilai assignment dan lihat submission mahasiswa</p>
                          </div>
                          <input
                            type="text"
                            className="w-full sm:w-56 px-4 py-2 border border-gray-200 rounded-[8px] text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/50 focus:border-[#1E3A8A] transition-all duration-300"
                            placeholder="Cari Kursus"
                          />
                        </div>
                        <div className="flex flex-col gap-3">
                          {assignmentLoading ? (
                            <div className="text-center py-8 text-slate-500">Memuat...</div>
                          ) : assignmentCourses.length === 0 ? (
                            <div className="text-center py-8 text-slate-400">Tidak ada assignment</div>
                          ) : (
                            assignmentCourses.map((course, courseIndex) => {
                              const style = getCourseStyle(course.course_name, courseIndex);
                              const courseKey = `course-${course.course_id}`;
                              return (
                                <div key={course.course_id} className="border border-gray-200 rounded-lg overflow-hidden">
                                  {/* Course Header - Accordion */}
                                  <div
                                    onClick={() => toggleCourse(courseKey)}
                                    className="flex items-center justify-between px-4 py-3 bg-white cursor-pointer hover:bg-slate-50 transition-colors"
                                  >
                                    <div className="flex items-center gap-3">
                                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold ${style.bg} ${style.text}`}>
                                        {style.initials}
                                      </div>
                                      <div>
                                        <p className="text-sm font-semibold text-slate-800">{course.course_name}</p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                      <span className="bg-blue-100 text-blue-600 text-xs font-semibold px-2.5 py-1 rounded-full">
                                        {course.items?.length || 0} Assignment
                                      </span>
                                      <svg
                                        className={`w-4 h-4 text-slate-400 transition-transform ${expandedCourses.has(courseKey) ? "rotate-180" : ""}`}
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                      </svg>
                                    </div>
                                  </div>

                                  {/* Assignment Table - Collapsible */}
                                  {expandedCourses.has(courseKey) && (
                                    <div className="border-t border-gray-100">
                                      {course.items?.length > 0 ? (
                                        <div className="overflow-x-auto">
                                          <table className="w-full text-sm min-w-[560px]">
                                            <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
                                              <tr>
                                                <th className="text-left px-4 py-2.5 text-xs font-semibold tracking-wide w-[5%]">No</th>
                                                <th className="text-left px-4 py-2.5 text-xs font-semibold tracking-wide w-[30%]">Judul Assignment</th>
                                                <th className="text-left px-4 py-2.5 text-xs font-semibold tracking-wide w-[35%]">Terkumpul</th>
                                                <th className="text-left px-4 py-2.5 text-xs font-semibold tracking-wide w-[20%]">Metode Grading</th>
                                                <th className="text-left px-4 py-2.5 text-xs font-semibold tracking-wide w-[10%]">Aksi</th>
                                              </tr>
                                            </thead>
                                            <tbody>
                                              {course.items.map((assignment: any, idx: number) => {
                                                const submitted = assignment.submission_summary?.submitted || 0;
                                                const total = assignment.submission_summary?.total_students || 0;
                                                const progress = total > 0 ? (submitted / total) * 100 : 0;
                                                const needsManualGrading = assignment.builder_fields?.some((field: any) => field.needs_manual_grading || !field.is_auto_graded);
                                                return (
                                                  <tr key={`${assignment.id}-${idx}`} className="border-t border-gray-100 hover:bg-slate-50">
                                                    <td className="px-4 py-3 text-slate-600 text-center">{idx + 1}</td>
                                                    <td className="px-4 py-3 font-medium text-slate-800">{assignment.title}</td>
                                                    <td className="px-4 py-3">
                                                      <div className="flex items-center gap-2">
                                                        <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden max-w-[80px]">
                                                          <div
                                                            className={`h-full rounded-full ${progress === 100 ? "bg-green-500" : progress > 0 ? "bg-yellow-500" : "bg-gray-300"}`}
                                                            style={{ width: `${progress}%` }}
                                                          />
                                                        </div>
                                                        <span className="text-xs text-slate-600 whitespace-nowrap">
                                                          {submitted} / {total}
                                                        </span>
                                                      </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                      <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${needsManualGrading ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>
                                                        {needsManualGrading ? (
                                                          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
                                                        ) : (
                                                          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                                                        )}
                                                        {needsManualGrading ? "Manual" : "Auto"}
                                                      </span>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                      {role_user !== "admin" && (
                                                        <button
                                                          onClick={() => {
                                                            const itemType = assignment.type || "section";
                                                            const url = `/dashboard/${getRolePath(role_user || "")}/kelas/${classroomId}/assignment/${assignment.id}?assignmentId=${assignment.id}&itemType=${itemType}&classroomId=${classroomId}`;
                                                            window.location.href = url;
                                                          }}
                                                          className="bg-green-600 hover:bg-green-700 p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-green-600/50 focus:outline-none"
                                                        >
                                                          <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" className="fill-white">
                                                            <path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h168q13-36 43.5-58t68.5-22q38 0 68.5 22t43.5 58h168q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm80-160h280v-80H280v80Zm0-160h400v-80H280v80Zm0-160h400v-80H280v80Zm200-190q13 0 21.5-8.5T510-820q0-13-8.5-21.5T480-850q-13 0-21.5 8.5T450-820q0 13 8.5 21.5T480-790Z" />
                                                          </svg>
                                                        </button>
                                                      )}
                                                    </td>
                                                  </tr>
                                                );
                                              })}
                                            </tbody>
                                          </table>
                                        </div>
                                      ) : (
                                        <div className="px-4 py-6 text-center text-sm text-slate-400">
                                          Tidak ada assignment di kursus ini
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>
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
