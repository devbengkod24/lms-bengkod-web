"use client";
import { useState, useEffect, useCallback } from "react";
import Cookies from "js-cookie";
import ApexCharts from "apexcharts";
import { toast } from "react-toastify";
import { ClassroomData, Assignment, ClassInformation, Presence, Assistant } from "@/app/interface/Kelas";
import { Student } from "@/app/interface/DetailSesi";
import { deleteAssignmentAdmin, deleteAssignmentAssistant, getAssigmentAdmin, getAssigmentAssistant } from "@/app/api/penugasan";
import { addPresence, deletePresence, updatePresence } from "@/app/api/presensi";
import { getDetailClassroom } from "@/app/api/detailClassroom";
import { addStudentClassroom, deleteAssistant, deleteFinalScore, deleteStudentClassroom, exportGradesAndAttendance, getAllClassroom, postAssistant, postFinalScore, updateStudentClassroom } from "@/app/api/kelas";
import { deleteInformation, postInformation, updateInformation } from "@/app/api/information";
import { getAllStudentData } from "@/app/api/manageUser";

interface UseClassroomOptions {
  classroomId: string;
  role_user: string | undefined;
  access: string | undefined;
}

const ITEMS_PER_PAGE = 5;

export function useClassroom({ classroomId, role_user, access }: UseClassroomOptions) {
  const [kelas, setKelas] = useState<ClassroomData[]>([]);
  const [tugas, setTugas] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [currentPageInfo, setCurrentPageInfo] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [activeSection, setActiveSection] = useState("pertemuan");
  const [isMobile, setIsMobile] = useState(false);
  const today = new Date().toISOString().split("T")[0];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"edit" | "create" | null>(null);
  const [selectedMeeting, setSelectedMeeting] = useState<Presence | null>(null);
  const [selectedInformation, setSelectedInformation] = useState<ClassInformation | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteAction, setDeleteAction] = useState<(() => Promise<void>) | null>(null);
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

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 650);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const fetchClassrooms = useCallback(async () => {
    try {
      const assignmentFn = role_user === "admin"
        ? getAssigmentAdmin(classroomId, searchTerm, currentPage, ITEMS_PER_PAGE)
        : getAssigmentAssistant(classroomId, searchTerm, currentPage, ITEMS_PER_PAGE);

      const [response, responseAssigment] = await Promise.all([
        getDetailClassroom(classroomId, role_user),
        assignmentFn,
      ]);

      // V1 response: { data: { classroom, presences, ... }, meta: ... }
      // axios already unwraps one level, so response.data = { data: {...}, meta: {...} }
      // rawData.classroom is at response.data.data.classroom
      const rawData = response.data?.data ?? response.data;

      const transformedData: ClassroomData = {
        classroom: rawData.classroom,
        lecture: rawData.classroom?.lecture || { name: "", npp: "", image: "" },
        assistants: rawData.assistants || [],
        presences: rawData.presences || [],
        students: rawData.students || [],
        courses: rawData.courses || [],
        class_informations: rawData.class_informations || [],
        assignments: rawData.assignments || [],
      };

      setKelas([transformedData]);

      // v3 assignments: response.data.data is array, response.data.meta has pagination
      const assignmentRaw = responseAssigment.data?.data ?? responseAssigment.data;
      setTugas(Array.isArray(assignmentRaw) ? assignmentRaw : []);
      setTotalPages(responseAssigment.data?.meta?.pagination?.total_pages ?? 1);

    } catch (err) {
      console.error("fetchClassrooms error:", err);
      setError("Failed to fetch classrooms");
    } finally {
      setLoading(false);
    }
  }, [classroomId, role_user, searchTerm, currentPage]);

  useEffect(() => { fetchClassrooms(); }, [fetchClassrooms, currentPageInfo]);

  useEffect(() => { if (kelas[0]) Cookies.set("current_classroom_id", kelas[0].classroom.id.toString()); }, [kelas]);

  const chartOptions: ApexCharts.ApexOptions = {
    series: [{ name: "Kehadiran", data: kelas.flatMap((k) => k.presences.map((p) => (p.attendance_count !== 0 ? p.attendance_count : null))) }],
    chart: { height: 180, type: "line", zoom: { enabled: false } },
    dataLabels: { enabled: false },
    stroke: { curve: "straight" },
    grid: { row: { colors: ["#f3f3f3", "transparent"], opacity: 0.5 } },
    xaxis: { categories: kelas.flatMap((k) => k.presences.map((p) => `Pertemuan ${p.week}`)) },
  };

  const handleOpenModal = (mode: "edit" | "create", presence?: Presence) => { setModalMode(mode); if (mode === "edit" && presence) setSelectedMeeting(presence); setIsModalOpen(true); };
  const handleCloseModal = () => { setModalMode(null); setSelectedMeeting(null); setIsModalOpen(false); };

  const handleSaveMeeting = async (updatedMeeting: Presence) => {
    const presences = kelas.flatMap((item) => item.presences);
    const duplicate = presences.find((p) => p.presence_date === updatedMeeting.presence_date && p.id !== updatedMeeting.id);
    if (duplicate) { toast.error(`Tanggal digunakan pada pertemuan week ${duplicate.week}`); return; }
    try { await updatePresence(updatedMeeting.id, updatedMeeting.presence_date, role_user); handleCloseModal(); fetchClassrooms(); toast.success("Tanggal berhasil dirubah 😁"); } catch { toast.error("Tanggal gagal dirubah"); }
  };

  const handleAddPresence = async (classroomId: number, date: string) => {
    const presences = kelas.flatMap((item) => item.presences);
    const duplicate = presences.find((p) => p.presence_date === date);
    if (duplicate) { toast.error(`Tanggal digunakan pada pertemuan week ${duplicate.week}`); return; }
    try { await addPresence(classroomId, date, role_user); handleCloseModal(); fetchClassrooms(); toast.success("Tanggal berhasil ditambah 😁"); } catch { toast.error("Tanggal gagal ditambah 😢"); }
  };

  const handleDeletePresence = async (presenceId: string) => { try { await deletePresence(presenceId, role_user); toast.success("Pertemuan berhasil dihapus"); fetchClassrooms(); } catch { toast.error("Gagal menghapus pertemuan"); } };

  const handleOpenDeleteModal = (fn: () => Promise<void>) => { setDeleteAction(() => fn); setIsDeleteModalOpen(true); };
  const handleConfirmDelete = async () => { if (deleteAction) { await deleteAction(); setIsDeleteModalOpen(false); setDeleteAction(null); } };

  const handleOpenModalInfo = (information?: ClassInformation) => { setSelectedInformation(information ?? { title: "", description: "", id: null }); setIsModalOpen(true); };
  const handleCloseModalInfo = () => { setIsModalOpen(false); setSelectedInformation(null); };
  const handleSaveInfo = async (info: ClassInformation, classroomId: number) => { try { await postInformation(classroomId, info.title, info.description, role_user); handleCloseModalInfo(); fetchClassrooms(); toast.success("Informasi berhasil ditambahkan 😁"); } catch { toast.error("Gagal menambahkan informasi"); } };
  const handleUpdateInfo = async (info: ClassInformation, classroomId: number, infoId: number) => { try { await updateInformation(classroomId, infoId, info.title, info.description, access, role_user); handleCloseModalInfo(); fetchClassrooms(); toast.success("Informasi berhasil diperbarui 😁"); } catch { toast.error("Gagal memperbarui informasi"); } };
  const handleDeleteInfo = async (classroomId: number, infoId: number) => { try { await deleteInformation(classroomId, infoId, role_user); toast.success("Berhasil menghapus Informasi 😁"); fetchClassrooms(); } catch { toast.error("Gagal menghapus Informasi"); } };

  const handleSaveAssist = async (postedUser: Assistant, classroomId: number) => { if (!postedUser.id) { toast.error("Gagal menyimpan, assistant ID tidak valid"); return; } try { await postAssistant(classroomId, postedUser.id.toString()); toast.success("Asisten berhasil ditambahkan"); fetchClassrooms(); } catch { toast.error("Gagal menambahkan Asisten"); } };
  const handleDeleteAssist = async (classroomId: number, assistantId: string) => { try { await deleteAssistant(classroomId, assistantId); toast.success("Asisten berhasil dihapus"); fetchClassrooms(); } catch { toast.error("Gagal menghapus Asisten"); } };

  const handleScoreConfirmation = async (classroomId: number, studentId: number, savedScore: number | null) => { try { if (savedScore) { await deleteFinalScore(classroomId, studentId, role_user); } else { await postFinalScore(classroomId, studentId, role_user, access); } fetchClassrooms(); toast.success("Data berhasil diperbarui 😁"); } catch { toast.error("Gagal memperbarui data"); } };

  const handleConfirmDeleteStudent = async () => { if (!studentToDelete) return; try { await deleteStudentClassroom(studentToDelete.classroomId, studentToDelete.student.id); toast.success("Mahasiswa berhasil dihapus dari kelas"); fetchClassrooms(); } catch { toast.error("Gagal menghapus mahasiswa"); } setIsDeleteStudentModalOpen(false); setStudentToDelete(null); };

  const handleConfirmMoveStudent = async () => { if (!studentToMove || !selectedClassroomId) return; try { await updateStudentClassroom(studentToMove.classroomId, studentToMove.student.id, selectedClassroomId); toast.success("Mahasiswa berhasil dipindahkan"); fetchClassrooms(); } catch { toast.error("Gagal memindahkan mahasiswa"); } setIsMoveStudentModalOpen(false); setStudentToMove(null); setSelectedClassroomId(null); setSearchTerm(""); };

  const handleAddStudentToClassroom = async () => { if (!selectedStudent || !kelas[0]) return; try { await addStudentClassroom(kelas[0].classroom.id, selectedStudent.id); toast.success("Mahasiswa berhasil ditambahkan"); fetchClassrooms(); } catch { toast.error("Gagal menambahkan mahasiswa"); } setIsAddStudentModalOpen(false); setSelectedStudent(null); setSearchStudentTerm(""); };

  const handleSearchStudentChange = async (e: React.ChangeEvent<HTMLInputElement>) => { setSearchStudentTerm(e.target.value); setSelectedStudent(null); if (e.target.value.length > 2) { try { const response = await getAllStudentData(e.target.value, 1, 5); setStudentSearchResults(Array.isArray(response.data) ? response.data : []); } catch { setStudentSearchResults([]); } } else { setStudentSearchResults([]); } };

  const handleDownloadRecap = async (date: string, classroomId: number, name: string) => { try { const response = await exportGradesAndAttendance(classroomId); const url = window.URL.createObjectURL(response.data); const link = document.createElement("a"); link.href = url; link.setAttribute("download", `${date}_${name}_Nilai dan Kehadiran.xlsx`); document.body.appendChild(link); link.click(); link.parentNode?.removeChild(link); window.URL.revokeObjectURL(url); } catch { console.error("Error exporting grades and attendance"); } };

  const handleDeleteAssignment = async (classroomId: number, assignmentId: string) => {
    try {
      const effectiveRole = role_user === "superadmin" ? "admin" : role_user;
      if (effectiveRole === "admin") {
        await deleteAssignmentAdmin(classroomId.toString(), assignmentId);
      } else {
        await deleteAssignmentAssistant(classroomId.toString(), assignmentId);
      }
      toast.success("Tugas berhasil dihapus");
      fetchClassrooms();
    } catch {
      toast.error("Gagal menghapus tugas");
    }
  };

  const dataInfo = kelas[0]?.class_informations ?? [];
  const filteredDataInfo = dataInfo.filter((info) => info.title.toLowerCase().includes(searchTerm.toLowerCase()));
  const totalPagesInfo = Math.ceil(filteredDataInfo.length / ITEMS_PER_PAGE);
  const currentDataInfo = filteredDataInfo.slice((currentPageInfo - 1) * ITEMS_PER_PAGE, currentPageInfo * ITEMS_PER_PAGE);

  return {
    kelas, tugas, loading, error, searchTerm, setSearchTerm, currentPage, setCurrentPage, currentPageInfo, setCurrentPageInfo, totalPages, activeSection, setActiveSection, isMobile, fetchClassrooms, today,
    isModalOpen, modalMode, selectedMeeting, handleOpenModal, handleCloseModal, handleSaveMeeting, handleAddPresence, handleDeletePresence, chartOptions,
    selectedInformation, handleOpenModalInfo, handleCloseModalInfo, handleSaveInfo, handleUpdateInfo, handleDeleteInfo, currentDataInfo, totalPagesInfo,
    isDeleteModalOpen, setIsDeleteModalOpen, deleteAction, handleOpenDeleteModal, handleConfirmDelete,
    handleSaveAssist, handleDeleteAssist,
    isAddStudentModalOpen, setIsAddStudentModalOpen, isDeleteStudentModalOpen, setIsDeleteStudentModalOpen, studentToDelete, setStudentToDelete, isMoveStudentModalOpen, setIsMoveStudentModalOpen, studentToMove, setStudentToMove, classroomList, setClassroomList, selectedClassroomId, setSelectedClassroomId, searchStudentTerm, setSearchStudentTerm, studentSearchResults, setStudentSearchResults, selectedStudent, setSelectedStudent, handleScoreConfirmation, handleConfirmDeleteStudent, handleConfirmMoveStudent, handleAddStudentToClassroom, handleSearchStudentChange,
    handleDownloadRecap, handleDeleteAssignment,
  };
}