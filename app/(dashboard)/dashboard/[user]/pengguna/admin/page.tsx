"use client";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";

import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import { AdminResponse } from "@/app/interface/UserManagement";
import Pagination from "@/features/shared/components/PaginationCustom";
import { deleteUserAdmin, getUserAdmin } from "@/app/api/superadmin/userAdmin";
import Modal from "@/features/shared/components/Modal";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import Input from "@/features/shared/components/Input";
import Button from "@/features/shared/components/Button";

const HomeDashboardPenggunaAdmin = () => {
  const access_token = Cookies.get("access_token");
  const role_user = Cookies.get("user_role");

  const [DataAdmin, setDataAdmin] = useState<AdminResponse>();

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 10; // Jumlah data per halaman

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
        response = await getUserAdmin(searchTerm, currentPage, itemsPerPage);
      }

      if (response) {
        setDataAdmin(response);
        setTotalPages(response.meta.pagination.total_pages); // Set total halaman dari meta pagination API
      }
    } catch (error) {
      
    }
  }, [role_user, searchTerm, access_token, currentPage, itemsPerPage]);

  // useEffect untuk memanggil fetchData setiap kali searchTerm berubah
  useEffect(() => {
    fetchData();
  }, [fetchData]); // Jalankan fetchData saat searchTerm berubah

  const [adminId, setAdminId] = useState(0);
  const [adminName, setAdminName] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const handleOpenModal = (adminId: number, adminName: string) => {
    setAdminId(adminId);
    setAdminName(adminName);
    setIsModalOpen(true);
  };
  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleDelete = async () => {
    try {
      const response = await deleteUserAdmin(adminId);
      toast.success(getApiSuccessMessage(response, `Berhasil Menghapus Admin ${adminName}`));
      fetchData();
      handleCloseModal();
    } catch (error) {
      
      toast.error(getApiErrorMessage(error, `Gagal Menghapus Admin : ${adminName}`));
      if (error instanceof Error) {
        
      }
    }
  };

  return (
    <>
      <div className="overflow-x-auto ">
        {/* Searching + Button */}
        <div className="flex flex-column sm:flex-row flex-wrap space-y-4 sm:space-y-0 items-center justify-between pb-4">
          {/* Search */}
          <label className="sr-only">Search</label>
          <div className="relative ml-2">
            <div className="absolute inset-y-0 left-0 rtl:inset-r-0 rtl:right-0 flex items-center ps-3 pointer-events-none">
              <svg
                className="w-5 h-5 text-neutral3"
                aria-hidden="true"
                fill="currentColor"
                viewBox="0 0 20 20"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fill-rule="evenodd"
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
              placeholder="Cari admin"
            />
          </div>
          <Link
            href={"admin/tambah"}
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
            <p>Admin</p>
          </Link>
        </div>

        {/* Table */}
        <div className="overflow-x-auto bg-white rounded-[12px] shadow-sm border border-gray-200">
          <table className="min-w-full text-sm">
            <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
              <tr className="text-center">
                <th className="px-6 py-4 text-left font-medium w-16">No</th>
                <th className="px-6 py-4 text-left font-medium min-w-[200px]">
                  Nama Admin
                </th>
                <th className="px-6 py-4 text-left font-medium min-w-[140px]">
                  Kode Identitas
                </th>
                <th className="px-6 py-4 text-left font-medium min-w-[200px]">
                  Email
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
              {DataAdmin && DataAdmin.data ? (
                DataAdmin.data.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-[#888888]">
                      <div className="flex flex-col items-center gap-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          height="48"
                          width="48"
                          viewBox="0 -960 960 960"
                          className="opacity-30 fill-current"
                        >
                          <path d="M480-480q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM160-160v-112q0-34 17.5-62.5T224-378q62-31 126-46.5T480-440q66 0 130 15.5T736-378q29 15 46.5 43.5T800-272v112H160Z" />
                        </svg>
                        <p>Tidak ada data admin tersedia</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  DataAdmin.data.map((admin, index) => (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200">
                      <td className="px-6 py-4 text-[#888888] w-16">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </td>
                      <td className="px-6 py-4 min-w-[200px]">
                        <p className="font-semibold text-sm text-[#1E3A8A] whitespace-normal break-words">
                          {admin.name}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-[#888888] min-w-[140px]">{admin.identity_code}</td>
                      <td className="px-6 py-4 text-[#888888] min-w-[200px] whitespace-normal break-words">{admin.email}</td>
                      <td className="px-6 py-4 text-center w-24">
                        {admin.is_active ? (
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
                        <div className="flex gap-1 justify-center">
                          <Link
                            href={{
                              pathname: `admin/tambah`,
                              query: {
                                idAdmin: admin.id,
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
                              <path d="M0 0h24v24H0V0z" fill="none" />
                              <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                            </svg>
                          </Link>
                          <button
                            onClick={() => handleOpenModal(admin.id, admin.name)}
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
                  <td colSpan={6} className="px-6 py-8 text-center text-[#888888]">
                    Loading data...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {/* pagination */}
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      </div>
      <Modal
        title="Hapus Admin"
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      >
        <div className="mt-4">
          <p className="mb-4 text-sm">
            Anda yakin ingin menghapus admin <b>{adminName}</b>?
          </p>
          <Button
            text="Hapus Admin"
            className="w-full"
            onClick={handleDelete}
          />
        </div>
      </Modal>
      <ToastContainer />
    </>
  );
};

export default HomeDashboardPenggunaAdmin;
