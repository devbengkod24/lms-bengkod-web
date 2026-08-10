"use client";
import ViewModalPDF from "@/app/component/general/ViewModalPDF";
import Modal from "@/app/component/general/Modal";
import PDFView from "@/app/component/general/PDFView";
import Keterangan from "@/app/component/general/Keterangan";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";

import Cookies from "js-cookie";
import { Absence } from "@/app/interface/Absence";

import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import PdfViewer from "@/app/component/general/PDFView";
import { getAllAbsence, postUpdateStatusAbsence, getAbsenceStats } from "@/app/api/absence";
import Pagination from "@/app/component/general/PaginationCustom";
import { getRole } from "@/app/api/general";

// dropdown
const StatusFilterDropdown = ({
  onFilterChange,
}: {
  onFilterChange: (status: string) => void;
}) => {
  const [selectedStatus, setSelectedStatus] = useState<string>("semua");

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSelectedStatus(value);
    onFilterChange(value);
  };

  return (
    <select
      value={selectedStatus}
      onChange={handleStatusChange}
      className="w-full  p-2 pl-3 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm"
    >
      <option value="semua">Semua Status</option>
      <option value="menunggu">Menunggu</option>
      <option value="approved">Diterima</option>
      <option value="rejected">Ditolak</option>
    </select>
  );
};

const STATUS_MAP: Record<string, number | undefined> = {
  menunggu: 1,
  approved: 2,
  rejected: 3,
};

const HomeDashboardAbsensiPage = () => {
  const access_token = Cookies.get("access_token");
  const role_user = Cookies.get("user_role");

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 3;

  const [keterangan, setKeterangan] = useState("");
  const [selectedIdClassroom, setSelectedIdClassroom] = useState<number | null>(
    null
  );
  const [selectedIdAbsence, setSelectedIdAbsence] = useState<number | null>(
    null
  );
  const [approvalAction, setApprovalAction] = useState<
    "approve" | "reject" | null
  >(null);
  const [filteredStatus, setFilteredStatus] = useState<string>("semua");

  const [totalAll, setTotalAll] = useState(0);
  const [totalMenunggu, setTotalMenunggu] = useState(0);
  const [totalApproved, setTotalApproved] = useState(0);
  const [totalRejected, setTotalRejected] = useState(0);
  const [totalAbsensi, setTotalAbsensi] = useState(0);

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isKetModalOpen, setIsKetModalOpen] = useState(false);

  const [selectedMhsName, setSelectedMhsName] = useState<string | null>(null);
  const [selectedMhsNim, setSelectedMhsNim] = useState<string | null>(null);
  const [selectedMhsFile, setSelectedMhsFile] = useState<string | null>(null);
  // state api
  const [DataAbsence, setDataAbsence] = useState<Absence[]>();
  const [isMobile, setIsMobile] = useState<boolean>(false);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const [user, setUser] = useState({
    role: "",
  });

  useEffect(() => {
    const fetchRole = async () => {
      try {
        const response = await getRole();
        if (response.data.role == "superadmin") {
          setUser({ role: "admin" });
        } else {
          setUser({ role: response.data.role });
        }
        // setRole(response.data.role); // Simpan role di state
      } catch (error) {
        
      }
    };
    fetchRole();
  }, []);

  const fetchData = useCallback(async () => {
    if (!user.role) return;
    try {
      const approveStatus = STATUS_MAP[filteredStatus];
      const response: any = await getAllAbsence(
        searchTerm,
        currentPage,
        itemsPerPage,
        user.role,
        approveStatus
      );

      if (response) {
        const data: Absence[] = response.data || [];
        setDataAbsence(data);
        setTotalPages(response.meta.pagination.total_pages);
        setTotalAbsensi(data.length);
        setTotalMenunggu(data.filter((item: Absence) => item.approve_status === 1).length);
        setTotalApproved(data.filter((item: Absence) => item.approve_status === 2).length);
        setTotalRejected(data.filter((item: Absence) => item.approve_status === 3).length);
      }
    } catch (error) {
      
      window.location.reload();
    }
  }, [role_user, searchTerm, access_token, currentPage, itemsPerPage, user, filteredStatus]);

  useEffect(() => {
    fetchData();

    const handleResize = () => {
      setIsMobile(window.innerWidth <= 650);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, [fetchData]);

  // fetchStats — Total Perizinan global, tidak terpengaruh filter/halaman
  const fetchStats = useCallback(async () => {
    if (!user.role) return;
    try {
      const response = await getAbsenceStats(user.role);
      if (response) {
        setTotalAll(response.data.total);
      }
    } catch (error) {
      // gagal ambil stats tidak perlu reload paksa
    }
  }, [user.role]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);


  const openModalForApproval = (idClassroom: number, idAbsence: number) => {
    setSelectedIdClassroom(idClassroom);
    setSelectedIdAbsence(idAbsence);
    setApprovalAction("approve");
    setIsKetModalOpen(true);
  };

  const openModalForRejection = (idClassroom: number, idAbsence: number) => {
    setSelectedIdClassroom(idClassroom);
    setSelectedIdAbsence(idAbsence);
    setApprovalAction("reject");
    setIsKetModalOpen(true);
  };

  const handleSaveKeterangan = async () => {
    if (
      selectedIdClassroom !== null &&
      selectedIdAbsence !== null &&
      approvalAction !== null
    ) {
      const status = approvalAction === "approve" ? 2 : 3;
      const actionText = approvalAction === "approve" ? "Diterima" : "Ditolak";

      if (!user.role) return;
      try {
        let response;

        response = await postUpdateStatusAbsence(
          selectedIdClassroom,
          selectedIdAbsence,
          status,
          keterangan,
          user.role
        );
        toast.success(getApiSuccessMessage(response, `Absen Mahasiswa ${actionText}`));

        // mari dapatkan datanya lagi
        fetchData();
        fetchStats();

        setIsKetModalOpen(false);
      } catch (error) {
        
        toast.error(getApiErrorMessage(error, `Absen Mahasiswa ${actionText}`));
      }
    } else {
      
    }
  };

  const handleOpenViewModal = (name: string, nim: string, file: string) => {
    setSelectedMhsName(name);
    setSelectedMhsNim(nim);
    setSelectedMhsFile(file);
    setIsViewModalOpen(true);
  };

  const handleCloseViewModal = () => {
    setIsViewModalOpen(false);
  };

  const handleCloseKetModal = () => {
    setIsKetModalOpen(false);
  };

  const handleFilterChange = (status: string) => {
    setFilteredStatus(status);
    setCurrentPage(1);
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "semua":
        return "Absensi";
      case "approved":
        return "Diterima";
      case "rejected":
        return "Ditolak";
      default:
        return "Menunggu";
    }
  };

  // Filter dilakukan server-side via ?approve_status param — data dari BE sudah terfilter
  const filteredData = DataAbsence || [];

  return (
    <>
      <div className="space-y-4">
        {/* HERO */}
        <div
          className="rounded-[14px] border border-gray-200 overflow-hidden mt-2 shadow-[0_2px_16px_rgba(0,0,0,0.10)]"
        >
          <div
            className="px-5 sm:px-8 py-6 sm:py-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative overflow-hidden"
            style={{
              background:
                "linear-gradient(110deg, #1B2F6E 0%, #2A4FC0 60%, #3B63E0 100%)",
            }}
          >
            <div
              style={{
                position: "absolute",
                right: "-40px",
                top: "-40px",
                width: "200px",
                height: "200px",
                borderRadius: "50%",
                background: "rgba(255,255,255,0.06)",
                pointerEvents: "none",
              }}
            />
            <div
              style={{
                position: "absolute",
                right: "80px",
                bottom: "-60px",
                width: "150px",
                height: "150px",
                borderRadius: "50%",
                background: "rgba(255,255,255,0.04)",
                pointerEvents: "none",
              }}
            />
            <div
              className="flex items-center gap-4 min-w-0"
              style={{ position: "relative", zIndex: 1 }}
            >
              <div
                className="bg-white/10 p-3 rounded-xl shrink-0 flex items-center justify-center"
                style={{ backdropFilter: "blur(4px)" }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-white"
                >
                  <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
                  <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                  <path d="m9 14 2 2 4-4" />
                </svg>
              </div>
              <div>
                <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.1em] text-cyan-300 mb-1">
                  Persetujuan Izin
                </p>
                <h2 className="text-white text-lg sm:text-2xl font-bold leading-tight">
                  Manajemen Absensi
                </h2>
                <p className="text-[11px] sm:text-[12.5px] text-white/55 mt-1 flex items-center gap-1.5">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="inline-block"
                  >
                    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                    <path d="M6 12v5c3 3 10 3 12 0v-5" />
                  </svg>
                  Review pengajuan izin mahasiswa
                </p>
              </div>
            </div>
            <span
              className="absolute top-4 right-4 sm:static bg-white/10 border border-white/20 text-white text-[9px] sm:text-xs font-medium px-2.5 py-1 sm:px-5 sm:py-2 rounded-full whitespace-nowrap shrink-0"
              style={{ zIndex: 1 }}
            >
              Semua Kelas
            </span>
          </div>
        </div>

        {/* STAT CARDS */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">

          <div className="bg-white rounded-[14px] p-4 border border-gray-200 flex items-center gap-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md relative overflow-hidden">
            <div
              className="absolute top-0 left-0 right-0 h-[3px]"
              style={{ background: "linear-gradient(90deg, #1D4ED8, #06B6D4)" }}
            />
            <div className="w-12 h-12 rounded-[9px] bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <div>
              <p className="text-[30px] font-bold text-[#1E2A4A] leading-none">
                {totalAll}
              </p>
              <p className="text-xs text-[#7A85A3] mt-1">Total Perizinan</p>
            </div>
          </div>

          <div className="bg-white rounded-[14px] p-4 border border-gray-200 flex items-center gap-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md relative overflow-hidden">
            <div
              className="absolute top-0 left-0 right-0 h-[3px]"
              style={{ background: "linear-gradient(90deg, #8B5CF6, #A78BFA)" }}
            />
            <div className="w-12 h-12 rounded-[9px] bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
                <path d="M9 12h6" />
                <path d="M9 16h6" />
              </svg>
            </div>
            <div>
              <p className="text-[30px] font-bold text-[#1E2A4A] leading-none">
                {totalAbsensi}
              </p>
              <p className="text-xs text-[#7A85A3] mt-1">Total Pengajuan</p>
            </div>
          </div>

          <div className="bg-white rounded-[14px] p-4 border border-gray-200 flex items-center gap-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md relative overflow-hidden">
            <div
              className="absolute top-0 left-0 right-0 h-[3px]"
              style={{ background: "linear-gradient(90deg, #F59E0B, #FCD34D)" }}
            />
            <div className="w-12 h-12 rounded-[9px] bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="22"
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
            </div>
            <div>
              <p className="text-[30px] font-bold text-[#1E2A4A] leading-none">
                {totalMenunggu}
              </p>
              <p className="text-xs text-[#7A85A3] mt-1">Menunggu</p>
            </div>
          </div>

          <div className="bg-white rounded-[14px] p-4 border border-gray-200 flex items-center gap-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md relative overflow-hidden">
            <div
              className="absolute top-0 left-0 right-0 h-[3px]"
              style={{ background: "linear-gradient(90deg, #10B981, #34D399)" }}
            />
            <div className="w-12 h-12 rounded-[9px] bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <div>
              <p className="text-[30px] font-bold text-[#1E2A4A] leading-none">
                {totalApproved}
              </p>
              <p className="text-xs text-[#7A85A3] mt-1">Diterima</p>
            </div>
          </div>

          <div className="bg-white rounded-[14px] p-4 border border-gray-200 flex items-center gap-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md relative overflow-hidden">
            <div
              className="absolute top-0 left-0 right-0 h-[3px]"
              style={{ background: "linear-gradient(90deg, #EF4444, #F87171)" }}
            />
            <div className="w-12 h-12 rounded-[9px] bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </div>
            <div>
              <p className="text-[30px] font-bold text-[#1E2A4A] leading-none">
                {totalRejected}
              </p>
              <p className="text-xs text-[#7A85A3] mt-1">Ditolak</p>
            </div>
          </div>
        </div>


        {/* Search + Filter */}
        <div className="flex flex-col w-full md:flex-row sm:justify-between items-center gap-2">
          <div className="grid grid-cols-2 gap-3 w-full md:w-auto">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center ps-3 pointer-events-none">
                <svg
                  className="w-5 h-5 text-neutral3"
                  aria-hidden="true"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                    clipRule="evenodd"
                  ></path>
                </svg>
              </div>
              <input
                type="text"
                id="table-search"
                onChange={handleSearchChange}
                className="block w-full md:w-[300px] p-2 ps-10 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm"
                placeholder="Cari Mahasiswa"
              />
            </div>
            <StatusFilterDropdown onFilterChange={handleFilterChange} />
          </div>
        </div>

        {isMobile ? (
          <>
            <div className="flex flex-col gap-4">
              {filteredData.length > 0 ? (
                filteredData.map((izin) => (
                  <div
                    key={izin.id}
                    className="bg-white p-4 rounded-lg shadow-md"
                  >
                    <div className="info mt-2">
                      <div className="flex justify-end pb-2 rounded-lg">
                        <p
                          className={`text-right p-2 ${izin.approve_status == 1
                              ? "bg-orange-500"
                              : izin.approve_status == 2
                                ? "bg-green-500"
                                : izin.approve_status == 3
                                  ? "bg-red-500"
                                  : ""
                            } rounded-lg font-medium text-white`}
                        >
                          {izin.approve_status_label}
                        </p>
                      </div>
                      <div className="profil flex gap-5 pb-2 w-full  border-b-2">
                        <div className="foto w-10 h-10 bg-blue-200 rounded-full"></div>
                        <div className="flex flex-col">
                          <p>{izin.student?.name}</p>
                          <p>{izin.student?.identity_code}</p>
                        </div>
                      </div>

                      <div className="info-detail py-2">
                        <p>
                          <strong>Kelas:</strong>{" "}
                          {izin.presence?.classroom_name}
                        </p>
                        <p>
                          <strong>Pertemuan:</strong> {izin.presence.id}
                        </p>
                        <p>
                          <strong>Keterangan:</strong> {izin.notes}
                        </p>

                        <p>
                          <strong>Pesan:</strong> {izin.approve_note}
                        </p>
                      </div>
                    </div>

                    <div className="flex  justify-between items-center gap-2">
                      <p className="font-medium text-xs">
                        {izin.approve_changed_at_formatted}
                      </p>
                      <div className="flex gap-2 items-center mt-2">
                        <Link
                          href={izin.attachment ? izin.attachment : "kosong"}
                        >
                          <svg
                            fill="none"
                            aria-hidden="true"
                            className="w-5 h-5 flex-shrink-0"
                            viewBox="0 0 20 21"
                          >
                            <g clip-path="url(#clip0_3173_1381)">
                              <path
                                fill="#E2E5E7"
                                d="M5.024.5c-.688 0-1.25.563-1.25 1.25v17.5c0 .688.562 1.25 1.25 1.25h12.5c.687 0 1.25-.563 1.25-1.25V5.5l-5-5h-8.75z"
                              />
                              <path
                                fill="#B0B7BD"
                                d="M15.024 5.5h3.75l-5-5v3.75c0 .688.562 1.25 1.25 1.25z"
                              />
                              <path
                                fill="#CAD1D8"
                                d="M18.774 9.25l-3.75-3.75h3.75v3.75z"
                              />
                              <path
                                fill="#F15642"
                                d="M16.274 16.75a.627.627 0 01-.625.625H1.899a.627.627 0 01-.625-.625V10.5c0-.344.281-.625.625-.625h13.75c.344 0 .625.281.625.625v6.25z"
                              />
                              <path
                                fill="#fff"
                                d="M3.998 12.342c0-.165.13-.345.34-.345h1.154c.65 0 1.235.435 1.235 1.269 0 .79-.585 1.23-1.235 1.23h-.834v.66c0 .22-.14.344-.32.344a.337.337 0 01-.34-.344v-2.814zm.66.284v1.245h.834c.335 0 .6-.295.6-.605 0-.35-.265-.64-.6-.64h-.834zM7.706 15.5c-.165 0-.345-.09-.345-.31v-2.838c0-.18.18-.31.345-.31H8.85c2.284 0 2.234 3.458.045 3.458h-1.19zm.315-2.848v2.239h.83c1.349 0 1.409-2.24 0-2.24h-.83zM11.894 13.486h1.274c.18 0 .36.18.36.355 0 .165-.18.3-.36.3h-1.274v1.049c0 .175-.124.31-.3.31-.22 0-.354-.135-.354-.31v-2.839c0-.18.135-.31.355-.31h1.754c.22 0 .35.13.35.31 0 .16-.13.34-.35.34h-1.455v.795z"
                              />
                              <path
                                fill="#CAD1D8"
                                d="M15.649 17.375H3.774V18h11.875a.627.627 0 00.625-.625v-.625a.627.627 0 01-.625.625z"
                              />
                            </g>
                          </svg>
                        </Link>
                        <button
                          onClick={() =>
                            openModalForApproval(izin.presence?.id, izin.id)
                          }
                          className="block bg-green-500 p-1 rounded-md fill-white hover:bg-green-600 transition-all ease-in-out duration-150"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            height="18px"
                            viewBox="0 0 24 24"
                            width="18px"
                          >
                            <path
                              d="M0 0h24v24H0V0zm0 0h24v24H0V0z"
                              fill="none"
                            />
                            <path d="M13.12 2.06 7.58 7.6c-.37.37-.58.88-.58 1.41V19c0 1.1.9 2 2 2h9c.8 0 1.52-.48 1.84-1.21l3.26-7.61C23.94 10.2 22.49 8 20.34 8h-5.65l.95-4.58c.1-.5-.05-1.01-.41-1.37-.59-.58-1.53-.58-2.11.01zM3 21c1.1 0 2-.9 2-2v-8c0-1.1-.9-2-2-2s-2 .9-2 2v8c0 1.1.9 2 2 2z" />
                          </svg>
                        </button>
                        <button
                          onClick={() =>
                            openModalForRejection(izin.presence?.id, izin.id)
                          }
                          className="block bg-red2 p-1 rounded-md fill-white hover:bg-red1 transition-all ease-in-out duration-150"
                        >
                          <span className="sr-only">EditFormKelas</span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            height="18px"
                            viewBox="0 0 24 24"
                            width="18px"
                          >
                            <path
                              d="M0 0h24v24H0V0zm0 0h24v24H0V0z"
                              fill="none"
                            />
                            <path d="m10.88 21.94 5.53-5.54c.37-.37.58-.88.58-1.41V5c0-1.1-.9-2-2-2H6c-.8 0-1.52.48-1.83 1.21L.91 11.82C.06 13.8 1.51 16 3.66 16h5.65l-.95 4.58c-.1.5.05 1.01.41 1.37.59.58 1.53.58 2.11-.01zM21 3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2s2-.9 2-2V5c0-1.1-.9-2-2-2z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white rounded-lg shadow-md px-6 py-8 flex flex-col items-center gap-2 text-[#888888]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="48"
                    width="48"
                    viewBox="0 -960 960 960"
                    className="opacity-30 fill-current"
                  >
                    <path d="M160-80q-33 0-56.5-23.5T80-160v-440q0-33 23.5-56.5T160-680h200v-120q0-33 23.5-56.5T440-880h80q33 0 56.5 23.5T600-800v120h200q33 0 56.5 23.5T880-600v440q0 33-23.5 56.5T800-80H160Zm280-600h80v-120h-80v120Z" />
                  </svg>
                  <p>{`Data ${getStatusLabel(filteredStatus)} kosong`}</p>
                </div>

              )}
            </div>
          </>
        ) : (
          <>
            <div className="overflow-x-auto bg-white rounded-[14px] shadow-sm border border-gray-200">
              <table className="min-w-full text-sm">
                <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
                  <tr className="text-center">
                    <th className="px-6 py-4 text-left font-medium w-16">
                      No
                    </th>
                    <th className="px-6 py-4 text-left font-medium min-w-[200px]">
                      Nama Mahasiswa
                    </th>
                    <th className="px-6 py-4 text-left font-medium min-w-[150px]">
                      Mata Kuliah
                    </th>
                    <th className="px-4 py-4 text-center font-medium min-w-[150px]">
                      Pertemuan &amp; Tanggal
                    </th>
                    <th className="px-6 py-4 text-left font-medium min-w-[150px]">
                      Keterangan
                    </th>
                    <th className="px-6 py-4 text-center font-medium w-20">
                      File
                    </th>
                    <th className="px-6 py-4 text-left font-medium min-w-[120px]">
                      Pesan
                    </th>
                    <th className="px-6 py-4 text-center font-medium w-28">
                      Status
                    </th>
                    <th className="px-6 py-4 text-center font-medium min-w-[120px]">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((izin, index) => (
                      <tr
                        key={izin.id}
                        className="border-b border-gray-100 hover:bg-[#F7F9FF] transition-colors duration-100"
                      >
                        <td className="px-6 py-4 text-sm text-[#888888] w-16">
                          {index + 1}
                        </td>
                        <td className="px-6 py-4 min-w-[200px]">
                          <div className="text-sm flex flex-col gap-1">
                            <p className="font-semibold text-[#1E3A8A] whitespace-normal break-words">
                              {izin.student?.name}
                            </p>
                            <p className="text-[#888888] whitespace-normal">
                              {izin.student?.identity_code}
                            </p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-[#888888] min-w-[150px] whitespace-normal break-words">
                          {izin.presence?.classroom_name}
                        </td>
                        <td className="px-4 py-4 text-center min-w-[150px]">
                          <div className="flex flex-col items-center gap-1">
                            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
                              Pertemuan {izin.presence.week}
                            </span>
                            <div className="bg-green-100 text-green-700 px-2 py-1 rounded-[6px] text-xs whitespace-nowrap">
                              {izin.approve_changed_at_formatted}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-[#888888] min-w-[150px] whitespace-normal break-words">
                          {izin.notes}
                        </td>
                        <td className="px-6 py-4 text-center w-20">
                          <Link
                            href={`${izin.attachment}`}
                            onClick={(e) => {
                              e.preventDefault();
                              handleOpenViewModal(
                                izin.student?.name || "",
                                izin.student?.identity_code || "",
                                izin.attachment || ""
                              );
                            }}
                            className="bg-[#1E3A8A] hover:bg-[#152A66] p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none inline-flex items-center"
                          >
                            <svg
                              fill="none"
                              aria-hidden="true"
                              className="w-4 h-4 flex-shrink-0"
                              viewBox="0 0 20 21"
                            >
                              <g clipPath="url(#clip0_3173_1381)">
                                <path
                                  fill="#fff"
                                  d="M5.024.5c-.688 0-1.25.563-1.25 1.25v17.5c0 .688.562 1.25 1.25 1.25h12.5c.687 0 1.25-.563 1.25-1.25V5.5l-5-5h-8.75z"
                                />
                                <path
                                  fill="#fff"
                                  d="M15.024 5.5h3.75l-5-5v3.75c0 .688.562 1.25 1.25 1.25z"
                                />
                              </g>
                            </svg>
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-sm text-[#888888] min-w-[120px] whitespace-normal break-words">
                          {izin.approve_note}
                        </td>
                        <td className="px-6 py-4 text-center w-24">
                          {izin.approve_status_label === "Approved" ||
                            izin.approve_status_label === "Disetujui" ? (
                            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
                              {izin.approve_status_label}
                            </span>
                          ) : izin.approve_status_label === "Rejected" ||
                            izin.approve_status_label === "Ditolak" ? (
                            <span className="bg-red-100 text-red-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
                              {izin.approve_status_label}
                            </span>
                          ) : (
                            <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
                              {izin.approve_status_label}
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 w-28">
                          <div className="flex gap-1.5 justify-center">
                            <button
                              type="button"
                              onClick={() =>
                                openModalForApproval(izin.presence?.id, izin.id)
                              }
                              className="rounded-full bg-emerald-50 text-emerald-600 border-0 inline-flex items-center justify-center transition-all duration-150 hover:bg-emerald-600 hover:text-white hover:shadow-[0_4px_14px_rgba(16,185,129,0.4)] hover:scale-110 focus:outline-none"
                              style={{ width: "34px", height: "34px" }}
                              title="Setujui Izin"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M7 10v12" />
                                <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                openModalForRejection(
                                  izin.presence?.id,
                                  izin.id
                                )
                              }
                              className="rounded-full bg-red-50 text-red-600 border-0 inline-flex items-center justify-center transition-all duration-150 hover:bg-red-600 hover:text-white hover:shadow-[0_4px_14px_rgba(239,68,68,0.4)] hover:scale-110 focus:outline-none"
                              style={{ width: "34px", height: "34px" }}
                              title="Tolak Izin"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M17 14V2" />
                                <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-6 py-8 text-center text-[#888888]"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            height="48"
                            width="48"
                            viewBox="0 -960 960 960"
                            className="opacity-30 fill-current"
                          >
                            <path d="M160-80q-33 0-56.5-23.5T80-160v-440q0-33 23.5-56.5T160-680h200v-120q0-33 23.5-56.5T440-880h80q33 0 56.5 23.5T600-800v120h200q33 0 56.5 23.5T880-600v440q0 33-23.5 56.5T800-80H160Zm280-600h80v-120h-80v120Z" />
                          </svg>
                          <p>{`Data ${getStatusLabel(
                            filteredStatus
                          )} kosong`}</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        <ViewModalPDF
          isOpen={isViewModalOpen}
          onClose={handleCloseViewModal}
          mhsName={selectedMhsName}
          mhsNim={selectedMhsNim}
          mhsFile={selectedMhsFile}
        >
          <PdfViewer fileUrl={selectedMhsFile} />
        </ViewModalPDF>
        <Modal
          title="Keterangan"
          isOpen={isKetModalOpen}
          onClose={handleCloseKetModal}
        >
          <Keterangan
            setKeterangan={setKeterangan}
            onSave={handleSaveKeterangan}
          />{" "}
        </Modal>

        {/* pagination */}
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      </div>{" "}
      <ToastContainer />
    </>
  );
};

export default HomeDashboardAbsensiPage;
