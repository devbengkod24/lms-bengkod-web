"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import Modal from "@/features/shared/components/Modal";

import Cookies from "js-cookie";
import SkletonListKelas from "@/features/shared/skeletons/SkletonListKelas";
import {
  getAllClassroomV3,
  deleteClassroom,
} from "@/app/api/kelas";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getRole } from "@/app/api/general";
import Pagination from "@/features/shared/components/PaginationCustom";
import { KelasV3 } from "@/app/interface/Kelas";

const HomeDashboardKelasPage = () => {
  // token
  const role_user = Cookies.get("user_role");
  const access_token = Cookies.get("access_token");

  const [kelas, setKelas] = useState<KelasV3[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState<{
    open: boolean;
    classroomId: number | null;
    classroomName: string;
  }>({ open: false, classroomId: null, classroomName: "" });

  // search feature
  const [searchTerm, setSearchTerm] = useState<string>("");

  // filter
  const [statusFilter, setStatusFilter] = useState("all");
  const [kategoriFilter, setKategoriFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("latest");
  // pagination
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [user, setUser] = useState({
    role: "",
  });
  // mobile size
  const [isMobile, setIsMobile] = useState<boolean>(false);

  const itemsPerPage = isMobile ? 1000 : pageSize;

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  // get role by getRoleApi
  useEffect(() => {
    const fetchRole = async () => {
      try {
        const response = await getRole();
        setUser({ role: response.data.role });
      } catch (error) {
        
      }
    };
    fetchRole();
  }, []);

  const fetchData = useCallback(async () => {
    if (!user.role) return;

    try {
      let roleForApi = user.role;
      if (roleForApi == "superadmin") {
        roleForApi = "admin";
      }
      
      // pemfilteran status dan paginasi menghasilkan jumlah data yang tepat sesuai pageSize (10, 25, 50).
      const needsClientFilter = statusFilter !== "all";
      const apiPage = needsClientFilter ? 1 : currentPage;
      const apiLimit = needsClientFilter ? 1000 : itemsPerPage;

      const response: any = await getAllClassroomV3(
        searchTerm,
        apiPage,
        apiLimit,
        roleForApi,
        statusFilter,
        sortOrder,
        kategoriFilter
      );

      let dataArr = Array.isArray(response?.data) ? response.data : [];

      // Filter status pasti hanya meloloskan status yang dipilih
      if (statusFilter === "active") {
        dataArr = dataArr.filter((c: any) => c?.is_active === true);
      } else if (statusFilter === "inactive") {
        dataArr = dataArr.filter((c: any) => c?.is_active === false);
      }

      if (needsClientFilter && !isMobile) {
        const totalItems = dataArr.length;
        const totalPagesVal = Math.ceil(totalItems / itemsPerPage) || 1;
        const startIndex = (currentPage - 1) * itemsPerPage;
        const pagedData = dataArr.slice(startIndex, startIndex + itemsPerPage);

        setKelas(pagedData);
        setTotalPages(totalPagesVal);
      } else {
        const totalPagesVal =
          response?.meta?.pagination?.total_pages ?? (Math.ceil(dataArr.length / itemsPerPage) || 1);
        setKelas(dataArr);
        setTotalPages(totalPagesVal);
      }

      setLoading(false);
    } catch (error) {
      setError("Gagal mengambil data kelas");
    }
  }, [
    user,
    searchTerm,
    access_token,
    currentPage,
    itemsPerPage,
    statusFilter,
    sortOrder,
    kategoriFilter,
    isMobile,
  ]);

  // Set isMobile on mount + resize (run once)
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 650);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch data setiap kali fetchData berubah (termasuk saat itemsPerPage berubah karena isMobile)
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDeleteKelas = async () => {
    if (!deleteModal.classroomId) return;
    try {
      await deleteClassroom(deleteModal.classroomId);
      toast.success(`Kelas "${deleteModal.classroomName}" berhasil dihapus.`);
      setDeleteModal({ open: false, classroomId: null, classroomName: "" });
      fetchData();
    } catch (error: any) {
      const msg =
        error?.response?.data?.meta?.message ||
        error?.response?.data?.message ||
        "Gagal menghapus kelas.";
      toast.error(msg);
      setDeleteModal({ open: false, classroomId: null, classroomName: "" });
    }
  };

  if (loading) return SkletonListKelas();
  if (error) return <p>{error}</p>;

  return (
    <>
      <div className="overflow-x-auto">
        {/* Page heading */}
        <div className="mb-4 px-2 sm:px-0">
          <h3 className="text-lg font-semibold text-[#1E3A8A]">
            Daftar Kelas
          </h3>
          <p className="text-sm text-[#888888]">
            Kelola kelas dan informasi pembelajaran
          </p>
        </div>

        {/* Searching + Button — mobile: stack vertikal (search full width -> filter 2 kolom -> tombol full width); desktop: sejajar seperti biasa */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3 sm:gap-2 pb-4 px-2 sm:px-0">

          {/* Search + Filter group */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 w-full sm:w-auto">

            {/* Search */}
            <div className="relative w-full sm:w-auto">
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
                className="block w-full sm:w-[200px] lg:w-[300px] p-2 ps-10 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 text-sm"
                placeholder="Cari Kelas"
              />
            </div>

            {/* Filter: 2 kolom sejajar di mobile, inline di desktop */}
            {(role_user === "admin" || role_user === "superadmin") && (
              <div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full sm:w-auto border border-neutral4 rounded-md p-2 text-xs sm:text-sm
          hover:border-primary1 hover:bg-gray-50
          focus:outline-none focus:ring-2 focus:ring-primary5
          transition-all duration-200 cursor-pointer"
                >
                  <option value="all">Semua Status</option>
                  <option value="active">Aktif</option>
                  <option value="inactive">Tidak Aktif</option>
                </select>

                <select
                  value={kategoriFilter}
                  onChange={(e) => {
                    setKategoriFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full sm:w-auto border border-neutral4 rounded-md p-2 text-xs sm:text-sm
            hover:border-primary1 hover:bg-gray-50
            focus:outline-none focus:ring-2 focus:ring-primary5
            transition-all duration-200 cursor-pointer"
                >
                  <option value="all">Semua Kategori</option>
                  <option value="free">Free</option>
                  <option value="premium">Premium</option>
                </select>
              </div>
            )}
          </div>

          {/* Tombol Tambah Kelas — full width di mobile */}
          {role_user == "superadmin" || role_user == "admin" ? (
            <button
              onClick={() => setIsTypeModalOpen(true)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary1 text-white fill-white hover:bg-primary2 focus:ring-primary5 px-4 py-2 lg:px-5 lg:py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
            >
              <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 0 24 24" width="20px">
                <path d="M0 0h24v24H0V0z" fill="none" />
                <path d="M18 13h-5v5c0 .55-.45 1-1 1s-1-.45-1-1v-5H6c-.55 0-1-.45-1-1s.45-1 1-1h5V6c0-.55.45-1 1-1s1 .45 1 1v5h5c.55 0 1 .45 1 1s-.45 1-1 1z" />
              </svg>
              <p>Tambah Kelas</p>
            </button>
          ) : (
            <></>
          )}
        </div>

        {/* Konten: card mobile atau table desktop */}
        {isMobile ? (
          <div className="mx-auto mt-4 w-full">
            <section className="flex flex-col gap-4">
              {kelas.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-8 text-center text-[#888888]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="48"
                    width="48"
                    viewBox="0 -960 960 960"
                    className="opacity-30 fill-current"
                  >
                    <path d="M160-80q-33 0-56.5-23.5T80-160v-440q0-33 23.5-56.5T160-680h200v-120q0-33 23.5-56.5T440-880h80q33 0 56.5 23.5T600-800v120h200q33 0 56.5 23.5T880-600v440q0 33-23.5 56.5T800-80H160Zm280-600h80v-120h-80v120Z" />
                  </svg>
                  <p>Tidak ada kelas tersedia</p>
                </div>
              ) : (
                kelas.map((classroom, index) => (
                  <div
                    key={classroom.id}
                    className="w-full flex flex-col gap-3 border border-slate-200 p-4 rounded-2xl bg-white transition-all duration-300 hover:shadow-md hover:border-[#1E3A8A]/30 transform hover:-translate-y-1 animate-fadeIn"
                    style={{ animationDelay: `${index * 150}ms` }}
                  >
                    {/* Header: icon + nama + dosen + badge kategori */}
                    <div className="flex items-start gap-3">
                      <div className="bg-[#F0F5FE] w-12 h-12 flex-shrink-0 flex justify-center items-center rounded-xl">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          height="20"
                          width="20"
                          viewBox="0 -960 960 960"
                          className="fill-[#1E3A8A]"
                        >
                          <path d="M160-80q-33 0-56.5-23.5T80-160v-440q0-33 23.5-56.5T160-680h200v-120q0-33 23.5-56.5T440-880h80q33 0 56.5 23.5T600-800v120h200q33 0 56.5 23.5T880-600v440q0 33-23.5 56.5T800-80H160Zm280-600h80v-120h-80v120Z" />
                        </svg>
                      </div>

                      <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                        <p className="font-medium text-[#1E3A8A] text-sm leading-snug">
                          {classroom.name}
                        </p>
                        <p className="text-xs text-[#888888] truncate">
                          {classroom.lecture_name || classroom.lecture?.name}
                        </p>
                      </div>

                      {classroom.is_free ? (
                        <span className="flex-shrink-0 bg-green-100 text-green-700 px-2 py-1 rounded-md text-[10px] font-semibold">
                          Free
                        </span>
                      ) : (
                        <span className="flex-shrink-0 bg-purple-100 text-purple-700 px-2 py-1 rounded-md text-[10px] font-semibold">
                          Premium
                        </span>
                      )}
                    </div>

                    {/* Badges: hari, jam, ruang */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {classroom.day_label ? (
                        <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-md text-[11px] font-medium">
                          {classroom.day_label}
                        </span>
                      ) : null}
                      {classroom.time_start && classroom.time_end ? (
                        <span className="bg-green-50 text-green-700 px-2.5 py-1 rounded-md text-[11px] font-medium">
                          {classroom.time_start}–{classroom.time_end}
                        </span>
                      ) : null}
                      {classroom.room ? (
                        <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md text-[11px] font-medium">
                          Ruang {classroom.room}
                        </span>
                      ) : null}
                    </div>

                    {/* Footer: kuota mahasiswa */}
                    <div className="flex items-center gap-1.5 text-xs pt-3 border-t border-slate-100">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        height="14px"
                        viewBox="0 0 24 24"
                        width="14px"
                        className="fill-blue-600"
                      >
                        <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V18c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-1.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05.02.01.03.03.04.04 1.14.83 1.93 1.94 1.93 3.41V18c0 .35-.07.69-.18 1H22c.55 0 1-.45 1-1v-1.5c0-2.33-4.67-3.5-7-3.5z" />
                      </svg>
                      <span className="font-semibold text-blue-700">
                        {classroom.student_count} / {classroom.quota}
                      </span>
                      <span className="text-[#888888]">Mahasiswa</span>
                    </div>

                    {/* Action buttons */}
                    <div className={`grid gap-2 ${role_user === "superadmin" || role_user === "admin" ? "grid-cols-2" : "grid-cols-1"}`}>
                      <Link
                        href={`kelas/${classroom.id}`}
                        className="bg-[#1E3A8A] hover:bg-[#152A66] text-white py-2.5 px-3 rounded-lg text-xs font-medium transition-all duration-300 hover:scale-[1.02] focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none text-center"
                      >
                        Lihat Detail
                      </Link>
                      {(role_user === "superadmin" || role_user === "admin") && (
                        <Link
                          href={{
                            pathname: classroom.is_free
                              ? `kelas/${classroom.id}/edit/free`
                              : `kelas/${classroom.id}/edit/premium`,
                          }}
                          className="bg-yellow-500 hover:bg-yellow-600 text-white py-2.5 px-3 rounded-lg text-xs font-medium transition-all duration-300 hover:scale-[1.02] focus:ring-2 focus:ring-yellow-500/50 focus:outline-none text-center"
                        >
                          Edit
                        </Link>
                      )}
                      {role_user === "superadmin" && (
                        <button
                          disabled={classroom.student_count > 0}
                          onClick={() => {
                            if (classroom.student_count === 0) {
                              setDeleteModal({
                                open: true,
                                classroomId: classroom.id,
                                classroomName: classroom.name,
                              });
                            }
                          }}
                          title={
                            classroom.student_count > 0
                              ? `Tidak bisa dihapus — masih ada ${classroom.student_count} mahasiswa`
                              : "Hapus Kelas"
                          }
                          className={`col-span-2 py-2.5 px-3 rounded-lg text-xs font-medium transition-all duration-300 text-center ${
                            classroom.student_count > 0
                              ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                              : "bg-red-500 hover:bg-red-600 text-white hover:scale-[1.02] focus:ring-2 focus:ring-red-500/50 focus:outline-none"
                          }`}
                        >
                          Hapus Kelas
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
            {/* Table */}
            <div className="overflow-x-auto bg-white rounded-[12px] shadow-sm border border-gray-200">
              <table className="min-w-full text-sm">
                <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
                  <tr className="text-center">
                    <th className="px-6 py-4 text-left font-medium w-16">No</th>
                    <th className="px-6 py-4 text-left font-medium min-w-[200px]">
                      Nama Kelas
                    </th>
                    <th className="px-6 py-4 text-left font-medium min-w-[150px]">
                      Dosen
                    </th>
                    <th className="px-6 py-4 text-center font-medium w-24">
                      Kategori
                    </th>
                    <th className="px-6 py-4 text-center font-medium w-20">
                      Hari
                    </th>
                    <th className="px-6 py-4 text-center font-medium min-w-[120px]">
                      Jam
                    </th>
                    <th className="px-6 py-4 text-center font-medium w-20">
                      Ruang
                    </th>
                    <th className="px-6 py-4 text-center font-medium w-20">
                      Kuota
                    </th>
                    <th className="px-6 py-4 text-center font-medium w-20">
                      Terisi
                    </th>
                    <th className="px-6 py-4 text-center font-medium w-24">
                      Status
                    </th>
                    <th className="px-6 py-4 text-center font-medium min-w-[120px]">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {kelas.length === 0 ? (
                    <tr>
                      <td
                        colSpan={11}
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
                          <p>Tidak ada kelas tersedia</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    kelas.map((classroom, index) => (
                      <tr
                        key={classroom.id}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200"
                      >
                        <td className="px-6 py-4 text-[#888888] w-16">
                          {(currentPage - 1) * itemsPerPage + index + 1}
                        </td>
                        <td className="px-6 py-4 min-w-[250px]">
                          <div className="text-xs flex flex-col gap-1">
                            <p className="font-semibold text-[#1E3A8A] whitespace-normal break-words">
                              {classroom.name}
                            </p>
                            <p className="text-[#888888] whitespace-normal">
                              ({classroom.classroom_category_name || classroom.classroom_category?.name || "-"})
                            </p>
                            {classroom.period_label && (
                              <p className="text-[#888888] whitespace-normal">
                                {classroom.period_label}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-[#888888] min-w-[150px] whitespace-normal break-words">
                          {classroom.lecture_name || classroom.lecture?.name}
                        </td>
                        <td className="px-6 py-4 text-center w-24">
                          {classroom.is_free ? (
                            <span className="inline-block bg-green-100 text-green-700 px-2 py-1 rounded-[6px] text-xs font-medium">
                              Free
                            </span>
                          ) : (
                            <span className="inline-block bg-purple-100 text-purple-700 px-2 py-1 rounded-[6px] text-xs font-medium">
                              Premium
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center w-20">
                          {classroom.day_label ? (
                            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
                              {classroom.day_label}
                            </span>
                          ) : (
                            <span className="text-xs text-[#888888]">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center min-w-[120px]">
                          {classroom.time_start && classroom.time_end ? (
                            <div className="bg-green-100 text-green-700 px-2 py-1 rounded-[6px] text-xs whitespace-nowrap inline-block">
                              {classroom.time_start} - {classroom.time_end}
                            </div>
                          ) : (
                            <span className="text-xs text-[#888888]">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center text-[#888888] w-20">
                          {classroom.room}
                        </td>
                        <td className="px-6 py-4 text-center text-[#888888] w-20">
                          {classroom.quota}
                        </td>
                        <td className="px-6 py-4 text-center text-[#888888] w-20">
                          {classroom.student_count}
                        </td>
                        <td className="px-6 py-4 text-center w-24">
                          {classroom.is_active ? (
                            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
                              Aktif
                            </span>
                          ) : (
                            <span className="bg-red-100 text-red-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
                              Tidak Aktif
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 min-w-[120px]">
                          <div className="flex gap-1.5 justify-center items-center whitespace-nowrap">
                            <Link
                              href={`kelas/${classroom.id}`}
                              className="bg-[#1E3A8A] hover:bg-[#152A66] p-1.5 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                height="16px"
                                viewBox="0 0 24 24"
                                width="16px"
                                className="fill-white"
                              >
                                <path d="M0 0h24v24H0V0z" fill="none" />
                                <path d="M12 4C7 4 2.73 7.11 1 11.5 2.73 15.89 7 19 12 19s9.27-3.11 11-7.5C21.27 7.11 17 4 12 4zm0 12.5c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
                              </svg>
                            </Link>

                            {role_user == "superadmin" && (
                              <Link
                                href={{
                                  pathname: classroom.is_free
                                    ? `kelas/${classroom.id}/edit/free`
                                    : `kelas/${classroom.id}/edit/premium`,
                                }}
                                className="bg-yellow-500 hover:bg-yellow-600 p-1.5 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-yellow-500/50 focus:outline-none"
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
                            )}

                            {role_user == "admin" && (
                              <Link
                                href={{
                                  pathname: classroom.is_free
                                    ? `kelas/${classroom.id}/edit/free`
                                    : `kelas/${classroom.id}/edit/premium`,
                                }}
                                className="bg-yellow-500 hover:bg-yellow-600 p-1.5 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-yellow-500/50 focus:outline-none"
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
                            )}

                            {role_user === "superadmin" && (
                              <button
                                disabled={classroom.student_count > 0}
                                onClick={() => {
                                  if (classroom.student_count === 0) {
                                    setDeleteModal({
                                      open: true,
                                      classroomId: classroom.id,
                                      classroomName: classroom.name,
                                    });
                                  }
                                }}
                                title={
                                  classroom.student_count > 0
                                    ? `Tidak bisa dihapus — masih ada ${classroom.student_count} mahasiswa`
                                    : "Hapus Kelas"
                                }
                                className={`p-1.5 rounded-[6px] transition-all duration-300 focus:outline-none ${
                                  classroom.student_count > 0
                                    ? "bg-gray-200 cursor-not-allowed"
                                    : "bg-red-500 hover:bg-red-600 hover:scale-105 focus:ring-2 focus:ring-red-500/50"
                                }`}
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  height="16px"
                                  viewBox="0 0 24 24"
                                  width="16px"
                                  className={classroom.student_count > 0 ? "fill-gray-400" : "fill-white"}
                                >
                                  <path d="M0 0h24v24H0z" fill="none" />
                                  <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                                </svg>
                              </button>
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

      {/* Pagination Controls — hanya tampil di desktop/table view */}
      {!isMobile && (
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          pageSize={pageSize}
          setPageSize={setPageSize}
          pageSizeOptions={[10, 25, 50]}
        />
      )}

      {/* Pilih Tipe Kelas (Free / Premium) */}
      <Modal
        isOpen={isTypeModalOpen}
        onClose={() => setIsTypeModalOpen(false)}
        title="Pilih Tipe Kelas"
      >
        <div className="p-2 sm:p-4">
          <p className="text-sm text-gray-600 mb-4 text-center">
            Silakan pilih tipe kelas yang sesuai dengan kebutuhan Anda.
          </p>
          <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
            <Link
              href={`/dashboard/${role_user}/kelas/tambah/free`}
              onClick={() => setIsTypeModalOpen(false)}
              className="group flex flex-col items-center justify-center gap-2 p-3 border-2 border-green-200 bg-green-50 rounded-[12px] hover:border-green-500 hover:bg-green-100 transition-all duration-200"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="28"
                height="28"
                className="fill-green-700 group-hover:scale-110 transition-transform"
              >
                <path d="M20 6h-2.18c.11-.31.18-.65.18-1a2.996 2.996 0 0 0-5.5-1.65l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1-1.36 1 1.36L15.38 12 17 10.83 14.92 8H20v6z" />
              </svg>
              <h3 className="font-semibold text-sm text-green-900 group-hover:text-green-700">
                Kelas Free
              </h3>
            </Link>

            <Link
              href={`/dashboard/${role_user}/kelas/tambah/premium`}
              onClick={() => setIsTypeModalOpen(false)}
              className="group flex flex-col items-center justify-center gap-2 p-3 border-2 border-amber-300 bg-amber-50 rounded-[12px] hover:border-amber-500 hover:bg-amber-100 transition-all duration-200"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="28"
                height="28"
                className="fill-amber-600 group-hover:scale-110 transition-transform"
              >
                <path d="M2 19l1-10 4 4 5-9 5 9 4-4 1 10H2zm20 2H2v2h20v-2z" />
              </svg>
              <h3 className="font-semibold text-sm text-amber-900 group-hover:text-amber-700">
                Kelas Premium
              </h3>
            </Link>
          </div>
        </div>
      </Modal>

      <ToastContainer />

      {/* Modal Konfirmasi Hapus Kelas (superadmin only) */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, classroomId: null, classroomName: "" })}
        title="Hapus Kelas"
      >
        <div className="p-2 sm:p-4">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" height="28px" viewBox="0 0 24 24" width="28px" className="fill-red-600">
                <path d="M0 0h24v24H0z" fill="none" />
                <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-[#1E2A4A] text-base">
                Hapus kelas ini?
              </p>
              <p className="text-sm text-[#7A85A3] mt-1">
                Kelas <span className="font-medium text-[#1E3A8A]">&quot;{deleteModal.classroomName}&quot;</span> akan dihapus permanen dan tidak dapat dikembalikan.
              </p>
            </div>
            <div className="flex gap-3 w-full mt-2">
              <button
                onClick={() => setDeleteModal({ open: false, classroomId: null, classroomName: "" })}
                className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg text-sm font-medium hover:bg-gray-50 transition-all"
              >
                Batal
              </button>
              <button
                onClick={handleDeleteKelas}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg text-sm font-medium transition-all"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default HomeDashboardKelasPage;