"use client";
import Link from "next/link";
import React, { use, useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";

import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import Pagination from "@/features/shared/components/PaginationCustom";
import {
  deleteActivityLogs,
  getActivityLogs,
} from "@/app/api/superadmin/activityLogs";
import { ActivityLogRespon } from "@/app/interface/ActivityLogs";
import { formatDate } from "@/app/lib/formatDate";
import Modal from "@/features/shared/components/Modal";
import Button from "@/features/shared/components/Button";

const HomeDashboardLogAktifitasMahasiswa = () => {
  const access_token = Cookies.get("access_token");
  const role_user = Cookies.get("user_role");

  const [activityLogs, setActivityLogs] = useState<ActivityLogRespon>();

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(50);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [expandedAction, setExpandedAction] = useState<number | null>(null);
  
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
      // Check the user's role and fetch data accordingly
      if (role_user && (role_user === "superadmin" || role_user === "admin")) {
        response = await getActivityLogs(
          searchTerm,
          currentPage,
          itemsPerPage,
          startDate,
          endDate
        );
      }

      if (response) {
        setActivityLogs(response);
        setTotalPages(response.meta.pagination.total_pages); // Set total halaman dari meta pagination API
      }
    } catch (error) {
      
    }
  }, [
    role_user,
    searchTerm,
    access_token,
    currentPage,
    itemsPerPage,
    startDate,
    endDate,
  ]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Modal generate token
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [idActivityLog, setIdActivityLog] = useState(0);
  const handleOpenModal = (idActivityLog: number) => {
    setIsModalOpen(true);
    setIdActivityLog(idActivityLog);
  };
  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleDelete = async () => {
    try {
      const response = await deleteActivityLogs(idActivityLog);
      toast.success(getApiSuccessMessage(response, "Berhasil Menghapus Log Aktifitas"));
      fetchData();

      handleCloseModal();
    } catch (error) {
      
      toast.error(getApiErrorMessage(error, "Gagal Menghapus Log Aktifitas"));
    }
  };

  return (
    <>
      <div className="overflow-x-auto">
        {/* Filter Bar */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-3 items-center justify-between pb-4">
          <div className="flex gap-3 items-center flex-wrap">
            {/* Search */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                </svg>
              </div>
              <input
                type="text"
                id="table-search"
                onChange={handleSearchChange}
                className="block w-[200px] lg:w-[280px] py-2 pl-9 pr-3 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Cari log aktifitas"
              />
            </div>

            {/* Items per page */}
            <select
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="py-2 px-3 border border-gray-200 rounded-lg text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value={10}>10 items per page</option>
              <option value={20}>20 items per page</option>
              <option value={50}>50 items per page</option>
              <option value={100}>100 items per page</option>
            </select>
          </div>

          {/* Date Filter */}
          <div className="flex gap-2 items-center text-sm text-gray-600">
            <span className="font-medium">from</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="py-2 px-3 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="font-medium">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="py-2 px-3 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto bg-white rounded-[12px] shadow-sm border border-gray-200">
          <table className="min-w-full text-sm">
            <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
              <tr>
                <th className="px-4 py-4 text-left font-medium" style={{ width: "48px" }}>
                  <input
                    type="checkbox"
                    className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500"
                  />
                </th>
                <th className="px-4 py-4 text-left font-medium" style={{ width: "140px" }}>
                  Nama Pengguna
                </th>
                <th className="px-4 py-4 text-left font-medium">
                  Aksi
                </th>
                <th className="px-4 py-4 text-left font-medium" style={{ width: "130px" }}>
                  IP Address
                </th>
                <th className="px-4 py-4 text-left font-medium" style={{ width: "160px" }}>
                  Device
                </th>
                <th className="px-4 py-4 text-left font-medium" style={{ width: "160px" }}>
                  Waktu
                </th>
                <th className="px-4 py-4 text-center font-medium" style={{ width: "80px" }}>
                  Hapus
                </th>
              </tr>
            </thead>
            <tbody>
              {activityLogs && activityLogs.data ? (
                activityLogs.data.map((log, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200">
                    <td className="px-4 py-4" style={{ width: "48px" }}>
                      <input
                        type="checkbox"
                        className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-4 py-4" style={{ width: "140px" }}>
                      <span className="font-semibold text-[#1E3A8A] text-xs">{log.name}</span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2 min-w-0">
                        <p
                          className="text-xs text-gray-600 truncate max-w-[320px]"
                          title={log.action}
                        >
                          {log.action}
                        </p>
                        {log.action && log.action.length > 60 && (
                          <button
                            onClick={() => {
                              setExpandedAction(expandedAction === index ? null : index);
                            }}
                            className="flex-shrink-0 text-[10px] font-medium text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded-full transition-colors"
                          >
                            {expandedAction === index ? "Tutup" : "Lihat"}
                          </button>
                        )}
                      </div>
                      {expandedAction === index && (
                        <div className="mt-2 p-2 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-600 break-all leading-relaxed max-w-[480px]">
                          {log.action}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 text-xs text-gray-500" style={{ width: "130px" }}>
                      {log.ip_address}
                    </td>
                    <td className="px-4 py-4 text-xs text-gray-500 truncate" style={{ width: "160px", maxWidth: "160px" }}>
                      <span title={log.device}>{log.device}</span>
                    </td>
                    <td className="px-4 py-4 text-xs text-gray-500" style={{ width: "160px" }}>
                      {formatDate(log.created_at)}
                    </td>
                    <td className="px-4 py-4 text-center" style={{ width: "80px" }}>
                      <button
                        onClick={() => handleOpenModal(log.id)}
                        className="p-2 rounded-[6px] bg-red-500 hover:bg-red-600 transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-red-500/50 focus:outline-none"
                        title="Hapus log"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" height="14px" viewBox="0 0 24 24" width="14px" className="fill-white">
                          <path d="M0 0h24v24H0V0z" fill="none" />
                          <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-400">
                    <div className="flex flex-col items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" height="48" width="48" viewBox="0 -960 960 960" className="opacity-30 fill-current">
                        <path d="M200-120q-33 0-56.5-23.5T120-200v-520q0-33 23.5-56.5T200-800h40v-40q0-17 11.5-28.5T280-880q17 0 28.5 11.5T320-840v40h320v-40q0-17 11.5-28.5T680-880q17 0 28.5 11.5T720-840v40h40q33 0 56.5 23.5T840-720v520q0 33-23.5 56.5T760-120H200Zm0-80h560v-400H200v400Zm0-480h560v-40H200v40Zm0 0v-40 40Z" />
                      </svg>
                      <p>Tidak ada log aktivitas</p>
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
        title="Hapus Log Aktifitas"
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      >
        <div className="mt-4">
          <p className="mb-4 text-sm">Anda yakin ingin menghapus log ini?</p>
          <Button
            text="Hapus Log Aktifitas"
            className="w-full"
            onClick={handleDelete}
          />
        </div>
      </Modal>
      <ToastContainer />
    </>
  );
};

export default HomeDashboardLogAktifitasMahasiswa;
