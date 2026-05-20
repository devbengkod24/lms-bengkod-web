"use client";

import { Kelas } from "@/app/interface/Kelas";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import Modal from "@/app/component/general/Modal";
import EditFormKelas from "@/app/component/general/EditFormKelas";

import Cookies from "js-cookie";
import SkletonListKelas from "@/app/component/skleton/SkletonListKelas";
import { deleteClassroom, getAllClassroom ,getSelectPeriods } from "@/app/api/kelas";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getRole } from "@/app/api/general";
import { access } from "fs";
import Pagination from "@/app/component/general/PaginationCustom";

const HomeDashboardKelasPage = () => {
  // token
  const role_user = Cookies.get("user_role");
  const access_token = Cookies.get("access_token");

  const [kelas, setKelas] = useState<Kelas[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // search feature
  const [searchTerm, setSearchTerm] = useState<string>("");

    // filter and sorting
  const [statusFilter, setStatusFilter] = useState("all");
  const [periodFilter, setPeriodFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("latest");
  const [periods, setPeriods] = useState<any[]>([]);
  // pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [user, setUser] = useState({
    role: "",
  });
  const itemsPerPage = 10;

  // mobile size
  const [isMobile, setIsMobile] = useState<boolean>(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteAction, setDeleteAction] = useState<
    (() => Promise<void>) | null
  >(null);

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
        console.error("Error fetching role:", error);
      }
    };
    fetchRole();
  }, []);

  // ---------- end
  useEffect(() => {
  const fetchPeriods = async () => {
    try {
      const response = await getSelectPeriods();
      setPeriods(response.data);
    } catch (error) {
      console.error("Error fetching periods:", error);
    }
  };

  fetchPeriods();
}, []);

  const fetchData = useCallback(async () => {
    if (!user.role) return;

    try {
      let response;

      // karena api getAllClassroom di superadmin ga ada jd turun level ke admin
      if (user.role == "superadmin") {
        user.role = "admin";
      }

      response = await getAllClassroom(
        searchTerm,
        currentPage,
        itemsPerPage,
        user.role,
        statusFilter,
        sortOrder,
        periodFilter
      );

      if (response) {
        setKelas(response.data);
        setTotalPages(response.meta.pagination.total_pages);
        setLoading(false);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setError("Gagal mengambil data kelas");
    }
  }, [user, searchTerm, access_token, currentPage, itemsPerPage,statusFilter, sortOrder , periodFilter]);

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

  useEffect(() => {
    fetchData();

    const handleResize = () => {
      setIsMobile(window.innerWidth <= 650);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, [fetchData]);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleDelete = async (idClass: number, nameClassroom: string) => {
    try {
      await deleteClassroom(idClass);
      toast.success(`Berhasil Menghapus Kelas ${nameClassroom} 😁`);
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      console.error("Failed to delete classroom", error);
      toast.error(`Gagal Menghapus Kelas 😔: ${error.message}`);
      if (error instanceof Error) {
        console.error("Error message:", error.message);
      }
    }
  };

  const [isSearching, setIsSearching] = useState(false);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
  };

  if (loading) return SkletonListKelas();
  if (error) return <p>{error}</p>;
  return (
    <>
      <div className="overflow-x-auto">
        {/* Searching + Button */}
        <div className="flex gap-2 flex-column sm:flex-row flex-wrap items-center justify-between pb-4">
          {/* Search */}
          <div className=" w-auto flex flex-wrap ">
            {/* Search */}
            <div className="relative ml-2">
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
                className="block w-[200px] lg:w-[300px] p-2 ps-10 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm"
                placeholder="Cari Kelas"
              />
            </div>
            {(role_user === "admin" || role_user === "superadmin") && (
            <div className="flex gap-2 items-center ml-2">
            
            {/* Filter Status */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-neutral4 rounded-md p-2 text-sm 
              hover:border-primary1 hover:bg-gray-50 
              focus:outline-none focus:ring-2 focus:ring-primary5 
              transition-all duration-200 cursor-pointer"
            >
              <option value="all">Semua Status</option>
              <option value="active">Aktif</option>
              <option value="inactive">Tidak Aktif</option>
            </select>

            {/* Sorting */}
            {/* <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
             className="border border-neutral4 rounded-md p-2 text-sm 
              hover:border-primary1 hover:bg-gray-50 
              focus:outline-none focus:ring-2 focus:ring-primary5 
              transition-all duration-200 cursor-pointer"
            >
              <option value="latest">Terbaru</option>
              <option value="oldest">Terlama</option>
            </select> */}

            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              className="border border-neutral4 rounded-md p-2 text-sm 
                hover:border-primary1 hover:bg-gray-50 
                focus:outline-none focus:ring-2 focus:ring-primary5 
                transition-all duration-200 cursor-pointer"
            >
              <option value="all">Semua Periode</option>

              {periods.map((period) => (
                <option key={period.id} value={period.id}>
                  {period.period}
                </option>
              ))}

            </select>

          </div>
          )}
          </div>
          {role_user == "superadmin" || role_user == "admin" ? (
            <Link
              href={"kelas/tambah"}
              className="flex items-center gap-2 bg-primary1 text-white fill-white hover:bg-primary2 focus:ring-primary5 px-4 py-2 lg:px-5 lg:py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="20px"
                viewBox="0 0 24 24"
                width="20px"
              >
                <path d="M0 0h24v24H0V0z" fill="none" />
                <path d="M18 13h-5v5c0 .55-.45 1-1 1s-1-.45-1-1v-5H6c-.55 0-1-.45-1-1s.45-1 1-1h5V6c0-.55.45-1 1-1s1 .45 1 1v5h5c.55 0 1 .45 1 1s-.45 1-1 1z" />
              </svg>
              <p>Tambah Kelas</p>
            </Link>
          ) : (
            <></>
          )}
        </div>

        {isMobile ? (
          <>
            <div className="mx-auto mt-4 w-full">
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-[#1E3A8A]">
                    Daftar Kelas
                  </h3>
                  <p className="text-sm text-[#888888]">
                    Kelola kelas dan informasi pembelajaran
                  </p>
                </div>
                {role_user == "superadmin" && (
                  <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                    <Link
                      href="kelas/tambah"
                      className="flex items-center gap-2 bg-[#1E3A8A] text-white px-4 py-2 rounded-[8px] font-medium transition-all duration-300 hover:bg-[#152A66] transform hover:scale-105 active:scale-95 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none justify-center"
                    >
                      + Tambah Kelas
                    </Link>
                  </div>
                )}
              </div>

              {isMobile ? (
                <section className="flex flex-col gap-4">
                  {kelas.map((classroom, index) => (
                    <div
                      key={classroom.id}
                      className="w-full flex flex-col gap-4 border p-4 rounded-[12px] bg-white transition-all duration-300 hover:shadow-md hover:border-[#1E3A8A]/30 transform hover:-translate-y-1 animate-fadeIn"
                      style={{ animationDelay: `${index * 150}ms` }}
                    >
                      <div className="flex flex-row gap-3">
                        <div className="bg-[#F0F5FE] p-4 aspect-square flex justify-center items-center rounded-[8px] min-w-[60px]">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            height="24"
                            width="24"
                            viewBox="0 -960 960 960"
                            className="fill-[#1E3A8A]"
                          >
                            <path d="M160-80q-33 0-56.5-23.5T80-160v-440q0-33 23.5-56.5T160-680h200v-120q0-33 23.5-56.5T440-880h80q33 0 56.5 23.5T600-800v120h200q33 0 56.5 23.5T880-600v440q0 33-23.5 56.5T800-80H160Zm280-600h80v-120h-80v120Z" />
                          </svg>
                        </div>
                        <div className="flex flex-col gap-2 flex-1">
                          <div className="flex flex-col gap-1">
                            <p className="font-medium text-[#1E3A8A]">
                              {classroom.name}
                            </p>
                            <p className="text-sm text-[#888888]">
                              {classroom.lecture}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="inline-block bg-blue-100 text-blue-700 px-2 py-1 rounded-[6px] text-xs font-medium w-fit">
                              {classroom.day}
                            </span>
                            <span className="text-xs text-[#888888]">
                              {classroom.time_start} - {classroom.time_end}
                            </span>
                          </div>
                          <p className="text-xs text-[#888888]">
                            Ruang: {classroom.room}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3">
                        <div className="flex justify-between text-xs">
                          <div className="flex items-center gap-2 text-blue-700 bg-blue-100 px-3 py-2 rounded-[6px]">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              height="16px"
                              viewBox="0 -960 960 960"
                              width="16px"
                              className="fill-current"
                            >
                              <path d="M0-240v-63q0-43 44-70t116-27q13 0 25 .5t23 2.5q-14 21-21 44t-7 48v65H0Zm240 0v-65q0-32 17.5-58.5T307-410q32-20 76.5-30t96.5-10q53 0 97.5 10t76.5 30q32 20 49 46.5t17 58.5v65H240Zm540 0v-65q0-26-6.5-49T754-397q11-2 22.5-2.5t23.5-.5q72 0 116 26.5t44 70.5v63H780ZM160-440q-33 0-56.5-23.5T80-520q0-34 23.5-57t56.5-23q34 0 57 23t23 57q0 33-23 56.5T160-440Zm640 0q-33 0-56.5-23.5T720-520q0-34 23.5-57t56.5-23q34 0 57 23t23 57q0 33-23 56.5T800-440Zm-320-40q-50 0-85-35t-35-85q0-51 35-85.5t85-34.5q51 0 85.5 34.5T600-600q0 50-34.5 85T480-480Z" />
                            </svg>
                            <div>
                              <div>Mahasiswa</div>
                              <div className="font-semibold">
                                {classroom.student_count} / {classroom.quota}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Link
                            href={`kelas/${classroom.id}`}
                            className="flex-1 bg-[#1E3A8A] hover:bg-[#152A66] text-white py-2 px-3 rounded-[6px] text-xs font-medium transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none text-center"
                          >
                            Lihat Detail
                          </Link>
                          {role_user == "superadmin" && (
                            <>
                              <Link
                                href={{
                                  pathname: `kelas/tambah`,
                                  query: {
                                    idClassroom: classroom.id,
                                    status: "edit",
                                  },
                                }}
                                className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-2 px-3 rounded-[6px] text-xs font-medium transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-yellow-500/50 focus:outline-none text-center"
                              >
                                Edit
                              </Link>
                              <button
                                onClick={() =>
                                  handleOpenDeleteModal(() =>
                                    handleDelete(classroom.id, classroom.name)
                                  )
                                }
                                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 px-3 rounded-[6px] text-xs font-medium transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-red-500/50 focus:outline-none"
                              >
                                Hapus
                              </button>
                            </>
                          )}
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
                            Nama Kelas
                          </th>
                          <th className="px-6 py-4 text-left font-medium">
                            Dosen
                          </th>
                          <th className="px-6 py-4 text-center font-medium">
                            Hari
                          </th>
                          <th className="px-6 py-4 text-center font-medium">
                            Waktu
                          </th>
                          <th className="px-6 py-4 text-center font-medium">
                            Ruang
                          </th>
                          <th className="px-6 py-4 text-center font-medium">
                            Mahasiswa
                          </th>
                          <th className="px-6 py-4 text-center font-medium">
                            Aksi
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {kelas.length === 0 ? (
                          <tr>
                            <td
                              colSpan={8}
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
                              <td className="px-6 py-4 text-[#888888]">
                                {index + 1}
                              </td>
                              <td className="px-6 py-4">
                                <p className="font-semibold text-[#1E3A8A]">
                                  {classroom.name}
                                </p>
                              </td>
                              <td className="px-6 py-4 text-[#888888]">
                                {classroom.lecture}
                              </td>
                              <td className="px-6 py-4 text-center">
                                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-[6px] text-xs font-medium">
                                  {classroom.day}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-center">
                                <div className="bg-green-100 text-green-700 px-2 py-1 rounded-[6px] text-xs">
                                  {classroom.time_start} - {classroom.time_end}
                                </div>
                              </td>
                              <td className="px-6 py-4 text-center text-[#888888]">
                                {classroom.room}
                              </td>
                              <td className="px-6 py-4 text-center">
                                <span className="bg-[#FFC150]/25 text-[#1E3A8A] px-2 py-1 rounded-[6px] text-xs font-semibold">
                                  {classroom.student_count} / {classroom.quota}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex gap-1 justify-center">
                                  <Link
                                    href={`kelas/${classroom.id}`}
                                    className="bg-[#1E3A8A] hover:bg-[#152A66] p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none"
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
                                    <>
                                      <Link
                                        href={{
                                          pathname: `kelas/tambah`,
                                          query: {
                                            idClassroom: classroom.id,
                                            status: "edit",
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
                                            handleDelete(
                                              classroom.id,
                                              classroom.name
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
                                    </>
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
          </>
        ) : (
          <>
            {/* Table */}
            <div className="overflow-x-auto bg-white rounded-[12px] shadow-sm border border-gray-200">
              <table className="min-w-full text-sm">
                <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
                  <tr className="text-center">
                    <th className="px-6 py-4 text-left font-medium w-16">No</th>
                    <th className="px-6 py-4 text-left font-medium min-w-[250px]">
                      Nama Kelas
                    </th>
                    <th className="px-6 py-4 text-left font-medium min-w-[150px]">
                      Dosen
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
                        colSpan={10}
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
                          {index + 1}
                        </td>
                        <td className="px-6 py-4 min-w-[250px]">
                          <div className="text-xs flex flex-col gap-1">
                            <p className="font-semibold text-[#1E3A8A] whitespace-normal break-words">
                              {classroom.name}
                            </p>
                            <p className="text-[#888888] whitespace-normal">
                              ({classroom.class_category || "-"})
                            </p>
                            <p className="text-[#888888] whitespace-normal">
                              {classroom.period}
                            </p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-[#888888] min-w-[150px] whitespace-normal break-words">
                          {classroom.lecture}
                        </td>
                        <td className="px-6 py-4 text-center w-20">
                          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
                            {classroom.day}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center min-w-[120px]">
                          <div className="bg-green-100 text-green-700 px-2 py-1 rounded-[6px] text-xs whitespace-nowrap">
                            {classroom.time_start} - {classroom.time_end}
                          </div>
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
                          <div className="flex gap-1 justify-center flex-wrap">
                            <Link
                              href={`kelas/${classroom.id}`}
                              className="bg-[#1E3A8A] hover:bg-[#152A66] p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none"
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
                              <>
                                <Link
                                  href={{
                                    pathname: `kelas/tambah`,
                                    query: {
                                      idClassroom: classroom.id,
                                      status: "edit",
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
                                      handleDelete(classroom.id, classroom.name)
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
                              </>
                            )}

                            {role_user == "admin" && (
                              <Link
                                href={{
                                  pathname: `kelas/tambah`,
                                  query: {
                                    idClassroom: classroom.id,
                                    status: "edit",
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

      {/* Pagination Controls */}
      <Pagination
        totalPages={totalPages}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={handleCloseDeleteModal}
        title="Confirm Deletion"
      >
        <div className="p-4">
          <p>Apakah kamu ingin menghapus?</p>
          <div className="flex justify-end mt-4">
            <button
              onClick={handleCloseDeleteModal}
              className="px-4 py-2 bg-gray-300 rounded-md"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmDelete}
              className="ml-2 px-4 py-2 bg-red-600 text-white rounded-md"
            >
              Hapus
            </button>
          </div>
        </div>
      </Modal>

      <ToastContainer />
    </>
  );
};

export default HomeDashboardKelasPage;
