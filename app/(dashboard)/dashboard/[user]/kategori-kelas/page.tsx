"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";

import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import Pagination from "@/app/component/general/PaginationCustom";
import Modal from "@/app/component/general/Modal";
import { ClassroomCategoryResponse } from "@/app/interface/ClasroomCategory";
import {
  deleteClassroomCategory,
  getAllClassroomCategory,
} from "@/app/api/clasroomCategory";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

const HomeDashboardClasroomCategoryPage = () => {
  const access_token = Cookies.get("access_token");
  const role_user = Cookies.get("user_role");

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 10; // Jumlah data per halaman

  const [classroomCategoryData, setClassroomCategoryData] =
    useState<ClassroomCategoryResponse[]>();

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [classroomCategoryToDelete, setClasroomCategoryToDelete] = useState<{
    id: number;
    title: string;
  } | null>(null);

  const openDeleteModal = (id: number, title: string) => {
    setClasroomCategoryToDelete({ id, title });
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setClasroomCategoryToDelete(null);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const fetchData = useCallback(async () => {
    if (!access_token) {
      throw new Error("Access token not found");
    }
    try {
      let response;
      if (role_user && (role_user === "superadmin" || role_user === "admin")) {
        response = await getAllClassroomCategory();
      }

      if (response) {
        setClassroomCategoryData(response.data);
        setTotalPages(response.meta.pagination.total_pages); // Set total halaman dari meta pagination API
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, [role_user, searchTerm, access_token, currentPage, itemsPerPage]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (idClassroomCategory) => {
    try {
      const response = await deleteClassroomCategory(idClassroomCategory);
      toast.success(getApiSuccessMessage(response, "Berhasil menghapus kategori kelas"));
      fetchData();
    } catch (error: any) {
      console.error("Gagal menghapus kategori kelas:", error);
      toast.error(getApiErrorMessage(error, "Gagal menghapus kategori kelas"));
    }
  };

  const confirmDelete = () => {
    if (classroomCategoryToDelete) {
      handleDelete(classroomCategoryToDelete.id);
      closeDeleteModal();
    }
  };

  return (
    <>
      <div className="relative overflow-x-auto">
        {/* Searching + Button */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-0 items-stretch sm:items-center justify-between pb-4 px-2 sm:px-0">
          {/* Search */}
          <label className="sr-only">Search</label>
          <div className="relative w-full sm:w-auto">
            <div className="absolute inset-y-0 left-0 rtl:inset-r-0 rtl:right-0 flex items-center ps-3 pointer-events-none">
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
              className="block w-full sm:w-[220px] lg:w-[300px] p-2 ps-10 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 text-sm"
              placeholder="Cari Kategori Kelas"
            />
          </div>
          <Link
            href={"kategori-kelas/tambah"}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary1 text-white fill-white hover:bg-primary2 focus:ring-primary5 px-4 py-2 lg:px-5 lg:py-2.5 font-medium text-sm sm:text-base rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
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
            <p>Kategori Kelas</p>
          </Link>
        </div>

        {/* Table */}
        <div className="overflow-x-auto bg-white rounded-[12px] shadow-sm border border-gray-200">
          <table className="min-w-full text-sm">
            <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
              <tr className="text-center">
                <th className="px-6 py-4 text-left font-medium w-16">No</th>
                <th className="px-6 py-4 text-left font-medium min-w-[250px]">
                  Nama Kategori
                </th>
                <th className="px-6 py-4 text-left font-medium min-w-[300px]">
                  Deskripsi
                </th>
                <th className="px-6 py-4 text-center font-medium min-w-[120px]">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {classroomCategoryData ? (
                classroomCategoryData.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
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
                        <p>Tidak ada kategori kelas tersedia</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  classroomCategoryData.map((category, index) => (
                    <tr
                      key={category.id}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200"
                    >
                      <td className="px-6 py-4 text-[#888888] w-16">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4 min-w-[250px]">
                        <div className="text-xs flex flex-col gap-1">
                          <p className="font-semibold text-[#1E3A8A] whitespace-normal break-words">
                            {category.name}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[#888888] min-w-[300px] whitespace-normal break-words">
                        {category.description}
                      </td>
                      <td className="px-6 py-4 min-w-[120px]">
                        <div className="flex gap-1 justify-center flex-wrap">
                          <Link
                            href={`kategori-kelas/${category.id}/edit`}
                            className="bg-yellow-500 hover:bg-yellow-600 p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-yellow-500/50 focus:outline-none"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              height="16px"
                              viewBox="0 0 24 24"
                              width="16px"
                              className="fill-white"
                            >
                              <path d="M0 0h24v24H0V0z" fill="none" />
                              <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                            </svg>
                          </Link>
                          <button
                            onClick={() =>
                              openDeleteModal(
                                category.id,
                                category.name || "Kategori Kelas"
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
                              <path d="M0 0h24v24H0V0z" fill="none" />
                              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )
              ) : (
                <tr>
                  <td
                    colSpan={4}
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
                      <p>Loading data...</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      </div>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        title="Konfirmasi Hapus"
      >
        <p>
          Apakah Anda yakin ingin menghapus Kategori Kelas{" "}
          {classroomCategoryToDelete?.title}?
        </p>
        <div className="mt-4 flex justify-end">
          <button
            onClick={closeDeleteModal}
            className="bg-gray-300 hover:bg-gray-400 text-black font-bold py-2 px-4 rounded mr-2"
          >
            Batal
          </button>
          <button
            onClick={confirmDelete}
            className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded"
          >
            Hapus
          </button>
        </div>
      </Modal>

      <ToastContainer />
    </>
  );
};

export default HomeDashboardClasroomCategoryPage;
