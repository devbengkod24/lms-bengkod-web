"use client";
import { useState, useEffect, useCallback } from "react";
import Cookies from "js-cookie";
import ApexCharts from "apexcharts";
import { toast } from "react-toastify";
import { ClassroomData, Assignment, ClassInformation, Presence, Assistant } from "@/app/interface/Kelas";
import { Student } from "@/app/interface/DetailSesi";
import { deleteAssignmentAdmin, deleteAssignmentAssistant, getAssigmentAdmin, getAssigmentAssistant } from "@/app/api/penugasan";
import { addPresence, deletePresence, updatePresence } from "@/app/api/presensi";
import { getDetailClassroom, getDetailClassroomV3 } from "@/app/api/detailClassroom";
import { addStudentClassroom, deleteAssistant, deleteFinalScore, deleteStudentClassroom, exportGradesAndAttendance, getAllClassroom, postAssistant, postFinalScore, updateStudentClassroom } from "@/app/api/kelas";
import { deleteInformation, postInformation, updateInformation } from "@/app/api/information";
import { getAllStudentData, findAssistantData } from "@/app/api/manageUser";
import { getAdminDropdownStudents } from "@/app/api/admin/dropdown-select/dropdown";

interface UseClassroomOptions {
  classroomId: string;
  role_user: string | undefined;
  access: string | undefined;
}

const ITEMS_PER_PAGE = 5;

// Extract message dari response BE.
// BE response shape: { data: {...}, meta: { message: "..." } }
// Untuk Axios: response.data.meta.message (success) atau error.response.data.meta.message (error)
const getApiMessage = (response: any, fallback: string): string => {
  return (
    response?.data?.meta?.message ||
    response?.data?.message ||
    response?.meta?.message ||
    fallback
  );
};

const getErrorMessage = (error: any, fallback: string): string => {
  return (
    error?.response?.data?.meta?.message ||
    error?.response?.data?.message ||
    error?.data?.meta?.message ||
    error?.data?.message ||
    fallback
  );
};

// Shared toast options: disable default icon (sesuai request: "jangan ada icon")
const TOAST_OPTS = { icon: false } as const;

export function useClassroom({ classroomId, role_user, access }: UseClassroomOptions) {
  const [kelas, setKelas] = useState<ClassroomData[]>([]);
  const [tugas, setTugas] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [currentPageInfo, setCurrentPageInfo] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [activeSection, setActiveSection] = useState("mahasiswa");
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

      // Admin & superadmin pakai endpoint v3 baru; role lain (dosen/asisten) tetap v1
      const isV3Role = role_user === "admin" || role_user === "superadmin";
      const detailFn = isV3Role
        ? getDetailClassroomV3(classroomId)
        : getDetailClassroom(classroomId, role_user as string);

      const [response, responseAssigment] = await Promise.all([
        detailFn,
        assignmentFn,
      ]);

      // V1 response: { data: { classroom, presences, ... }, meta: ... }
      // V3 response: { data: { name, lecture, presences, ... }, meta: ... }  ← classroom fields langsung di data (TIDAK ada .classroom)
      const rawData = response.data?.data ?? response.data;

      // Normalize: v1 punya rawData.classroom, v3 TIDAK — jadi fallback ke rawData itu sendiri
      const classroom = rawData.classroom ?? rawData;

      // Resolve assistants: kalau backend hanya kirim array ID (number),
      // fetch detail tiap ID via findAssistantData supaya dapat name/nim/image.
      const rawAssistants: any[] = rawData.assistants || [];
      const isIdsOnly =
        rawAssistants.length > 0 &&
        typeof rawAssistants[0] !== "object";

      let assistants: Assistant[] = [];

      if (isIdsOnly) {
        const fetched = await Promise.all(
          rawAssistants.map(async (id: number | string) => {
            try {
              const res = await findAssistantData(String(id));
              const d = res?.data?.data ?? res?.data ?? res;
              if (!d) return null;
              return {
                id: String(d.id ?? id),
                name: d.name ?? "",
                nim: d.nim ?? "",
                image: d.image,
              } as Assistant;
            } catch (e) {
              console.error(`Failed to fetch assistant ${id}:`, e);
              return null;
            }
          }),
        );
        assistants = fetched.filter(
          (a): a is Assistant => a !== null && !!a.name,
        );
      } else {
        assistants = rawAssistants.map((a: any) => ({
          id: a.id !== undefined ? String(a.id) : undefined,
          name: a.name ?? "",
          nim: a.nim ?? "",
          image: a.image,
        }));
      }

      const transformedData: ClassroomData = {
        classroom: classroom,
        lecture: classroom.lecture || { name: "", npp: "", image: "" },
        assistants: assistants,
        presences: rawData.presences || [],
        students: rawData.students || [],
        courses: rawData.courses || [],
        class_informations: rawData.class_informations || [],
        assignments: rawData.assignments || [],
      };

      setKelas([transformedData]);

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
    if (duplicate) { toast.error(`Tanggal digunakan pada pertemuan week ${duplicate.week}`, TOAST_OPTS); return; }
    try {
      const response = await updatePresence(updatedMeeting.id, updatedMeeting.presence_date, role_user);
      handleCloseModal();
      fetchClassrooms();
      toast.success(getApiMessage(response, "Tanggal berhasil dirubah"), TOAST_OPTS);
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Tanggal gagal dirubah"), TOAST_OPTS);
    }
  };

  const handleAddPresence = async (classroomId: number, date: string) => {
    const presences = kelas.flatMap((item) => item.presences);
    const duplicate = presences.find((p) => p.presence_date === date);
    if (duplicate) { toast.error(`Tanggal digunakan pada pertemuan week ${duplicate.week}`, TOAST_OPTS); return; }
    try {
      const response = await addPresence(classroomId, date, role_user);
      handleCloseModal();
      fetchClassrooms();
      toast.success(getApiMessage(response, "Tanggal berhasil ditambah"), TOAST_OPTS);
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Tanggal gagal ditambah"), TOAST_OPTS);
    }
  };

  const handleDeletePresence = async (presenceId: string) => {
    try {
      const response = await deletePresence(presenceId, role_user);
      toast.success(getApiMessage(response, "Pertemuan berhasil dihapus"), TOAST_OPTS);
      fetchClassrooms();
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal menghapus pertemuan"), TOAST_OPTS);
    }
  };

  const handleOpenDeleteModal = (fn: () => Promise<void>) => { setDeleteAction(() => fn); setIsDeleteModalOpen(true); };
  const handleConfirmDelete = async () => { if (deleteAction) { await deleteAction(); setIsDeleteModalOpen(false); setDeleteAction(null); } };

  const handleOpenModalInfo = (information?: ClassInformation) => { setSelectedInformation(information ?? { title: "", description: "", id: null }); setIsModalOpen(true); };
  const handleCloseModalInfo = () => { setIsModalOpen(false); setSelectedInformation(null); };
  const handleSaveInfo = async (info: ClassInformation, classroomId: number) => {
    try {
      const response = await postInformation(classroomId, info.title, info.description, role_user);
      handleCloseModalInfo();
      fetchClassrooms();
      toast.success(getApiMessage(response, "Informasi berhasil ditambahkan"), TOAST_OPTS);
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal menambahkan informasi"), TOAST_OPTS);
    }
  };
  const handleUpdateInfo = async (info: ClassInformation, classroomId: number, infoId: number) => {
    try {
      const response = await updateInformation(classroomId, infoId, info.title, info.description, access, role_user);
      handleCloseModalInfo();
      fetchClassrooms();
      toast.success(getApiMessage(response, "Informasi berhasil diperbarui"), TOAST_OPTS);
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal memperbarui informasi"), TOAST_OPTS);
    }
  };
  const handleDeleteInfo = async (classroomId: number, infoId: number) => {
    try {
      const response = await deleteInformation(classroomId, infoId, role_user);
      toast.success(getApiMessage(response, "Berhasil menghapus Informasi"), TOAST_OPTS);
      fetchClassrooms();
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal menghapus Informasi"), TOAST_OPTS);
    }
  };

  const handleSaveAssist = async (postedUser: Assistant, classroomId: number) => {
    if (!postedUser.id) { toast.error("Gagal menyimpan, assistant ID tidak valid", TOAST_OPTS); return; }
    try {
      const response = await postAssistant(classroomId, postedUser.id.toString());
      toast.success(getApiMessage(response, "Asisten berhasil ditambahkan"), TOAST_OPTS);
      fetchClassrooms();
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal menambahkan Asisten"), TOAST_OPTS);
    }
  };
  const handleDeleteAssist = async (classroomId: number, assistantId: string) => {
    try {
      const response = await deleteAssistant(classroomId, assistantId);
      toast.success(getApiMessage(response, "Asisten berhasil dihapus"), TOAST_OPTS);
      fetchClassrooms();
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal menghapus Asisten"), TOAST_OPTS);
    }
  };

  const handleScoreConfirmation = async (classroomId: number, studentId: number, savedScore: number | null) => {
    try {
      const response = savedScore
        ? await deleteFinalScore(classroomId, studentId, role_user)
        : await postFinalScore(classroomId, studentId, role_user, access);
      fetchClassrooms();
      toast.success(getApiMessage(response, "Data berhasil diperbarui"), TOAST_OPTS);
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal memperbarui data"), TOAST_OPTS);
    }
  };

  const handleConfirmDeleteStudent = async () => {
    if (!studentToDelete) return;
    try {
      const response = await deleteStudentClassroom(studentToDelete.classroomId, studentToDelete.student.id);
      toast.success(getApiMessage(response, "Mahasiswa berhasil dihapus dari kelas"), TOAST_OPTS);
      fetchClassrooms();
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal menghapus mahasiswa"), TOAST_OPTS);
    }
    setIsDeleteStudentModalOpen(false);
    setStudentToDelete(null);
  };

  const handleConfirmMoveStudent = async () => {
    if (!studentToMove || !selectedClassroomId) return;
    try {
      const response = await updateStudentClassroom(studentToMove.classroomId, studentToMove.student.id, selectedClassroomId);
      toast.success(getApiMessage(response, "Mahasiswa berhasil dipindahkan"), TOAST_OPTS);
      fetchClassrooms();
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal memindahkan mahasiswa"), TOAST_OPTS);
    }
    setIsMoveStudentModalOpen(false);
    setStudentToMove(null);
    setSelectedClassroomId(null);
    setSearchTerm("");
  };

  const handleAddStudentToClassroom = async () => {
    if (!selectedStudent || !kelas[0]) return;
    try {
      const response = await addStudentClassroom(kelas[0].classroom.id, selectedStudent.id);
      toast.success(getApiMessage(response, "Mahasiswa berhasil ditambahkan"), TOAST_OPTS);
      fetchClassrooms();
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal menambahkan mahasiswa"), TOAST_OPTS);
    }
    setIsAddStudentModalOpen(false);
    setSelectedStudent(null);
    setSearchStudentTerm("");
  };

  const handleSearchStudentChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchStudentTerm(e.target.value);
    setSelectedStudent(null);
    const term = e.target.value.trim();
    if (term.length < 3) {
      setStudentSearchResults([]);
      return;
    }
    // Normalisasi hasil search agar dropdown bisa menampilkan NIM + Nama
    // meskipun BE mengembalikan shape berbeda (dropdown vs list).
    const normalize = (raw: any): Student[] => {
      const arr = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.data)
        ? raw.data
        : Array.isArray(raw?.data?.data)
        ? raw.data.data
        : [];
      return arr
        .map((s: any) => ({
          id: Number(s.id),
          name: s.name ?? s.full_name ?? "",
          // Beberapa endpoint BE pakai `identity_code`, beberapa pakai `nim`.
          identity_code: s.identity_code ?? s.nim ?? s.identityCode ?? "",
          email: s.email ?? "",
          semester: s.semester,
        }))
        .filter((s: Student) => Boolean(s.id) && Boolean(s.name));
    };

    try {
      // Endpoint dropdown khusus lebih cocok untuk autocomplete dan biasanya
      // menyertakan field NIM (identity_code / nim).
      let results: Student[] = [];
      try {
        const dropdownRes = await getAdminDropdownStudents(term);
        console.log("[addStudent] dropdown response:", dropdownRes?.data);
        results = normalize(dropdownRes?.data);
      } catch (err) {
        console.warn("[addStudent] dropdown endpoint gagal, fallback ke list:", err);
      }

      // Fallback ke endpoint list admin jika dropdown tidak return hasil.
      if (results.length === 0) {
        const listRes = await getAllStudentData(term, 1, 5);
        console.log("[addStudent] list response:", listRes?.data);
        results = normalize(listRes?.data);
      }

      setStudentSearchResults(results);
    } catch (error) {
      console.error("[addStudent] search error:", error);
      setStudentSearchResults([]);
    }
  };

  const handleDownloadRecap = async (date: string, classroomId: number, name: string) => { try { const response = await exportGradesAndAttendance(classroomId); const url = window.URL.createObjectURL(response.data); const link = document.createElement("a"); link.href = url; link.setAttribute("download", `${date}_${name}_Nilai dan Kehadiran.xlsx`); document.body.appendChild(link); link.click(); link.parentNode?.removeChild(link); window.URL.revokeObjectURL(url); } catch { console.error("Error exporting grades and attendance"); } };

  const handleDeleteAssignment = async (classroomId: number, assignmentId: string) => {
    try {
      const effectiveRole = role_user === "superadmin" ? "admin" : role_user;
      const response = effectiveRole === "admin"
        ? await deleteAssignmentAdmin(classroomId.toString(), assignmentId)
        : await deleteAssignmentAssistant(classroomId.toString(), assignmentId);
      toast.success(getApiMessage(response, "Tugas berhasil dihapus"), TOAST_OPTS);
      fetchClassrooms();
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Gagal menghapus tugas"), TOAST_OPTS);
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