"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import Modal from "@/app/component/general/Modal";
import EditForm from "@/app/component/general/EditForm";

import { usePathname } from "next/navigation";
import {
  Assignment,
  Assistant,
  ClassInformation,
  ClassroomData,
  Presence,
} from "@/app/interface/Kelas";

import ApexCharts from "apexcharts";
import ReactApexChart from "react-apexcharts";
import Cookies from "js-cookie";

import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";

import EditFormInfo from "@/app/component/general/EditFormInfo";
import PostFormInfo from "@/app/component/general/PostFormInfo";

import {
  deleteAssignment,
  getAssigment,
  getAssigment2,
} from "@/app/api/penugasan";
import {
  addPresence,
  deletePresence,
  updatePresence,
} from "@/app/api/presensi";
import { getDetailClassroom } from "@/app/api/detailClassroom";
import splitTextByURL from "@/app/lib/validUrl";
import Button from "@/app/component/general/Button";
import { Student } from "@/app/interface/DetailSesi";
import PostFormAsisten from "@/app/component/general/PostFormAsisten";
import { dateFormated, dayFormated, hourFormated } from "@/app/lib/formatDate";
import {
  addStudentClassroom,
  deleteAssistant,
  deleteFinalScore,
  deleteStudentClassroom,
  exportGradesAndAttendance,
  getAllClassroom,
  postAssistant,
  postFinalScore,
  updateStudentClassroom,
} from "@/app/api/kelas";
import SkeletonDetailKelas from "@/app/component/skleton/SkeletonDetailKelas";

import Pagination from "@/app/component/general/PaginationCustom";
import { routeModule } from "next/dist/build/templates/app-page";
import {
  deleteInformation,
  postInformation,
  updateInformation,
} from "@/app/api/information";
import PostFormPresence from "@/app/component/general/PostFormPresence";
import { useRef } from "react";
import { getAllStudentData } from "@/app/api/manageUser";
import ClassroomAssignment from "./_components/ClasroomAssignment";

const DashboardDetailKelasPage = () => {
  const url = usePathname();
  const parts = url.split("/");
  let role_user = Cookies.get("user_role");
  const access = Cookies.get("access_token");

  if (role_user == "superadmin") {
    role_user = "admin";
  }

  // search
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  // page
  const [currentPage, setCurrentPage] = useState(1);
  const [currentPageInfo, setCurrentPageInfo] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 5;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<Presence | null>(null);
  const [selectedInformation, setSelectedInformation] =
    useState<ClassInformation | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedAssistant, setSelectedAssistant] = useState<Assistant | null>(
    null
  );

  const [modalMode, setModalMode] = useState<"edit" | "create" | null>(null);

  const [kelas, setKelas] = useState<ClassroomData[]>([]);
  const [tugas, setTugas] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState("pertemuan");
  const [isMobile, setIsMobile] = useState(window.innerWidth < 500);

  // BEGIN MODAL
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteAction, setDeleteAction] = useState<
    (() => Promise<void>) | null
  >(null);

  const handleOpenDeleteModal = (deleteFunction: () => Promise<void>) => {
    setDeleteAction(() => deleteFunction); // Store the delete function
    setIsDeleteModalOpen(true); // Open the modal
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false); // Close the modal
    setDeleteAction(null); // Clear the delete function
  };

  const handleConfirmDelete = async () => {
    if (deleteAction) {
      await deleteAction(); // Call the stored delete function
      setIsDeleteModalOpen(false);
    }
  };
  // --------------- END MODAL ------------------
  // PASTIKAN DIHAPUS
  const today = new Date().toISOString().split("T")[0];
  // const today = "2024-10-25";

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 650);
    };

    window.addEventListener("resize", handleResize);

    // Cleanup event listener
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const sections = [
    { id: "pertemuan", label: "Pertemuan" },
    { id: "mahasiswa", label: "Mahasiswa" },
    { id: "asisten", label: "Asisten" },
    { id: "tugas", label: "Tugas" },
    { id: "kursus", label: "Kursus" },
    { id: "informasi", label: "Informasi" },
    { id: "recap", label: "Rekap" },
  ];

  const chartOptions: ApexCharts.ApexOptions = {
    series: [
      {
        // ganti kelas
        name: "Kehadiran",
        data: kelas.flatMap((kelasItem) =>
          kelasItem.presences.map((presence) =>
            presence.attendance_count !== 0 ? presence.attendance_count : null
          )
        ),
      },
    ],
    chart: {
      height: 180,
      type: "line",
      zoom: {
        enabled: false,
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: "straight",
    },
    title: {
      align: "left",
    },
    grid: {
      row: {
        colors: ["#f3f3f3", "transparent"],
        opacity: 0.5,
      },
    },
    xaxis: {
      // ganti kelas
      categories: kelas.flatMap((kelasItem) =>
        kelasItem.presences.map((presence) => `Pertemuan ${presence.week}`)
      ),
    },
  };

  const handleOpenModal = (mode: "edit" | "create", presence?: Presence) => {
    setModalMode(mode);
    if (mode === "edit" && presence) {
      setSelectedMeeting(presence);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalMode(null);
    setSelectedMeeting(null);
    setIsModalOpen(false);
  };

  // Mahasiswa

  const handleScoreConfirmation = async (
    classroomId: number,
    studentId: number,
    savedScore: number | null
  ) => {
    try {
      if (savedScore) {
        // Jika sudah terkonfirmasi, lakukan cancel konfirmasi
        await deleteFinalScore(classroomId, studentId, role_user);
      } else {
        // Jika belum terkonfirmasi, lakukan konfirmasi
        await postFinalScore(classroomId, studentId, role_user, access);
      }

      // Fetch ulang data untuk memperbarui state
      await fetchClassrooms();
      toast.success("Data berhasil diperbarui 😁");
    } catch (error) {
      console.error("Error updating score:", error);
      toast.error("Gagal memperbarui data");
    }
  };

  // Assistant
  const handleOpenModalAssist = (assistant?: Assistant) => {
    if (assistant) {
      // Jika ada parameter, gunakan untuk mengedit
      setSelectedAssistant(assistant);
    } else {
      // Jika tidak ada parameter, buat objek baru
      const newAssistant = { name: "", nim: "" };
      setSelectedAssistant(newAssistant);
    }
    setIsModalOpen(true); // Buka modal
  };

  const handleSaveAssist = async (
    postedUser: Assistant,
    idClassroom: number
  ) => {
    if (!postedUser.id) {
      console.error("Assistant ID tidak ditemukan");
      toast.error("Gagal menyimpan, assistant ID tidak valid");
      return;
    }

    try {
      const response = await postAssistant(
        idClassroom,
        postedUser.id.toString()
      );
      toast.success("Asisten berhasil ditambahkan");
      fetchClassrooms(); // Memuat ulang data kelas setelah menyimpan
    } catch (error) {
      console.error("Gagal menyimpan asisten:", error);
      toast.error("Gagal menambahkan Asisten");
    }
  };

  const handleDeleteAssist = async (
    classroomId: number,
    assistantId: string
  ) => {
    if (!assistantId || !classroomId) {
      console.error("Assistant ID atau Classroom ID tidak ditemukan");
      return;
    }

    try {
      const result = await deleteAssistant(classroomId, assistantId);
      toast.success("Asisten berhasil dihapus");
      fetchClassrooms(); // Memuat ulang data kelas setelah penghapusan
    } catch (error) {
      console.error("Gagal menghapus asisten:", error);
      toast.error("Gagal menghapus Asisten");
    }
  };
  //  ----

  const handleOpenModalInfo = (information?: ClassInformation) => {
    if (information) {
      // Jika ada parameter, gunakan untuk mengedit
      setSelectedInformation(information);
    } else {
      // Jika tidak ada parameter, buat objek baru
      const newInformation = { title: "", description: "", id: null };
      setSelectedInformation(newInformation);
    }
    setIsModalOpen(true); // Buka modal
  };

  const handleCloseModalInfo = () => {
    setIsModalOpen(false);
    setSelectedInformation(null);
  };

  const handleSaveMeeting = async (updatedMeeting: Presence) => {
    let updatedData;
    try {
      const presences = kelas.flatMap((item) => item.presences);

      const duplicatePresence = presences.find(
        (presence) =>
          presence.presence_date === updatedMeeting.presence_date &&
          presence.id !== updatedMeeting.id
      );

      if (duplicatePresence) {
        toast.error(
          `Tanggal pertemuan telah digunakan pada pertemuan week ${duplicatePresence.week}`
        );
        return;
      }

      updatedData = await updatePresence(
        updatedMeeting.id,
        updatedMeeting.presence_date,
        role_user
      );

      handleCloseModal();
      fetchClassrooms();
      toast.success(`Tanggal berhasil dirubah 😁`);
    } catch (error) {
      toast.error(`Tanggal gagal dirubah`, error);
    }
  };

  const handleAddPresence = async (idClassroom: number, date: string) => {
    try {
      const presences = kelas.flatMap((item) => item.presences);

      // Cek apakah tanggal sudah digunakan
      const duplicatePresence = presences.find(
        (presence) => presence.presence_date === date
      );

      if (duplicatePresence) {
        toast.error(
          `Tanggal pertemuan telah digunakan pada pertemuan week ${duplicatePresence.week}`
        );
        return;
      }

      // Panggil fungsi API
      await addPresence(idClassroom, date, role_user);

      handleCloseModal();
      fetchClassrooms(); // Refresh data
      toast.success("Tanggal berhasil ditambah 😁");
    } catch (error) {
      toast.error("Tanggal gagal ditambah 😢");
    }
  };

  const handleDeletePresence = async (presenceId: string) => {
    try {
      const result = await deletePresence(presenceId, role_user);
      toast.success("Pertemuan berhasil dihapus");
      fetchClassrooms(); // Memuat ulang data kelas setelah penghapusan
    } catch (error) {
      console.error("Gagal menghapus pertemuan:", error);
      toast.error("Gagal menghapus pertemuan");
    }
  };

  // ---

  // Info handle
  const handleSaveInfo = async (
    savedInfo: ClassInformation,
    idClassroom: number
  ) => {
    try {
      let response;
      response = await postInformation(
        idClassroom,
        savedInfo.title,
        savedInfo.description,
        role_user
      );

      handleCloseModalInfo();
      fetchClassrooms(); // Memuat ulang data kelas setelah menyimpan
      toast.success(`Informasi berhasil ditambahkan😁`);
    } catch (error) {
      toast.error(`Gagal menambahkan informasi`, error);
    }
  };

  const handleUpdateInfo = async (
    savedInfo: ClassInformation,
    idClassroom: number,
    idInfo: number
  ) => {
    try {
      let response;
      response = await updateInformation(
        idClassroom,
        idInfo,
        savedInfo.title,
        savedInfo.description,
        access,
        role_user
      );

      handleCloseModalInfo();
      fetchClassrooms(); // Memuat ulang data kelas setelah menyimpan
      toast.success(`Informasi berhasil diperbarui 😁`);
    } catch (error) {
      toast.error(`Gagal memperbarui informasi`, error);
    }
  };

  const handleDeleteInfo = async (idClassroom, idInfo) => {
    try {
      await deleteInformation(idClassroom, idInfo, role_user);

      toast.success(`Berhasil menghapus Informasi 😁`);
      fetchClassrooms();
    } catch (error) {
      console.error("Gagal menghapus Informasi:", error);
      toast.error(`Gagal menghapus Informasi`);
    }
  };

  // ----

  // Penugasan

  const handleDeleteAssigment = async (idClassroom, idAssignment) => {
    try {
      await deleteAssignment(idClassroom, idAssignment, role_user);
      toast.success(`Berhasil menghapus tugas 😁`);
      fetchClassrooms();
    } catch (error) {
      console.error("Gagal menghapus tugas:", error);
      toast.error(`Gagal menghapus tugas`);
    }
  };

  // ----

  // end modal --

  const fetchClassrooms = async () => {
    try {
      let getClassroomDetails, getAssignments;

      getClassroomDetails = getDetailClassroom(parts[4], role_user);
      getAssignments = await getAssigment2(
        searchTerm,
        currentPage,
        itemsPerPage,
        parts[4],
        role_user
      );

      //     const [response] = await Promise.all([getClassroomDetails]);

      const [response, responseAssigment] = await Promise.all([
        getClassroomDetails,
        getAssignments,
      ]);

      const formatData = (data) => {
        if (Array.isArray(data)) {
          return data;
        } else if (data && typeof data === "object") {
          return [data]; // Convert single object to array
        } else {
          throw new Error("Unexpected response format");
        }
      };

      setKelas(formatData(response.data));
      // KALO UDAH ADA APINYA PERLU GANTI
      setTugas(formatData(responseAssigment.data));
      setTotalPages(responseAssigment.meta.pagination.total_pages);
    } catch (error) {
      setError("Failed to fetch classrooms");
    } finally {
      setLoading(false);
    }
  };

  // recao
  const handleDownloadRecap = async (today, idClassroom, nameClassroom) => {
    try {
      const response = await exportGradesAndAttendance(idClassroom);
      // response is a Blob (Excel file or similar)
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `${today}_${nameClassroom}_Nilai dan Kehadiran.xlsx`
      );
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error exporting grades and attendance:", error);
    }
  };

  // mahasiswa manage

  // Modal tambah mahasiswa
  const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false);

  // Modal konfirmasi hapus mahasiswa

  const [isDeleteStudentModalOpen, setIsDeleteStudentModalOpen] =
    useState(false);
  const [studentToDelete, setStudentToDelete] = useState<{
    student: Student;
    classroomId: number;
  } | null>(null);

  const handleOpenDeleteStudentModal = (student: any, classroomId: number) => {
    setStudentToDelete({ student, classroomId });
    setIsDeleteStudentModalOpen(true);
  };

  const handleCloseDeleteStudentModal = () => {
    setIsDeleteStudentModalOpen(false);
    setStudentToDelete(null);
  };

  const handleConfirmDeleteStudent = async () => {
    if (!studentToDelete) return;
    try {
      await deleteStudentClassroom(
        studentToDelete.classroomId,
        studentToDelete.student.id
      );

      toast.success("Mahasiswa berhasil dihapus dari kelas");
      fetchClassrooms();
    } catch (error) {
      toast.error("Gagal menghapus mahasiswa");
    }
    handleCloseDeleteStudentModal();
  };

  // Modal pindahkan mahasiswa
  const [isMoveStudentModalOpen, setIsMoveStudentModalOpen] = useState(false);
  const [studentToMove, setStudentToMove] = useState<{
    student: Student;
    classroomId: number;
  } | null>(null);
  const [classroomList, setClassroomList] = useState<
    { id: number; name: string }[]
  >([]);
  const [selectedClassroomId, setSelectedClassroomId] = useState<number | null>(
    null
  );

  const handleOpenMoveStudentModal = async (
    student: any,
    classroomId: number
  ) => {
    setStudentToMove({ student, classroomId });
    setIsMoveStudentModalOpen(true);
    setSelectedClassroomId(null);

    // Fetch classroom list except current classroom
    try {
      const response = await getDetailClassroom(parts[4], role_user);
      const classrooms = response.data.filter(
        (classroom) => classroom.id !== classroomId
      );
      setClassroomList(classrooms);
    } catch (error) {
      toast.error("Gagal memuat daftar kelas");
    }
  };

  const handleCloseMoveStudentModal = () => {
    setIsMoveStudentModalOpen(false);
    setStudentToMove(null);
    setSelectedClassroomId(null);
  };

  const handleConfirmMoveStudent = async () => {
    if (!studentToMove || !selectedClassroomId) return;
    try {
      await updateStudentClassroom(
        studentToMove.classroomId,
        studentToMove.student.id,
        selectedClassroomId
      );

      toast.success("Mahasiswa berhasil dipindahkan ke kelas lain");
      fetchClassrooms();
    } catch (error) {
      console.log("Error moving student:", error);
      toast.error("Gagal memindahkan mahasiswa");
    }
    handleCloseMoveStudentModal();
  };

  // State and setter for student search results
  const [studentSearchResults, setStudentSearchResults] = useState<any[]>([]);
  const [searchStudentTerm, setSearchStudentTerm] = useState<string>("");

  const handleAddStudentToClassroom = async () => {
    if (!selectedStudent) return;
    try {
      await addStudentClassroom(kelas[0]?.classroom.id, selectedStudent.id);
      toast.success("Mahasiswa berhasil ditambahkan ke kelas");
      setIsAddStudentModalOpen(false);
      setSearchStudentTerm("");
      setSelectedStudent(null);
      setStudentSearchResults([]);
      fetchClassrooms();
    } catch (error) {
      console.log(error);
      toast.error("Gagal menambahkan mahasiswa");
    }
  };

  const handleSearchStudentChange = async (e) => {
    setSearchStudentTerm(e.target.value);
    setSelectedStudent(null);
    if (e.target.value.length > 2) {
      try {
        // Ganti dengan API search mahasiswa yang benar
        const response = await getAllStudentData(e.target.value, 1, 5);
        setStudentSearchResults(
          Array.isArray(response.data) ? response.data : []
        );
      } catch {
        setStudentSearchResults([]);
      }
    } else {
      setStudentSearchResults([]);
    }
  };

  // pagination info
  let dataInfo = kelas[0]?.class_informations || [];

  const filteredDataInfo = dataInfo.filter((info) =>
    info.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPagesInfo = Math.ceil(filteredDataInfo.length / itemsPerPage);

  const currentDataInfo = filteredDataInfo.slice(
    (currentPageInfo - 1) * itemsPerPage,
    currentPageInfo * itemsPerPage
  );

  useEffect(() => {
    fetchClassrooms();
    console.log(kelas);
  }, [searchTerm, currentPage, currentPageInfo]);

  // tambahkan searchTerm sebagai dependency

  Cookies.set("current_classroom_id", kelas[0]?.classroom.id.toString());

  if (loading) return <SkeletonDetailKelas />;

  if (error) return <p>Kelas Tidak ditemukan</p>;

  return (
    <>
      {kelas.map((kelasItem, index) => (
        <div key={index}>
          <div className="p-4 lg:p-6 gap-x-4 gap-y-6 mt-2 border rounded-[8px] flex lg:flex-row flex-col gap-2">
            <div className="w-full flex lg:flex-row flex-col gap-4">
              <div className="bg-[#ECF2FF] p-6 rounded-[12px] flex items-center justify-center">
                <svg
                  width="80"
                  height="60"
                  viewBox="0 0 93 70"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M90.1409 24.7994L85.7718 22.3963L46.4496 0.550721H45.969C45.7012 0.437468 45.4232 0.349698 45.1389 0.288574H44.3088H43.5223C43.2238 0.349739 42.9314 0.43747 42.6485 0.550721H42.1679L2.84578 22.3963C2.17338 22.7774 1.6141 23.33 1.22498 23.9978C0.835872 24.6656 0.630859 25.4246 0.630859 26.1975C0.630859 26.9704 0.835872 27.7294 1.22498 28.3972C1.6141 29.0649 2.17338 29.6176 2.84578 29.9986L13.7249 36.028V56.7377C13.7249 60.214 15.1059 63.5479 17.564 66.006C20.0221 68.4641 23.356 69.845 26.8323 69.845H61.7853C65.2616 69.845 68.5955 68.4641 71.0536 66.006C73.5117 63.5479 74.8926 60.214 74.8926 56.7377V36.028L83.6309 31.1346V43.6303C83.6309 44.7891 84.0912 45.9004 84.9106 46.7197C85.7299 47.5391 86.8413 47.9994 88 47.9994C89.1588 47.9994 90.2701 47.5391 91.0895 46.7197C91.9088 45.9004 92.3691 44.7891 92.3691 43.6303V28.6005C92.3678 27.8263 92.1608 27.0664 91.7693 26.3985C91.3777 25.7306 90.8158 25.1787 90.1409 24.7994ZM66.1544 56.7377C66.1544 57.8964 65.6941 59.0077 64.8747 59.8271C64.0553 60.6465 62.944 61.1068 61.7853 61.1068H26.8323C25.6735 61.1068 24.5622 60.6465 23.7428 59.8271C22.9235 59.0077 22.4632 57.8964 22.4632 56.7377V40.8777L42.1679 51.8006L42.8233 52.0627H43.2165C43.5792 52.1084 43.9461 52.1084 44.3088 52.0627C44.6714 52.1084 45.0384 52.1084 45.4011 52.0627H45.7943C46.0262 52.0138 46.248 51.9251 46.4496 51.8006L66.1544 40.8777V56.7377ZM44.3088 43.0186L13.987 26.1538L44.3088 9.28897L74.6305 26.1538L44.3088 43.0186Z"
                    fill="#1E3A8A"
                  />
                </svg>
              </div>
              <div className="flex flex-col gap-2 flex-1">
                <h2 className="text-xl font-semibold text-[#1E3A8A]">
                  {kelasItem.classroom.name}
                </h2>
                <div className="flex items-center gap-2 text-gray-600">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 2C8.13 2 5 5.13 5 9C5 13.17 9.42 18.92 11.24 21.11C11.64 21.59 12.37 21.59 12.77 21.11C14.58 18.92 19 13.17 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9C9.5 7.62 10.62 6.5 12 6.5C13.38 6.5 14.5 7.62 14.5 9C14.5 10.38 13.38 11.5 12 11.5Z"
                      fill="currentColor"
                    />
                  </svg>
                  <span>{kelasItem.classroom.room}</span>
                  <span>•</span>
                  <span>{kelasItem.classroom.day}</span>
                  <span>•</span>
                  <span>
                    {new Date(
                      kelasItem.classroom.start_date
                    ).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <p className="text-sm text-gray-700 mt-1">
                  {kelasItem.classroom.description}
                </p>
                <div className="mt-2 flex items-center">
                  <span className="text-sm font-medium bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded">
                    {kelasItem.classroom.period}
                  </span>
                </div>
              </div>
              <div>
                <table className="min-w-max text-sm text-left rtl:text-right text-neutral3 rounded-lg overflow-hidden">
                  <thead className=" text-neutral2 bg-gray-100">
                    <tr>
                      <th scope="col" className="px-6 py-3 w-max">
                        Kontrak Kuliah
                      </th>
                      <th scope="col" className="px-6 py-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-white border-b hover:bg-gray-50">
                      <td className="px-6 py-4 w-max">Presentase UTS</td>
                      <td className="px-6 py-4">
                        {kelasItem.classroom.uts_percent}
                      </td>
                    </tr>
                    <tr className="bg-white border-b hover:bg-gray-50">
                      <td className="px-6 py-4">Presentase UAS</td>
                      <td className="px-6 py-4">
                        {kelasItem.classroom.uas_percent}
                      </td>
                    </tr>
                    <tr className="bg-white border-b hover:bg-gray-50">
                      <td className="px-6 py-4">Presentase Tugas</td>
                      <td className="px-6 py-4">
                        {kelasItem.classroom.task_percent}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            {/* <div className="lg:w-1/2">
              <StudentClassroomGrades classroomId={Number(classroomId)} />
            </div> */}
          </div>

          <div className="p-4 lg:p-6 gap-x-4 gap-y-6 mt-2 border rounded-[8px] flex flex-col gap-2">
            {/* Tab */}
            <div className="flex gap-2 border-b overflow-x-auto scrollbar-hide">
              <div className="flex flex-nowrap">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    id={`section-${section.id}`}
                    onClick={() => {
                      setActiveSection(section.id);
                      const button = document.getElementById(
                        `section-${section.id}`
                      );
                      if (button) {
                        button.scrollIntoView({
                          behavior: "smooth",
                          block: "nearest",
                          inline: "center",
                        });
                      }
                    }}
                    className={`px-4 py-2 whitespace-nowrap 
          ${
            activeSection == section.id
              ? "border-b-2 border-b-[#1E3A8A] text-[#1E3A8A] font-semibold"
              : "text-gray-500 hover:text-[#1E3A8A]"
          }
          `}
                  >
                    {section.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tugas */}
            {activeSection == "Tugas" && (
              <ClassroomAssignment
                classroomId={kelasItem.classroom.id}
                classroomData={kelasItem.classroom}
              />
            )}
          </div>

          {/* <h1 className="text-3xl mb-2 sm:mb-4 sm:text-5xl">
            {kelasItem.classroom.name}
          </h1>

          <div className="flex flex-col lg:flex-row gap-6 2xl:gap-10">
            <div className="w-full">
              <div className="grid grid-cols-2 lg:flex items-center gap-x-2 md:gap-5 text-xs text-neutral2">
                <p>
                  Hari:{" "}
                  <strong className="font-semibold text-primary1">
                    {kelasItem.classroom.day}
                  </strong>
                </p>
                <p>
                  Jam:{" "}
                  <strong className="font-semibold text-primary1">
                    {kelasItem.classroom.time_start} -{" "}
                    {kelasItem.classroom.time_end} WIB
                  </strong>
                </p>
                <p>
                  Dosen:{" "}
                  <strong className="font-semibold text-primary1">
                    {kelasItem.classroom.lecture}
                  </strong>
                </p>
                <p>
                  Kuota:{" "}
                  <strong className="font-semibold text-primary1">
                    {kelasItem.classroom.quota}
                  </strong>
                </p>
              </div>
              <p className="mt-4 text-neutral2">
                {kelasItem.classroom.description}
              </p>
            </div>
            <table className="min-w-max text-sm text-left rtl:text-right text-neutral3 rounded-lg overflow-hidden">
              <thead className=" text-neutral2 bg-gray-100">
                <tr>
                  <th scope="col" className="px-6 py-3 w-max">
                    Kontrak Kuliah
                  </th>
                  <th scope="col" className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody>
                <tr className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4 w-max">Presentase UTS</td>
                  <td className="px-6 py-4">
                    {kelasItem.classroom.uts_percent}
                  </td>
                </tr>
                <tr className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4">Presentase UAS</td>
                  <td className="px-6 py-4">
                    {kelasItem.classroom.uas_percent}
                  </td>
                </tr>
                <tr className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4">Presentase Tugas</td>
                  <td className="px-6 py-4">
                    {kelasItem.classroom.task_percent}
                  </td>
                </tr>
              </tbody>
            </table>
          </div> */}

          <article className="mt-4 mx-auto">
            <section
              id="group-content"
              className="px-2 lg:px-4 py-4 w-full bg-slate-50 rounded-b-lg rounded-tr-lg"
            >
              {/* Pertemuan */}
              {activeSection === "pertemuan" && (
                <div id="pertemuan" className="mx-auto">
                  {/*Pertemuan */}
                  <div className="flex flex-col gap-6 Box-Pertemuan">
                    <div className="flex gap-6 flex-col-reverse md:flex-col-reverse lg:flex-row ">
                      {/* Statistics Chart */}
                      <div className="lg:w-[70%] w-full bg-white shadow-lg rounded-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl">
                        <div id="chart" className="">
                          <div className="p-6 border-b border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800">
                              Statistik Kehadiran
                            </h3>
                          </div>
                          <div className="p-4">
                            {kelas.length > 0 && (
                              <div className="block">
                                <ReactApexChart
                                  options={chartOptions}
                                  series={chartOptions.series}
                                  type="line"
                                  height={180}
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Kontrak Pertemuan */}
                      <div className="lg:w-[30%] gap-6 mb-6 flex flex-col justify-center">
                        <div className="bg-white shadow-lg rounded-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl">
                          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800">
                              Kontrak Pertemuan
                            </h3>
                          </div>
                          <div className="p-0">
                            <div className="divide-y divide-gray-100">
                              <div className="px-6 py-4 flex justify-between items-center hover:bg-gray-50 transition-colors duration-200">
                                <span className="text-sm font-medium text-gray-600">
                                  Maksimal Izin
                                </span>
                                <span className="text-sm font-semibold text-[#1E3A8A]">
                                  {kelasItem.classroom.max_absent}
                                </span>
                              </div>
                              <div className="px-6 py-4 flex justify-between items-center hover:bg-gray-50 transition-colors duration-200">
                                <span className="text-sm font-medium text-gray-600">
                                  Jumlah pertemuan
                                </span>
                                <span className="text-sm font-semibold text-[#1E3A8A]">
                                  {kelasItem.presences.length}
                                </span>
                              </div>
                              <div className="px-6 py-4 flex justify-between items-center hover:bg-gray-50 transition-colors duration-200">
                                <span className="text-sm font-medium text-gray-600">
                                  Pertemuan dimulai
                                </span>
                                <span className="text-sm font-semibold text-[#1E3A8A]">
                                  {
                                    kelasItem.presences[0]
                                      ?.presence_date_formatted
                                  }
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Create Button */}
                        {role_user !== "assistant" &&
                          role_user !== "student" && (
                            <button
                              onClick={() => handleOpenModal("create")}
                              className="flex items-center justify-center gap-2 py-3 px-6 bg-[#1E3A8A] text-white text-sm font-medium rounded-xl transition-all duration-300 hover:bg-[#152A66] transform hover:scale-105 active:scale-95 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none shadow-lg hover:shadow-xl"
                            >
                              <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                                className="transition-transform duration-300 group-hover:rotate-90"
                              >
                                <path
                                  d="M12 5V19M5 12H19"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              Buatkan Pertemuan
                            </button>
                          )}
                      </div>
                    </div>

                    {/* Sesi Pertemuan */}
                    <div className="bg-white shadow-lg rounded-xl border border-gray-100 overflow-hidden">
                      <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-800">
                          Daftar Pertemuan
                        </h3>
                      </div>

                      {isMobile ? (
                        // Mobile Card Layout
                        <div className="p-4">
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {kelasItem.presences.map((presence, index) => (
                              <div
                                key={presence.id}
                                className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all duration-300 hover:border-[#1E3A8A]/30 transform hover:-translate-y-1 animate-fadeIn"
                                style={{ animationDelay: `${index * 150}ms` }}
                              >
                                <div className="flex items-center justify-between mb-3">
                                  <div className="flex items-center gap-3">
                                    <div className="bg-[#1E3A8A]/10 p-2 rounded-lg">
                                      <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                      >
                                        <path
                                          d="M8 2V5M16 2V5M3.5 9.09H20.5M21 8.5V17C21 20 19.5 22 16 22H8C4.5 22 3 20 3 17V8.5C3 5.5 4.5 3.5 8 3.5H16C19.5 3.5 21 5.5 21 8.5Z"
                                          stroke="#1E3A8A"
                                          strokeWidth="1.5"
                                          strokeMiterlimit="10"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                        />
                                      </svg>
                                    </div>
                                    <div>
                                      <h4 className="text-sm font-semibold text-gray-800">
                                        Pertemuan {presence.week}
                                      </h4>
                                      <p className="text-xs text-gray-500">
                                        {presence.presence_date_formatted}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    {today === presence.presence_date ? (
                                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                        <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-1 animate-pulse"></div>
                                        Aktif
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-1"></div>
                                        Menunggu
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="mb-4">
                                  <div className="flex items-center text-xs text-gray-600 mb-1">
                                    <svg
                                      width="14"
                                      height="14"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      xmlns="http://www.w3.org/2000/svg"
                                      className="mr-1"
                                    >
                                      <path
                                        d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22S19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9S10.62 6.5 12 6.5S14.5 7.62 14.5 9S13.38 11.5 12 11.5Z"
                                        fill="currentColor"
                                      />
                                    </svg>
                                    Ruang: {kelasItem.classroom.room}
                                  </div>
                                </div>

                                <div className="flex items-center justify-between gap-2">
                                  <Link
                                    className="flex items-center justify-center flex-1 h-9 gap-2 text-xs font-medium text-[#1E3A8A] bg-[#1E3A8A]/10 rounded-lg hover:bg-[#1E3A8A]/20 transition-all duration-300"
                                    href={`${kelasItem.classroom.id}/${presence.id}`}
                                  >
                                    <svg
                                      width="14"
                                      height="14"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      xmlns="http://www.w3.org/2000/svg"
                                    >
                                      <path
                                        d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.89 22 5.99 22H18C19.1 22 20 21.1 20 20V8L14 2ZM18 20H6V4H13V9H18V20Z"
                                        fill="currentColor"
                                      />
                                    </svg>
                                    Masuk
                                  </Link>

                                  <div className="flex items-center gap-1">
                                    <button
                                      onClick={(e) => {
                                        e.preventDefault();
                                        handleOpenModal("edit", presence);
                                      }}
                                      className="p-2 bg-[#FFC150]/20 rounded-lg text-[#B8860B] hover:bg-[#FFC150]/30 transition-all duration-300 hover:scale-105"
                                    >
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        height="16px"
                                        viewBox="0 0 24 24"
                                        width="16px"
                                        fill="currentColor"
                                      >
                                        <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                                      </svg>
                                    </button>

                                    {role_user !== "assistant" &&
                                      role_user !== "student" && (
                                        <button
                                          onClick={() =>
                                            handleOpenDeleteModal(() =>
                                              handleDeletePresence(
                                                String(presence.id)
                                              )
                                            )
                                          }
                                          className="p-2 bg-red-100 rounded-lg text-red-600 hover:bg-red-200 transition-all duration-300 hover:scale-105"
                                        >
                                          <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            height="16px"
                                            viewBox="0 0 24 24"
                                            width="16px"
                                            fill="currentColor"
                                          >
                                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                                          </svg>
                                        </button>
                                      )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        // Desktop Table Layout
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                  No
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                  Sesi Pertemuan
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                  Tanggal
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                  Ruang
                                </th>
                                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                  Status
                                </th>
                                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                  Aksi
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                              {kelasItem.presences.map((presence, index) => (
                                <tr
                                  key={presence.id}
                                  className="hover:bg-gray-50 transition-colors duration-200"
                                >
                                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                    <div className="flex items-center justify-center w-8 h-8 bg-[#1E3A8A]/10 rounded-full text-[#1E3A8A] font-semibold">
                                      {index + 1}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                      <div className="bg-[#1E3A8A]/10 p-2 rounded-lg">
                                        <svg
                                          width="16"
                                          height="16"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          xmlns="http://www.w3.org/2000/svg"
                                        >
                                          <path
                                            d="M8 2V5M16 2V5M3.5 9.09H20.5M21 8.5V17C21 20 19.5 22 16 22H8C4.5 22 3 20 3 17V8.5C3 5.5 4.5 3.5 8 3.5H16C19.5 3.5 21 5.5 21 8.5Z"
                                            stroke="#1E3A8A"
                                            strokeWidth="1.5"
                                            strokeMiterlimit="10"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                          />
                                        </svg>
                                      </div>
                                      <span className="text-sm font-semibold text-gray-800">
                                        Pertemuan {presence.week}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 text-sm text-gray-600">
                                    {presence.presence_date_formatted}
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex items-center gap-1 text-sm text-gray-600">
                                      <svg
                                        width="14"
                                        height="14"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                      >
                                        <path
                                          d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22S19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9S10.62 6.5 12 6.5S14.5 7.62 14.5 9S13.38 11.5 12 11.5Z"
                                          fill="currentColor"
                                        />
                                      </svg>
                                      {kelasItem.classroom.room}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    {today === presence.presence_date ? (
                                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                        <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                                        Aktif
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-2"></div>
                                        Menunggu
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex items-center justify-center gap-2">
                                      <Link
                                        className="flex items-center justify-center gap-1 px-4 py-2 text-xs font-medium text-[#1E3A8A] bg-[#1E3A8A]/10 rounded-lg hover:bg-[#1E3A8A]/20 transition-all duration-300 hover:scale-105"
                                        href={`${kelasItem.classroom.id}/${presence.id}`}
                                      >
                                        <svg
                                          width="14"
                                          height="14"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          xmlns="http://www.w3.org/2000/svg"
                                        >
                                          <path
                                            d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.89 22 5.99 22H18C19.1 22 20 21.1 20 20V8L14 2ZM18 20H6V4H13V9H18V20Z"
                                            fill="currentColor"
                                          />
                                        </svg>
                                        Masuk
                                      </Link>

                                      <button
                                        onClick={(e) => {
                                          e.preventDefault();
                                          handleOpenModal("edit", presence);
                                        }}
                                        className="p-2 bg-[#FFC150]/20 rounded-lg text-[#B8860B] hover:bg-[#FFC150]/30 transition-all duration-300 hover:scale-105"
                                      >
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          height="16px"
                                          viewBox="0 0 24 24"
                                          width="16px"
                                          fill="currentColor"
                                        >
                                          <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                                        </svg>
                                      </button>

                                      {role_user !== "assistant" &&
                                        role_user !== "student" && (
                                          <button
                                            onClick={() =>
                                              handleOpenDeleteModal(() =>
                                                handleDeletePresence(
                                                  String(presence.id)
                                                )
                                              )
                                            }
                                            className="p-2 bg-red-100 rounded-lg text-red-600 hover:bg-red-200 transition-all duration-300 hover:scale-105"
                                          >
                                            <svg
                                              xmlns="http://www.w3.org/2000/svg"
                                              height="16px"
                                              viewBox="0 0 24 24"
                                              width="16px"
                                              fill="currentColor"
                                            >
                                              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                                            </svg>
                                          </button>
                                        )}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {/* Modal */}
                    <Modal
                      title={
                        modalMode === "edit"
                          ? "Edit Pertemuan"
                          : "Buat Presensi Baru"
                      }
                      isOpen={isModalOpen}
                      onClose={handleCloseModal}
                    >
                      {modalMode === "edit" && selectedMeeting && (
                        <EditForm
                          user={selectedMeeting}
                          onSave={handleSaveMeeting}
                        />
                      )}
                      {modalMode === "create" && (
                        <PostFormPresence
                          idClassroom={kelasItem.classroom.id}
                          onSave={(date) =>
                            handleAddPresence(kelasItem.classroom.id, date)
                          }
                        />
                      )}
                    </Modal>
                  </div>
                </div>
              )}

              {/* Mahasiswa */}
              {activeSection === "mahasiswa" && (
                <div id="mahasiswa" className="mx-auto">
                  {isMobile ? (
                    <div className="overflow-auto">
                      <div className="flex flex-col gap-4 mb-6">
                        <div className="flex flex-col gap-2">
                          <h3 className="text-lg font-semibold text-[#1E3A8A]">
                            Informasi Mahasiswa
                          </h3>
                          <p className="text-sm text-[#888888]">
                            Berikut list Mahasiswa pada kelas
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            handleDownloadRecap(
                              today,
                              kelasItem.classroom.id,
                              kelasItem.classroom.name
                            );
                          }}
                          className="flex items-center gap-2 bg-primary1 text-white fill-white hover:bg-primary2 focus:ring-primary5 px-4 py-2 lg:px-5 lg:py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            height="20px"
                            viewBox="0 0 24 24"
                            width="20px"
                            fill="currentColor"
                          >
                            <path d="M0 0h24v24H0z" fill="none" />
                            <path d="M5 20h14v-2H5v2zm7-18c-1.1 0-2 .9-2 2v8H8l4 4 4-4h-2V4c0-1.1-.9-2-2-2z" />
                          </svg>
                          <p>Download Rekap Nilai & Absensi</p>
                        </button>
                        {role_user === "lecture" ||
                          (role_user === "assistant" && (
                            <button
                              className="flex items-center gap-2 bg-[#1E3A8A] text-white px-4 py-2 rounded-[8px] font-medium transition-all duration-300 hover:bg-[#152A66] transform hover:scale-105 active:scale-95 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none"
                              onClick={() => setIsAddStudentModalOpen(true)}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                height="20px"
                                viewBox="0 0 24 24"
                                width="20px"
                                className="fill-white"
                              >
                                <path d="M18 13h-5v5c0 .55-.45 1-1 1s-1-.45-1-1v-5H6c-.55 0-1-.45-1-1s.45-1 1-1h5V6c0-.55.45-1 1-1s1 .45 1 1v5h5c.55 0 1 .45 1 1s-.45 1-1 1z" />
                              </svg>
                              <span>Tambah Mahasiswa</span>
                            </button>
                          ))}
                      </div>

                      <section className="flex flex-col gap-4">
                        {kelas.flatMap((kelasItem) =>
                          kelasItem.students.map((student, index) => (
                            <div
                              key={student.id}
                              className="w-full flex flex-col gap-4 border p-4 rounded-[12px] bg-white transition-all duration-300 hover:shadow-md hover:border-[#1E3A8A]/30 transform hover:-translate-y-1 animate-fadeIn"
                              style={{ animationDelay: `${index * 150}ms` }}
                            >
                              <div className="flex flex-row gap-3 items-start">
                                <div className="bg-[#F0F5FE] p-4 aspect-square flex justify-center items-center rounded-[8px] min-w-[60px]">
                                  <svg
                                    width="24"
                                    height="24"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <path
                                      d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
                                      fill="#1E3A8A"
                                    />
                                  </svg>
                                </div>
                                <div className="flex flex-col gap-2 flex-1">
                                  <div className="flex flex-col gap-1">
                                    <p className="font-medium text-[#1E3A8A]">
                                      {student.name}
                                    </p>
                                    <p className="text-sm text-[#888888]">
                                      {student.identity_code}
                                    </p>
                                    <p className="text-xs text-[#888888]">
                                      Semester {student.semester}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              <div className="bg-[#FFC150]/10 p-4 rounded-[8px]">
                                <p className="font-semibold text-sm mb-3 text-[#1E3A8A]">
                                  Penilaian:
                                </p>
                                <div className="grid grid-cols-3 gap-2 mb-4">
                                  <div className="bg-green-100 text-green-700 p-2 rounded-[6px] text-center">
                                    <div className="text-xs font-medium">
                                      Tugas
                                    </div>
                                    <div className="font-semibold">
                                      {student.task_score ?? "-"}
                                    </div>
                                  </div>
                                  <div className="bg-red-100 text-red-700 p-2 rounded-[6px] text-center">
                                    <div className="text-xs font-medium">
                                      UTS
                                    </div>
                                    <div className="font-semibold">
                                      {student.uts_score ?? "-"}
                                    </div>
                                  </div>
                                  <div className="bg-blue-100 text-blue-700 p-2 rounded-[6px] text-center">
                                    <div className="text-xs font-medium">
                                      UAS
                                    </div>
                                    <div className="font-semibold">
                                      {student.uas_score ?? "-"}
                                    </div>
                                  </div>
                                </div>
                                <div className="text-center mb-4">
                                  <p className="text-xs text-[#888888] mb-1">
                                    Nilai Akhir:
                                  </p>
                                  <p className="text-xl font-bold text-[#1E3A8A]">
                                    {student.calculated_score ?? "-"}
                                  </p>
                                </div>
                                {role_user !== "assistant" && (
                                  <button
                                    onClick={() =>
                                      handleScoreConfirmation(
                                        kelasItem.classroom.id,
                                        student.id,
                                        student.saved_score
                                      )
                                    }
                                    className={`w-full py-2 px-4 rounded-[8px] font-medium transition-all duration-300 transform hover:scale-105 active:scale-95 focus:ring-2 focus:outline-none ${
                                      student.saved_score
                                        ? "bg-red-500 hover:bg-red-600 text-white focus:ring-red-500/50"
                                        : "bg-[#1E3A8A] hover:bg-[#152A66] text-white focus:ring-[#1E3A8A]/50"
                                    }`}
                                  >
                                    {student.saved_score
                                      ? "Cancel"
                                      : "Konfirmasi"}
                                  </button>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </section>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-row justify-between items-center mb-8">
                        <div>
                          <h3 className="text-lg font-semibold text-[#1E3A8A]">
                            Informasi Mahasiswa
                          </h3>
                          <p className="text-sm text-[#888888]">
                            Berikut list Mahasiswa pada kelas
                          </p>
                        </div>
                        <div className="flex flex-row gap-4">
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              handleDownloadRecap(
                                today,
                                kelasItem.classroom.id,
                                kelasItem.classroom.name
                              );
                            }}
                            className="flex items-center gap-2 bg-primary1 text-white fill-white hover:bg-primary2 focus:ring-primary5 px-4 py-2 lg:px-5 lg:py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              height="20px"
                              viewBox="0 0 24 24"
                              width="20px"
                              fill="currentColor"
                            >
                              <path d="M0 0h24v24H0z" fill="none" />
                              <path d="M5 20h14v-2H5v2zm7-18c-1.1 0-2 .9-2 2v8H8l4 4 4-4h-2V4c0-1.1-.9-2-2-2z" />
                            </svg>
                            <p>Download Rekap Nilai & Absensi</p>
                          </button>
                          <button
                            className={`flex items-center gap-2 bg-[#1E3A8A] text-white px-4 py-2 rounded-[8px] font-medium transition-all duration-300 hover:bg-[#152A66] transform hover:scale-105 active:scale-95 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none ${
                              role_user === "lecture" ||
                              role_user === "assistant"
                                ? "hidden"
                                : ""
                            }`}
                            onClick={() => setIsAddStudentModalOpen(true)}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              height="20px"
                              viewBox="0 0 24 24"
                              width="20px"
                              className="fill-white"
                            >
                              <path d="M18 13h-5v5c0 .55-.45 1-1 1s-1-.45-1-1v-5H6c-.55 0-1-.45-1-1s.45-1 1-1h5V6c0-.55.45-1 1-1s1 .45 1 1v5h5c.55 0 1 .45 1 1s-.45 1-1 1z" />
                            </svg>
                            <span>Tambah Mahasiswa</span>
                          </button>
                        </div>
                      </div>

                      <div className="bg-white rounded-[12px] shadow-sm border border-gray-200 overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
                            <tr>
                              <th className="px-6 py-4 text-left font-medium">
                                No
                              </th>
                              <th className="px-6 py-4 text-left font-medium">
                                Nama
                              </th>
                              <th className="px-6 py-4 text-left font-medium">
                                NIM
                              </th>
                              <th className="px-6 py-4 text-center font-medium">
                                Nilai Tugas
                              </th>
                              <th className="px-6 py-4 text-center font-medium">
                                Nilai UTS
                              </th>
                              <th className="px-6 py-4 text-center font-medium">
                                Nilai UAS
                              </th>
                              <th className="px-6 py-4 text-center font-medium">
                                Nilai Akhir
                              </th>
                              <th
                                className={`px-6 py-4 text-center font-medium ${
                                  role_user === "assistant" ? "hidden" : ""
                                }`}
                              >
                                Aksi
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {kelas.flatMap((kelasItem) =>
                              kelasItem.students.map((student, index) => (
                                <tr
                                  key={student.id}
                                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200"
                                >
                                  <td className="px-6 py-4 text-[#888888]">
                                    {index + 1}
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex flex-col gap-1">
                                      <p className="font-medium text-[#1E3A8A]">
                                        {student.name}
                                      </p>
                                      <p className="text-xs text-[#888888]">
                                        Semester {student.semester}
                                      </p>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 text-[#888888]">
                                    {student.identity_code}
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    <span className="inline-block bg-green-100 text-green-700 px-2 py-1 rounded-[6px] text-xs font-medium">
                                      {student.task_score ?? "-"}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    <span className="inline-block bg-red-100 text-red-700 px-2 py-1 rounded-[6px] text-xs font-medium">
                                      {student.uts_score ?? "-"}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    <span className="inline-block bg-blue-100 text-blue-700 px-2 py-1 rounded-[6px] text-xs font-medium">
                                      {student.uas_score ?? "-"}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    <span className="text-lg font-bold text-[#1E3A8A]">
                                      {student.calculated_score ?? "-"}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div
                                      className={`flex flex-col gap-2 ${
                                        role_user === "assistant"
                                          ? "hidden"
                                          : ""
                                      }`}
                                    >
                                      <button
                                        onClick={() =>
                                          handleScoreConfirmation(
                                            kelasItem.classroom.id,
                                            student.id,
                                            student.saved_score
                                          )
                                        }
                                        className={`px-3 py-1.5 rounded-[6px] text-xs font-medium transition-all duration-300 hover:scale-105 focus:ring-2 focus:outline-none ${
                                          student.saved_score
                                            ? "bg-red-500 hover:bg-red-600 text-white focus:ring-red-500/50"
                                            : "bg-green-600 hover:bg-green-700 text-white focus:ring-green-600/50"
                                        }`}
                                      >
                                        {student.saved_score
                                          ? "Batalkan Nilai"
                                          : "Konfirmasi Nilai"}
                                      </button>
                                      {role_user !== "lecture" && (
                                        <div className="flex gap-2">
                                          <button
                                            onClick={() =>
                                              handleOpenDeleteStudentModal(
                                                student,
                                                kelasItem.classroom.id
                                              )
                                            }
                                            className="flex-1 bg-red-600 hover:bg-red-700 text-white py-1.5 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-red-600/50 focus:outline-none flex items-center justify-center"
                                            title="Hapus Mahasiswa"
                                          >
                                            <svg
                                              xmlns="http://www.w3.org/2000/svg"
                                              height="16px"
                                              viewBox="0 0 24 24"
                                              width="16px"
                                              className="fill-white"
                                            >
                                              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                                            </svg>
                                          </button>
                                          <button
                                            onClick={() =>
                                              handleOpenMoveStudentModal(
                                                student,
                                                kelasItem.classroom.id
                                              )
                                            }
                                            className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white py-1.5 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-yellow-600/50 focus:outline-none flex items-center justify-center"
                                            title="Pindahkan Mahasiswa"
                                          >
                                            <svg
                                              xmlns="http://www.w3.org/2000/svg"
                                              height="16px"
                                              width="16px"
                                              viewBox="0 0 22 22"
                                              className="fill-white"
                                            >
                                              <path d="M19 10v2h-1v1h-1v1h-1v1h-1v1h-2v-2h1v-1h1v-1H7v1h1v1h1v2H7v-1H6v-1H5v-1H4v-1H3v-2h1V9h1V8h1V7h1V6h2v2H8v1H7v1h8V9h-1V8h-1V6h2v1h1v1h1v1h1v1" />
                                            </svg>
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Asisten */}
              {activeSection === "asisten" && (
                <div id="asisten" className="mx-auto w-full">
                  <div className="flex flex-col md:flex-row items-center justify-between mb-6 gap-4">
                    <div className="text-center md:text-left">
                      <h3 className="text-lg font-semibold text-[#1E3A8A]">
                        Informasi Asisten
                      </h3>
                      <p className="text-sm text-[#888888]">
                        Berikut list asisten pada kelas
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handleOpenModalAssist();
                      }}
                      className={`${
                        role_user === "lecture" || role_user === "assistant"
                          ? "hidden"
                          : ""
                      } flex items-center gap-2 bg-[#1E3A8A] text-white px-4 py-2 rounded-[8px] font-medium transition-all duration-300 hover:bg-[#152A66] transform hover:scale-105 active:scale-95 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        height="20px"
                        viewBox="0 0 24 24"
                        width="20px"
                        className="fill-white"
                      >
                        <path d="M18 13h-5v5c0 .55-.45 1-1 1s-1-.45-1-1v-5H6c-.55 0-1-.45-1-1s.45-1 1-1h5V6c0-.55.45-1 1-1s1 .45 1 1v5h5c.55 0 1 .45 1 1s-.45 1-1 1z" />
                      </svg>
                      <span>Tambah Asisten</span>
                    </button>
                  </div>

                  {isMobile ? (
                    <section className="flex flex-col gap-4">
                      {kelas.flatMap((kelasItem) =>
                        kelasItem.assistants.map((asisten, index) => (
                          <div
                            key={asisten.id}
                            className="w-full flex flex-col gap-4 border p-4 rounded-[12px] bg-white transition-all duration-300 hover:shadow-md hover:border-[#1E3A8A]/30 transform hover:-translate-y-1 animate-fadeIn"
                            style={{ animationDelay: `${index * 150}ms` }}
                          >
                            <div className="flex flex-row gap-3 items-center">
                              <div className="bg-[#F0F5FE] p-4 aspect-square flex justify-center items-center rounded-[8px] min-w-[60px]">
                                <svg
                                  width="24"
                                  height="24"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
                                    fill="#1E3A8A"
                                  />
                                </svg>
                              </div>
                              <div className="flex flex-col gap-1 flex-1">
                                <p className="font-medium text-[#1E3A8A]">
                                  {asisten.name}
                                </p>
                                <p className="text-sm text-[#888888]">
                                  {asisten.nim}
                                </p>
                              </div>
                              {role_user !== "lecture" &&
                                role_user !== "assistant" && (
                                  <button
                                    onClick={() =>
                                      handleOpenDeleteModal(() =>
                                        handleDeleteAssist(
                                          kelasItem.classroom.id,
                                          asisten.id
                                        )
                                      )
                                    }
                                    className="bg-red-500 hover:bg-red-600 p-2 rounded-[8px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-red-500/50 focus:outline-none"
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      height="18px"
                                      viewBox="0 0 24 24"
                                      width="18px"
                                      className="fill-white"
                                    >
                                      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                                    </svg>
                                  </button>
                                )}
                            </div>
                          </div>
                        ))
                      )}
                    </section>
                  ) : (
                    <div className="bg-white rounded-[12px] shadow-sm border border-gray-200 overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
                          <tr>
                            <th className="px-6 py-4 text-left font-medium">
                              No
                            </th>
                            <th className="px-6 py-4 text-left font-medium">
                              Nama
                            </th>
                            <th className="px-6 py-4 text-left font-medium">
                              NIM
                            </th>
                            <th
                              className={`px-6 py-4 text-center font-medium ${
                                role_user === "lecture" ||
                                role_user === "assistant"
                                  ? "hidden"
                                  : ""
                              }`}
                            >
                              Aksi
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {kelas.flatMap((kelasItem) =>
                            kelasItem.assistants.map((asisten, index) => (
                              <tr
                                key={asisten.id}
                                className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200"
                              >
                                <td className="px-6 py-4 text-[#888888]">
                                  {index + 1}
                                </td>
                                <td className="px-6 py-4">
                                  <p className="font-medium text-[#1E3A8A]">
                                    {asisten.name}
                                  </p>
                                </td>
                                <td className="px-6 py-4 text-[#888888]">
                                  {asisten.nim}
                                </td>
                                <td
                                  className={`px-6 py-4 text-center ${
                                    role_user === "lecture" ||
                                    role_user === "assistant"
                                      ? "hidden"
                                      : ""
                                  }`}
                                >
                                  <button
                                    onClick={() =>
                                      handleOpenDeleteModal(() =>
                                        handleDeleteAssist(
                                          kelasItem.classroom.id,
                                          asisten.id
                                        )
                                      )
                                    }
                                    className="bg-red-500 hover:bg-red-600 p-2 rounded-[8px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-red-500/50 focus:outline-none"
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      height="18px"
                                      viewBox="0 0 24 24"
                                      width="18px"
                                      className="fill-white"
                                    >
                                      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                                    </svg>
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <Modal
                    title={
                      selectedAssistant?.id
                        ? "Update Asisten"
                        : "Tambah Asisten"
                    }
                    isOpen={isModalOpen}
                    onClose={handleCloseModalInfo}
                  >
                    <PostFormAsisten
                      idClassroom={kelasItem.classroom.id}
                      user={selectedAssistant}
                      onSave={(postedUser) =>
                        handleSaveAssist(postedUser, kelasItem.classroom.id)
                      }
                    />
                  </Modal>
                </div>
              )}

              {/* Tugas */}
              {activeSection === "tugas" && (
                <div id="tugas" className="mx-auto mt-4 w-full">
                  <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-6">
                    <div>
                      <h3 className="text-lg font-semibold text-[#1E3A8A]">
                        Tabel Penugasan
                      </h3>
                      <p className="text-sm text-[#888888]">
                        Kelola tugas dan penugasan kelas
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                      <input
                        type="text"
                        onChange={handleSearchChange}
                        className="px-4 py-2 border border-gray-200 rounded-[8px] text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/50 focus:border-[#1E3A8A] transition-all duration-300"
                        placeholder="Cari Tugas"
                      />
                      <Link
                        href={{
                          pathname: `${kelasItem.classroom.id}/tambah-tugas`,
                          query: { idClassroom: `${kelasItem.classroom.id}` },
                        }}
                        className="flex items-center gap-2 bg-[#1E3A8A] text-white px-4 py-2 rounded-[8px] font-medium transition-all duration-300 hover:bg-[#152A66] transform hover:scale-105 active:scale-95 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none justify-center"
                      >
                        + Tambah Tugas
                      </Link>
                    </div>
                  </div>

                  {isMobile ? (
                    <section className="flex flex-col gap-4">
                      {tugas.map((tugasItem, index) => (
                        <div
                          key={tugasItem.id}
                          className="w-full flex flex-col gap-4 border p-4 rounded-[12px] bg-white transition-all duration-300 hover:shadow-md hover:border-[#1E3A8A]/30 transform hover:-translate-y-1 animate-fadeIn"
                          style={{ animationDelay: `${index * 150}ms` }}
                        >
                          <div className="flex flex-row gap-3">
                            <div className="bg-[#F0F5FE] p-4 aspect-square flex justify-center items-center rounded-[8px] min-w-[60px]">
                              <svg
                                width="24"
                                height="24"
                                viewBox="0 0 36 46"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  fillRule="evenodd"
                                  clipRule="evenodd"
                                  d="M13.773 0.633546H22.2274C25.0407 0.633504 27.3083 0.633462 29.0916 0.877425C30.9432 1.13072 32.5023 1.67259 33.7405 2.93242C34.9788 4.19225 35.5112 5.77849 35.7603 7.66244C36 9.47703 36 11.7842 36 14.6466V31.6205C36 34.483 36 36.7901 35.7603 38.6048C35.5112 40.4887 34.9788 42.0748 33.7405 43.3348C32.5023 44.5946 30.9432 45.1365 29.0916 45.3897C27.3083 45.6335 25.0405 45.6335 22.2274 45.6335H13.7731C10.9598 45.6335 8.69215 45.6335 6.90871 45.3897C5.05708 45.1365 3.49803 44.5946 2.25983 43.3348C1.0216 42.0748 0.489036 40.4887 0.240084 38.6048C0.160473 38.0022 0.107297 37.3456 0.0717908 36.6323C-0.0086014 36.374 -0.024256 36.0919 0.0389799 35.8106C0.000326574 34.5717 0.000347216 33.1782 0.000388358 31.6205V14.6466C0.000347216 11.7842 0.000305936 9.47703 0.240084 7.66244C0.489036 5.77849 1.0216 4.19225 2.25983 2.93242C3.49803 1.67259 5.05708 1.13072 6.90869 0.877425C8.69215 0.633462 10.9598 0.633504 13.773 0.633546Z"
                                  fill="#1E3A8A"
                                />
                              </svg>
                            </div>
                            <div className="flex flex-col gap-2 flex-1">
                              <div className="flex flex-col gap-1">
                                <p className="font-medium text-[#1E3A8A]">
                                  {tugasItem.title}
                                </p>
                                <span className="inline-block bg-blue-100 text-blue-700 px-2 py-1 rounded-[6px] text-xs font-medium w-fit">
                                  {tugasItem.type}
                                </span>
                              </div>
                              <p className="text-sm text-[#888888]">
                                {tugasItem.description}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-col gap-3">
                            <div className="flex justify-between text-xs">
                              <div className="flex items-center gap-2 text-green-700 bg-green-100 px-3 py-2 rounded-[6px]">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  height="16px"
                                  viewBox="0 -960 960 960"
                                  width="16px"
                                  className="fill-current"
                                >
                                  <path d="M320-160h320v-120q0-66-47-113t-113-47q-66 0-113 47t-47 113v120ZM160-80v-80h80v-120q0-61 28.5-114.5T348-480q-51-32-79.5-85.5T240-680v-120h-80v-80h640v80h-80v120q0 61-28.5 114.5T612-480q51 32 79.5 85.5T720-280v120h80v80H160Z" />
                                </svg>
                                <div>
                                  <div>
                                    {dayFormated(tugasItem.start_time)} -{" "}
                                    {hourFormated(tugasItem.start_time)}
                                  </div>
                                  <div className="font-semibold">
                                    {dateFormated(tugasItem.start_time)}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 text-red-700 bg-red-100 px-3 py-2 rounded-[6px]">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  height="16px"
                                  viewBox="0 -960 960 960"
                                  width="16px"
                                  className="fill-current"
                                >
                                  <path d="M480-516q65 0 110.5-45.5T636-672v-120H324v120q0 65 45.5 110.5T480-516ZM192-96v-72h60v-120q0-59 28-109.5t78-82.5q-49-32-77.5-82.5T252-672v-120h-60v-72h576v72h-60v120q0 59-28.5 109.5T602-480q50 32 78 82.5T708-288v120h60v72H192Z" />
                                </svg>
                                <div>
                                  <div>
                                    {dayFormated(tugasItem.deadline)} -{" "}
                                    {hourFormated(tugasItem.deadline)}
                                  </div>
                                  <div className="font-semibold">
                                    {dateFormated(tugasItem.deadline)}
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              <div className="flex-1 bg-[#FFC150]/25 py-2 px-3 rounded-[6px] text-center">
                                <p className="text-xs text-[#1E3A8A] font-medium">
                                  Terkumpul: {tugasItem.student.total_submitted}
                                  /{tugasItem.student.student_need_to_submit}
                                </p>
                              </div>
                              <div className="flex-1 bg-blue-100 py-2 px-3 rounded-[6px] text-center">
                                {tugasItem.file === null ? (
                                  <p className="text-xs text-blue-700">
                                    Tidak ada file
                                  </p>
                                ) : (
                                  <a
                                    href={tugasItem.file}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-blue-700 hover:text-blue-800"
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      height="16px"
                                      viewBox="0 -960 960 960"
                                      width="16px"
                                      fill="currentColor"
                                      className="mx-auto"
                                    >
                                      <path d="M320-240h320v-80H320v80Zm0-160h320v-80H320v80ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h320l240 240v480q0 33-23.5 56.5T720-80H240Zm280-520h200L520-800v200Z" />
                                    </svg>
                                  </a>
                                )}
                              </div>
                            </div>

                            <div className="flex gap-2">
                              <Link
                                href={{
                                  pathname: `${kelasItem.classroom.id}/tambah-tugas`,
                                  query: {
                                    idClassroom: kelasItem.classroom.id,
                                    idAssignment: tugasItem.id,
                                  },
                                }}
                                className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-2 px-3 rounded-[6px] text-xs font-medium transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-yellow-500/50 focus:outline-none text-center"
                              >
                                Edit
                              </Link>
                              <button
                                onClick={() =>
                                  handleOpenDeleteModal(() =>
                                    handleDeleteAssigment(
                                      kelasItem.classroom.id,
                                      tugasItem.id
                                    )
                                  )
                                }
                                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 px-3 rounded-[6px] text-xs font-medium transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-red-500/50 focus:outline-none"
                              >
                                Hapus
                              </button>
                              <Link
                                href={{
                                  pathname: `${kelasItem.classroom.id}/penilaian`,
                                  query: {
                                    idClassroom: kelasItem.classroom.id,
                                    idAssignment: tugasItem.id,
                                  },
                                }}
                                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-3 rounded-[6px] text-xs font-medium transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-green-600/50 focus:outline-none text-center"
                              >
                                Penilaian
                              </Link>
                            </div>
                          </div>
                        </div>
                      ))}
                    </section>
                  ) : (
                    <>
                      <div className="overflow-x-scroll bg-white rounded-[12px] shadow-sm border border-gray-200">
                        <table className="w-full text-sm">
                          <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
                            <tr className="text-center">
                              <th className="px-6 py-4 text-left font-medium">
                                No
                              </th>
                              <th className="px-6 py-4 text-left font-medium">
                                Nama Tugas
                              </th>
                              <th className="px-6 py-4 text-left font-medium">
                                Deskripsi
                              </th>
                              <th className="px-6 py-4 text-center font-medium">
                                Tanggal Mulai
                              </th>
                              <th className="px-6 py-4 text-center font-medium">
                                Tanggal Selesai
                              </th>
                              <th className="px-6 py-4 text-center font-medium">
                                File
                              </th>
                              <th className="px-6 py-4 text-center font-medium">
                                Jenis
                              </th>
                              <th className="px-6 py-4 text-center font-medium">
                                Terkumpul
                              </th>
                              <th className="px-6 py-4 text-center font-medium">
                                Aksi
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {tugas.length === 0 ? (
                              <tr>
                                <td
                                  colSpan={9}
                                  className="px-6 py-8 text-center text-[#888888]"
                                >
                                  <div className="flex flex-col items-center gap-2">
                                    <svg
                                      width="48"
                                      height="48"
                                      viewBox="0 0 36 46"
                                      fill="none"
                                      xmlns="http://www.w3.org/2000/svg"
                                      className="opacity-30"
                                    >
                                      <path
                                        fillRule="evenodd"
                                        clipRule="evenodd"
                                        d="M13.773 0.633546H22.2274C25.0407 0.633504 27.3083 0.633462 29.0916 0.877425C30.9432 1.13072 32.5023 1.67259 33.7405 2.93242C34.9788 4.19225 35.5112 5.77849 35.7603 7.66244C36 9.47703 36 11.7842 36 14.6466V31.6205C36 34.483 36 36.7901 35.7603 38.6048C35.5112 40.4887 34.9788 42.0748 33.7405 43.3348C32.5023 44.5946 30.9432 45.1365 29.0916 45.3897C27.3083 45.6335 25.0405 45.6335 22.2274 45.6335H13.7731C10.9598 45.6335 8.69215 45.6335 6.90871 45.3897C5.05708 45.1365 3.49803 44.5946 2.25983 43.3348C1.0216 42.0748 0.489036 40.4887 0.240084 38.6048C0.160473 38.0022 0.107297 37.3456 0.0717908 36.6323C-0.0086014 36.374 -0.024256 36.0919 0.0389799 35.8106C0.000326574 34.5717 0.000347216 33.1782 0.000388358 31.6205V14.6466C0.000347216 11.7842 0.000305936 9.47703 0.240084 7.66244C0.489036 5.77849 1.0216 4.19225 2.25983 2.93242C3.49803 1.67259 5.05708 1.13072 6.90869 0.877425C8.69215 0.633462 10.9598 0.633504 13.773 0.633546Z"
                                        fill="currentColor"
                                      />
                                    </svg>
                                    <p>Tidak ada tugas diberikan</p>
                                  </div>
                                </td>
                              </tr>
                            ) : (
                              tugas.map((tugasItem, index) => (
                                <tr
                                  key={tugasItem.id}
                                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200"
                                >
                                  <td className="px-6 py-4 text-[#888888]">
                                    {index + 1}
                                  </td>
                                  <td className="px-6 py-4">
                                    <p className="font-semibold text-[#1E3A8A]">
                                      {tugasItem.title}
                                    </p>
                                  </td>
                                  <td className="px-6 py-4 text-[#888888] max-w-xs">
                                    <p className="truncate">
                                      {tugasItem.description}
                                    </p>
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    <div className="bg-green-100 text-green-700 px-2 py-1 rounded-[6px] text-xs">
                                      <div>
                                        {dayFormated(tugasItem.start_time)} -{" "}
                                        {hourFormated(tugasItem.start_time)}
                                      </div>
                                      <div className="font-semibold">
                                        {dateFormated(tugasItem.start_time)}
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    <div className="bg-red-100 text-red-700 px-2 py-1 rounded-[6px] text-xs">
                                      <div>
                                        {dayFormated(tugasItem.deadline)} -{" "}
                                        {hourFormated(tugasItem.deadline)}
                                      </div>
                                      <div className="font-semibold">
                                        {dateFormated(tugasItem.deadline)}
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    {tugasItem.file === null ? (
                                      <span className="text-[#888888] text-xs">
                                        Tidak ada file
                                      </span>
                                    ) : (
                                      <a
                                        href={tugasItem.file}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-600 hover:text-blue-800"
                                      >
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          height="24px"
                                          viewBox="0 -960 960 960"
                                          width="24px"
                                          fill="currentColor"
                                          className="mx-auto"
                                        >
                                          <path d="M320-240h320v-80H320v80Zm0-160h320v-80H320v80ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h320l240 240v480q0 33-23.5 56.5T720-80H240Zm280-520h200L520-800v200Z" />
                                        </svg>
                                      </a>
                                    )}
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-[6px] text-xs font-medium">
                                      {tugasItem.type}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    <span className="bg-[#FFC150]/25 text-[#1E3A8A] px-2 py-1 rounded-[6px] text-xs font-semibold">
                                      {tugasItem.student.total_submitted} /{" "}
                                      {tugasItem.student.student_need_to_submit}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex gap-1 justify-center">
                                      <Link
                                        href={{
                                          pathname: `${kelasItem.classroom.id}/tambah-tugas`,
                                          query: {
                                            idClassroom: kelasItem.classroom.id,
                                            idAssignment: tugasItem.id,
                                          },
                                        }}
                                        className="bg-yellow-500 hover:bg-yellow-600 p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-yellow-500/50 focus:outline-none"
                                      >
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          height="16px"
                                          viewBox="0 0 24 24"
                                          width="16px"
                                          className="fill-white"
                                        >
                                          <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                                        </svg>
                                      </Link>
                                      <button
                                        onClick={() =>
                                          handleOpenDeleteModal(() =>
                                            handleDeleteAssigment(
                                              kelasItem.classroom.id,
                                              tugasItem.id
                                            )
                                          )
                                        }
                                        className="bg-red-500 hover:bg-red-600 p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-red-500/50 focus:outline-none"
                                      >
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          height="16px"
                                          viewBox="0 0 24 24"
                                          width="16px"
                                          className="fill-white"
                                        >
                                          <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                                        </svg>
                                      </button>
                                      <Link
                                        href={{
                                          pathname: `${kelasItem.classroom.id}/penilaian`,
                                          query: {
                                            idClassroom: kelasItem.classroom.id,
                                            idAssignment: tugasItem.id,
                                            deadlineTask: tugasItem.deadline,
                                          },
                                        }}
                                        className="bg-green-600 hover:bg-green-700 p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-green-600/50 focus:outline-none"
                                      >
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          height="16px"
                                          viewBox="0 -960 960 960"
                                          width="16px"
                                          className="fill-white"
                                        >
                                          <path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h168q13-36 43.5-58t68.5-22q38 0 68.5 22t43.5 58h168q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm80-160h280v-80H280v80Zm0-160h400v-80H280v80Zm0-160h400v-80H280v80Zm200-190q13 0 21.5-8.5T510-820q0-13-8.5-21.5T480-850q-13 0-21.5 8.5T450-820q0 13 8.5 21.5T480-790Z" />
                                        </svg>
                                      </Link>
                                    </div>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                      <Pagination
                        totalPages={totalPages}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                      />
                    </>
                  )}
                </div>
              )}

              {/* Kursus */}
              {activeSection === "kursus" && (
                <div id="kursus" className="mx-auto">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-[#1E3A8A]">
                      Kursus Tersedia
                    </h3>
                    <p className="text-sm text-[#888888]">
                      Daftar kursus yang tersedia untuk kelas ini
                    </p>
                  </div>

                  <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {kelasItem.courses.length > 0 ? (
                      kelasItem.courses.map((k, index) => (
                        <Link
                          href={`/kursus/${k.id}/artikel/${k.first_article_id}`}
                          key={index}
                          target="_blank"
                          className="group block bg-white rounded-[12px] border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-md hover:border-[#1E3A8A]/30 transform hover:-translate-y-1 animate-fadeIn"
                          style={{ animationDelay: `${index * 150}ms` }}
                        >
                          <div className="aspect-video overflow-hidden">
                            <Image
                              src={k.image}
                              alt={k.title}
                              width={800}
                              height={500}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          </div>
                          <div className="p-4">
                            <h4 className="font-semibold text-[#1E3A8A] mb-2 group-hover:text-[#152A66] transition-colors duration-300">
                              {k.title}
                            </h4>
                            <p className="text-sm text-[#888888] line-clamp-2">
                              {k.description}
                            </p>
                          </div>
                        </Link>
                      ))
                    ) : (
                      <div className="col-span-full flex flex-col items-center justify-center py-12">
                        <div className="bg-[#F0F5FE] p-6 rounded-full mb-4">
                          <svg
                            width="48"
                            height="48"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"
                              fill="#1E3A8A"
                            />
                          </svg>
                        </div>
                        <h3 className="font-semibold text-lg text-[#1E3A8A] mb-2">
                          Belum ada kursus
                        </h3>
                        <p className="text-sm text-[#888888] text-center">
                          Kursus untuk kelas ini belum tersedia
                        </p>
                      </div>
                    )}
                  </section>
                </div>
              )}

              {/* Informasi Kelas */}
              {activeSection === "informasi" && (
                <div id="informasi" className="mx-auto">
                  <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-6">
                    <div>
                      <h3 className="text-lg font-semibold text-[#1E3A8A]">
                        Informasi Kelas
                      </h3>
                      <p className="text-sm text-[#888888]">
                        Kelola informasi dan pengumuman kelas
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                      <input
                        type="text"
                        onChange={handleSearchChange}
                        className="px-4 py-2 border border-gray-200 rounded-[8px] text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/50 focus:border-[#1E3A8A] transition-all duration-300"
                        placeholder="Cari Informasi"
                      />
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          handleOpenModalInfo();
                        }}
                        className="flex items-center gap-2 bg-[#1E3A8A] text-white px-4 py-2 rounded-[8px] font-medium transition-all duration-300 hover:bg-[#152A66] transform hover:scale-105 active:scale-95 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none justify-center"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          height="20px"
                          viewBox="0 0 24 24"
                          width="20px"
                          className="fill-white"
                        >
                          <path d="M18 13h-5v5c0 .55-.45 1-1 1s-1-.45-1-1v-5H6c-.55 0-1-.45-1-1s.45-1 1-1h5V6c0-.55.45-1 1-1s1 .45 1 1v5h5c.55 0 1 .45 1 1s-.45 1-1 1z" />
                        </svg>
                        <span>Tambah Informasi</span>
                      </button>
                    </div>
                  </div>

                  <section className="flex flex-col gap-4">
                    {currentDataInfo.map((informasi, index) => (
                      <div
                        key={index}
                        className="w-full flex flex-col lg:flex-row gap-4 border p-4 rounded-[12px] bg-white transition-all duration-300 hover:shadow-md hover:border-[#1E3A8A]/30 transform hover:-translate-y-1 animate-fadeIn"
                        style={{ animationDelay: `${index * 150}ms` }}
                      >
                        <div className="flex flex-row gap-3 flex-1">
                          <div className="bg-[#F0F5FE] p-4 aspect-square flex justify-center items-center rounded-[8px] min-w-[60px]">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              height="24px"
                              viewBox="0 -960 960 960"
                              width="24px"
                              fill="#1E3A8A"
                            >
                              <path d="M440-280h80v-240h-80v240Zm40-320q17 0 28.5-11.5T520-640q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640q0 17 11.5 28.5T480-600Zm0 520q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z" />
                            </svg>
                          </div>
                          <div className="flex flex-col gap-2 flex-1">
                            <h4 className="font-semibold text-[#1E3A8A]">
                              {informasi.title}
                            </h4>
                            {informasi.description && (
                              <div className="text-sm text-[#888888] break-words">
                                {splitTextByURL(informasi.description)}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2 lg:flex-col">
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              handleOpenModalInfo(informasi);
                            }}
                            className="bg-yellow-500 hover:bg-yellow-600 p-2 rounded-[8px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-yellow-500/50 focus:outline-none"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              height="18px"
                              viewBox="0 0 24 24"
                              width="18px"
                              className="fill-white"
                            >
                              <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                            </svg>
                          </button>
                          <button
                            onClick={() =>
                              handleOpenDeleteModal(() =>
                                handleDeleteInfo(
                                  kelasItem.classroom.id,
                                  informasi.id
                                )
                              )
                            }
                            className="bg-red-500 hover:bg-red-600 p-2 rounded-[8px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-red-500/50 focus:outline-none"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              height="18px"
                              viewBox="0 0 24 24"
                              width="18px"
                              className="fill-white"
                            >
                              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </section>

                  <Modal
                    title={
                      selectedInformation?.id ? "Update Info" : "Tambah Info"
                    }
                    isOpen={isModalOpen}
                    onClose={handleCloseModalInfo}
                  >
                    {selectedInformation && selectedInformation.id ? (
                      <EditFormInfo
                        user={selectedInformation}
                        onSave={(updatedInfo) =>
                          handleUpdateInfo(
                            updatedInfo,
                            kelasItem.classroom.id,
                            selectedInformation.id
                          )
                        }
                      />
                    ) : (
                      <PostFormInfo
                        user={selectedInformation}
                        onSave={(newInfo) =>
                          handleSaveInfo(newInfo, kelasItem.classroom.id)
                        }
                      />
                    )}
                  </Modal>

                  <Pagination
                    totalPages={totalPagesInfo}
                    currentPage={currentPageInfo}
                    setCurrentPage={setCurrentPageInfo}
                  />
                </div>
              )}

              {/* Recap */}
              {activeSection === "recap" && (
                <div id="recap" className="mx-auto">
                  <h3 className="font-semibold mb-3">Rekap Kelas</h3>
                  {/* Button Download Recap Absensi dan Nilai */}
                  <div className="flex gap-2 flex-column sm:flex-row flex-wrap items-center justify-end pb-4">
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handleDownloadRecap(
                          today,
                          kelasItem.classroom.id,
                          kelasItem.classroom.name
                        );
                      }}
                      className="flex items-center gap-2 bg-primary1 text-white fill-white hover:bg-primary2 focus:ring-primary5 px-4 py-2 lg:px-5 lg:py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        height="20px"
                        viewBox="0 0 24 24"
                        width="20px"
                        fill="currentColor"
                      >
                        <path d="M0 0h24v24H0z" fill="none" />
                        <path d="M5 20h14v-2H5v2zm7-18c-1.1 0-2 .9-2 2v8H8l4 4 4-4h-2V4c0-1.1-.9-2-2-2z" />
                      </svg>
                      <p>Download Rekap Nilai & Absensi</p>
                    </button>
                  </div>
                </div>
              )}
            </section>
          </article>
          {/* Konfirmasi delete modal */}
          <Modal
            isOpen={isDeleteModalOpen}
            onClose={handleCloseDeleteModal}
            title="Konfirmasi Hapus"
          >
            <div className="py-4">
              <p>Apakah kamu ingin menghapus?</p>
              <div className="flex justify-end mt-4">
                <button
                  onClick={handleCloseDeleteModal}
                  className="px-4 py-2 bg-gray-300 rounded-md"
                >
                  Kembali
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="ml-2 px-4 py-2 bg-red-600 text-white rounded-md"
                >
                  {/* test */}
                  Hapus
                </button>
              </div>
            </div>
          </Modal>
          <Modal
            isOpen={isDeleteStudentModalOpen}
            onClose={handleCloseDeleteStudentModal}
            title="Konfirmasi Hapus Mahasiswa"
          >
            <div className="py-4">
              <p>
                Apakah Anda yakin ingin menghapus mahasiswa{" "}
                <span className="font-bold">
                  {studentToDelete?.student.name}
                </span>{" "}
                dari kelas?
              </p>
              <div className="flex justify-end mt-4">
                <button
                  onClick={handleCloseDeleteStudentModal}
                  className="px-4 py-2 bg-gray-300 rounded-md"
                >
                  Kembali
                </button>
                <button
                  onClick={handleConfirmDeleteStudent}
                  className="ml-2 px-4 py-2 bg-red-600 text-white rounded-md"
                >
                  Hapus
                </button>
              </div>
            </div>
          </Modal>
          <Modal
            isOpen={isMoveStudentModalOpen}
            onClose={handleCloseMoveStudentModal}
            title="Pindahkan Mahasiswa ke Kelas Lain"
          >
            <div className="py-4">
              <p>
                Pilih kelas tujuan untuk memindahkan mahasiswa{" "}
                <span className="font-bold">{studentToMove?.student.name}</span>
                :
              </p>
              {/* Searchable select for classroom */}
              <div className="mt-3 w-full">
                {/* Searchable dropdown for classroom */}
                <div className="relative">
                  <input
                    type="text"
                    className="w-full border rounded-md p-2"
                    placeholder="Cari kelas tujuan..."
                    value={
                      selectedClassroomId
                        ? classroomList.find(
                            (c) => c.id === selectedClassroomId
                          )?.name || searchTerm
                        : searchTerm
                    }
                    onChange={async (e) => {
                      setSearchTerm(e.target.value);
                      setSelectedClassroomId(null); // reset selection if user types
                      try {
                        const response = await getAllClassroom(
                          e.target.value,
                          1,
                          4,
                          role_user,
                          "active",
                          "asc",
                          "2024"
                          
                        );
                        const classrooms = Array.isArray(response.data)
                          ? response.data.filter(
                              (classroom) =>
                                classroom.id !== studentToMove?.classroomId
                            )
                          : [];
                        setClassroomList(classrooms);
                      } catch (error) {
                        toast.error("Gagal memuat daftar kelas");
                      }
                    }}
                    disabled={!!selectedClassroomId}
                  />
                  {searchTerm &&
                    classroomList.length > 0 &&
                    !selectedClassroomId && (
                      <ul className="absolute z-10 bg-white border w-full mt-1 rounded shadow max-h-48 overflow-auto">
                        {classroomList.map((c) => (
                          <li
                            key={c.id}
                            className={`px-4 py-2 cursor-pointer hover:bg-primary1 hover:text-white ${
                              selectedClassroomId === c.id
                                ? "bg-primary1 text-white"
                                : ""
                            }`}
                            onClick={() => {
                              setSelectedClassroomId(c.id);
                              setSearchTerm(c.name);
                            }}
                          >
                            {c.name}
                          </li>
                        ))}
                      </ul>
                    )}
                  {selectedClassroomId && (
                    <button
                      type="button"
                      className="absolute right-2 top-2 text-gray-400 hover:text-gray-700"
                      onClick={() => {
                        setSelectedClassroomId(null);
                        setSearchTerm("");
                      }}
                      aria-label="Clear selection"
                    >
                      &times;
                    </button>
                  )}
                </div>
              </div>
              <div className="flex justify-end mt-4">
                <button
                  onClick={handleCloseMoveStudentModal}
                  className="px-4 py-2 bg-gray-300 rounded-md"
                >
                  Kembali
                </button>
                <button
                  onClick={handleConfirmMoveStudent}
                  className="ml-2 px-4 py-2 bg-yellow-600 text-white rounded-md"
                  disabled={!selectedClassroomId}
                >
                  Pindahkan
                </button>
              </div>
            </div>
          </Modal>
          <Modal
            isOpen={isAddStudentModalOpen}
            onClose={() => setIsAddStudentModalOpen(false)}
            title="Tambah Mahasiswa ke Kelas"
          >
            <div className="py-4">
              <label
                htmlFor="search-student"
                className="block mb-2 font-medium"
              >
                Cari Mahasiswa
              </label>
              <div className="relative">
                <input
                  id="search-student"
                  type="text"
                  className="w-full border rounded-md p-2 mb-2"
                  placeholder="Nama/NIM Mahasiswa..."
                  value={searchStudentTerm}
                  onChange={handleSearchStudentChange}
                  autoComplete="off"
                />
                {studentSearchResults.length > 0 && !selectedStudent && (
                  <ul className="absolute z-20 left-0 right-0 border rounded bg-white max-h-48 overflow-auto shadow-lg">
                    {studentSearchResults.map((student) => (
                      <li
                        key={student.id}
                        className="px-4 py-2 cursor-pointer hover:bg-primary1 hover:text-white"
                        onClick={() => {
                          setSelectedStudent(student);
                          setSearchStudentTerm(student.name);
                        }}
                      >
                        {student.nim} - {student.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="flex justify-end mt-4">
                <button
                  onClick={() => setIsAddStudentModalOpen(false)}
                  className="px-4 py-2 bg-gray-300 rounded-md"
                >
                  Kembali
                </button>
                <button
                  onClick={handleAddStudentToClassroom}
                  className="ml-2 px-4 py-2 bg-primary1 text-white rounded-md"
                  disabled={!selectedStudent}
                >
                  Tambah
                </button>
              </div>
            </div>
          </Modal>
          {/* ---- */}
          <ToastContainer />
        </div>
      ))}
    </>
  );
};
export default DashboardDetailKelasPage;
