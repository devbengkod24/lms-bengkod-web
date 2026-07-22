"use client";
import Button from "@/app/component/general/Button";
import Input from "@/app/component/general/Input";
import Modal from "@/app/component/general/Modal";
import Cookies from "js-cookie";
import React, { useCallback, useEffect, useState } from "react";
import {
  SendTokenByExcelRequest,
  SendTokenByFormRequest,
  Tokens,
} from "@/app/interface/Tokens";
import {
  getExportTokens,
  getListTokens,
  postGenerateToken,
  postSendTokenByExcel,
  postSendTokenByForm,
} from "@/app/api/admin/token";
import Pagination from "@/app/component/general/PaginationCustom";
import { formatDate } from "@/app/lib/formatDate";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import { saveAs } from "file-saver";
import { getClassroomCategory } from "@/app/api/kelas";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

const HomeDashboardTokenPage = () => {
  const access_token = Cookies.get("access_token");
  const role_user = Cookies.get("user_role");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 20;

  const [listTokens, setListTokens] = useState<Tokens>();

  const [used, setUsed] = useState("");
  const [expired, setExpired] = useState("");

  const [totalToken, setTotalToken] = useState(0);
  const [startDateToken, setStartDateToken] = useState("");
  const [endDateToken, setEndDateToken] = useState("");

  const [isModalSendTokenByFormOpen, setIsModalSendTokenByFormOpen] =
    useState(false);
  const [sendTokenForm, setSendTokenForm] = useState<SendTokenByFormRequest>({
    identityCode: "",
    name: "",
    email: "",
    password: "",
    categoryClassId: 0,
  });

  const [isModalSendTokenByExcelOpen, setIsModalSendTokenByExcelOpen] =
    useState(false);
  const [sendTokenExcel, setSendTokenExcel] = useState<SendTokenByExcelRequest>(
    {
      file: null,
      categoryClassId: 0,
    }
  );

  const [classroomCategoru, setClassroomCategory] = useState([
    {
      id: 0,
      name: "",
      description: "",
      created_at: "",
      updated_at: "",
    },
  ]);

  const handleSendTokenByForm = async () => {
    try {
      const response = await postSendTokenByForm(sendTokenForm);

      // Success handling
      toast.success(getApiSuccessMessage(response, "Berhasil Mengirimkan Token"));
      setIsModalSendTokenByFormOpen(false);
    } catch (error) {
      // Log error and show toast message
      console.log(error);
      toast.error(getApiErrorMessage(error, "Gagal Mengirimkan Token"));
    }
  };

  const handleSendTokenByExcel = async () => {
    try {
      const formData = new FormData();
      formData.append("student_data", sendTokenExcel.file);
      formData.append(
        "category_class_id",
        sendTokenExcel.categoryClassId.toString()
      );

      const response = await postSendTokenByExcel(formData);

      // Success handling
      toast.success(getApiSuccessMessage(response, "Berhasil Mengirimkan Token by Excel"));
      setIsModalSendTokenByExcelOpen(false);
    } catch (error) {
      // Log error and show toast message
      console.log(error);
      toast.error(getApiErrorMessage(error, "Gagal Mengirimkan Token by Excel"));
    }
  };

  // Fetch token data
  const fetchData = useCallback(async () => {
    if (!access_token) {
      throw new Error("Access token not found");
    }
    try {
      let response;
      if (role_user && (role_user === "superadmin" || role_user === "admin")) {
        response = await getListTokens(
          used,
          expired,
          currentPage,
          itemsPerPage
        );
      }

      if (response) {
        setListTokens(response);
        setTotalPages(response.meta.pagination.total_pages);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, [used, expired, role_user, access_token, currentPage, itemsPerPage]);

  const fetchListClassroomCategory = async () => {
    if (!access_token) {
      throw new Error("Access token not found");
    }
    try {
      const response = await getClassroomCategory();
      setClassroomCategory(response.data);
      console.log(response.data);
    } catch (error) {
      console.error("Error fetching data:", error.message);
    }
  };

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Modal generate token
  const [isModalGenerateTokenOpen, setIsModalGenerateTokenOpen] =
    useState(false);
  const handleOpenModalGenerateToken = () => {
    setIsModalGenerateTokenOpen(true);
  };
  const handleCloseModalGenerateToken = () => {
    setIsModalGenerateTokenOpen(false);
  };
  // Modal export token
  const [isModalExportTokenOpen, setIsModalExportTokenOpen] = useState(false);
  const handleOpenModalExportToken = () => {
    setIsModalExportTokenOpen(true);
  };
  const handleCloseModalExportToken = () => {
    setIsModalExportTokenOpen(false);
  };

  // Copy token
  const [copied, setCopied] = useState<number | null>(null);
  const handleCopy = (url: string, index: number) => {
    navigator.clipboard
      .writeText(url)
      .then(() => {
        setCopied(index);
        setTimeout(() => {
          setCopied(null);
        }, 2000);
      })
      .catch((error) => console.error("Failed to copy", error));
  };

  // Handle post generate token
  const handlePostGenerateToken = async () => {
    try {
      const response = await postGenerateToken(
        totalToken,
        startDateToken,
        endDateToken
      );

      // Success handling
      toast.success(getApiSuccessMessage(response, "Berhasil Generate Token"));
      setIsModalGenerateTokenOpen(false);
    } catch (error) {
      // Log error and show toast message
      console.error("Failed to generate token", error);
      toast.error(getApiErrorMessage(error, "Gagal Generate Token"));
    }
  };

  // Handle export token
  const handleExportToken = async () => {
    try {
      const response = await getExportTokens(used, expired);
      const blob = new Blob([response], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      saveAs(blob, "activate_tokens.xlsx");
    } catch (error) {
      // Log error and show toast message
      console.error("Failed to export token", error);
      toast.error(getApiErrorMessage(error, "Gagal Export Token"));
    }
  };

  return (
    <>
      <div className="relative overflow-x-auto">
        <div className="flex flex-col lg:flex-row flex-wrap gap-4 lg:items-center lg:justify-between pb-4">
          {/* Filter Status */}
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-row sm:gap-3">
            <div className="flex flex-col gap-1 min-w-0">
              <label htmlFor="isUsed" className="text-xs text-neutral2">
                Status Penggunaan
              </label>
              <select
                id="isUsed"
                name="isUsed"
                className="w-full sm:w-auto py-1.5 px-2 bg-white border rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 text-sm border-neutral4"
                onChange={(e) => setUsed(e.target.value)}
              >
                <option value="">Semua</option>
                <option value="true">Digunakan</option>
                <option value="false">Belum Digunakan</option>
              </select>
            </div>

            <div className="flex flex-col gap-1 min-w-0">
              <label htmlFor="expired" className="text-xs text-neutral2">
                Status Kadaluarsa
              </label>
              <select
                id="expired"
                name="expired"
                className="w-full sm:w-auto py-1.5 px-2 bg-white border rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 text-sm border-neutral4"
                onChange={(e) => setExpired(e.target.value)}
              >
                <option value="">Semua</option>
                <option value="true">Kadaluarsa</option>
                <option value="false">Belum Kadaluarsa</option>
              </select>
            </div>
          </div>

          {/* Tombol aksi */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-2">
            <div className="relative">
              <button
                className="w-full sm:w-auto cursor-pointer flex items-center justify-center gap-2 bg-primary1 text-white fill-white hover:bg-primary2 focus:ring-primary5 px-4 py-2 lg:px-5 lg:py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
                onClick={() => {
                  const dropdown = document.getElementById("dropdown-send-token");
                  if (dropdown) {
                    dropdown.classList.toggle("hidden");
                  }
                }}
              >
                <p>Send Token</p>
                <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 0 24 24" width="20px" fill="white">
                  <path d="M7 10l5 5 5-5H7z" />
                </svg>
              </button>
              <div
                id="dropdown-send-token"
                className="hidden absolute z-10 mt-2 w-48 bg-white rounded-md shadow-lg"
              >
                <button
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  onClick={() => {
                    fetchListClassroomCategory();
                    setIsModalSendTokenByFormOpen(true);
                  }}
                >
                  Send Token By Form
                </button>
                <button
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  onClick={() => {
                    fetchListClassroomCategory();
                    setIsModalSendTokenByExcelOpen(true);
                  }}
                >
                  Send Token By Excel
                </button>
              </div>
            </div>

            <div
              onClick={() => handleOpenModalGenerateToken()}
              className="w-full sm:w-auto cursor-pointer flex items-center justify-center gap-2 bg-primary1 text-white fill-white hover:bg-primary2 focus:ring-primary5 px-4 py-2 lg:px-5 lg:py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="20px"
                viewBox="0 -960 960 960"
                width="20px"
              >
                <path d="M480-80 120-280v-400l360-200 360 200v400L480-80ZM364-590q23-24 53-37t63-13q33 0 63 13t53 37l120-67-236-131-236 131 120 67Zm76 396v-131q-54-14-87-57t-33-98q0-11 1-20.5t4-19.5l-125-70v263l240 133Zm40-206q33 0 56.5-23.5T560-480q0-33-23.5-56.5T480-560q-33 0-56.5 23.5T400-480q0 33 23.5 56.5T480-400Zm40 206 240-133v-263l-125 70q3 10 4 19.5t1 20.5q0 55-33 98t-87 57v131Z" />
              </svg>
              <p>Generate Token</p>
            </div>

            <div
              onClick={() => handleOpenModalExportToken()}
              className="w-full sm:w-auto cursor-pointer flex items-center justify-center gap-2 bg-primary1 text-white fill-white hover:bg-primary2 focus:ring-primary5 px-4 py-2 lg:px-5 lg:py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="20px"
                viewBox="0 -960 960 960"
                width="20px"
              >
                <path d="M240-40q-33 0-56.5-23.5T160-120v-440q0-33 23.5-56.5T240-640h120v80H240v440h480v-440H600v-80h120q33 0 56.5 23.5T800-560v440q0 33-23.5 56.5T720-40H240Zm200-280v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z" />
              </svg>
              <p>Export Token</p>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto bg-white rounded-[12px] shadow-sm border border-gray-200">
          <table className="min-w-full text-sm">
            <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
              <tr className="text-center">
                <th className="px-6 py-4 text-left font-medium w-16">
                  <div className="flex items-center">
                    <input
                      id="checkbox-all-search"
                      type="checkbox"
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label className="sr-only">checkbox</label>
                  </div>
                </th>
                <th className="px-6 py-4 text-left font-medium min-w-[200px]">
                  Token
                </th>
                <th className="px-6 py-4 text-center font-medium min-w-[120px]">
                  Tanggal Aktif
                </th>
                <th className="px-6 py-4 text-center font-medium min-w-[120px]">
                  Tanggal Kadaluarsa
                </th>
                <th className="px-6 py-4 text-center font-medium w-32">
                  Status
                </th>
                <th className="px-6 py-4 text-center font-medium min-w-[80px]">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {listTokens && listTokens.data ? (
                listTokens.data.map((token, index) => (
                  <tr
                    key={index}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200"
                  >
                    <td className="px-6 py-4 w-16">
                      <div className="flex items-center">
                        <input
                          id="checkbox-table-search-1"
                          type="checkbox"
                          className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <label className="sr-only">checkbox</label>
                      </div>
                    </td>
                    <td className="px-6 py-4 min-w-[200px]">
                      <div className="text-xs">
                        <p className="font-semibold text-[#1E3A8A] whitespace-normal break-words">
                          {token.token}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center min-w-[120px]">
                      <div className="bg-blue-100 text-blue-700 px-2 py-1 rounded-[6px] text-xs whitespace-nowrap">
                        {formatDate(token.started)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center min-w-[120px]">
                      <div className="bg-purple-100 text-purple-700 px-2 py-1 rounded-[6px] text-xs whitespace-nowrap">
                        {formatDate(token.expired)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center w-32">
                      <div className="flex flex-col gap-1">
                        {token.is_expired ? (
                          <span className="bg-red-100 text-red-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
                            Kadaluarsa
                          </span>
                        ) : (
                          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
                            Aktif
                          </span>
                        )}
                        {token.is_used ? (
                          <span className="bg-red-100 text-red-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
                            Digunakan
                          </span>
                        ) : (
                          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap">
                            Belum Digunakan
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 min-w-[80px]">
                      <div className="flex gap-1 justify-center">
                        <button
                          className={`p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:outline-none ${copied === index
                            ? "bg-green-500 hover:bg-green-600 focus:ring-green-500/50"
                            : "bg-[#1E3A8A] hover:bg-[#152A66] focus:ring-[#1E3A8A]/50"
                            }`}
                          onClick={() => handleCopy(token.token, index)}
                          title={copied === index ? "Copied!" : "Copy Token"}
                        >
                          {copied === index ? (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              height="16px"
                              viewBox="0 0 24 24"
                              width="16px"
                              className="fill-white"
                            >
                              <path d="M0 0h24v24H0V0z" fill="none" />
                              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.59l-3.3-3.3a.996.996 0 111.41-1.41L11 13.17l5.3-5.3a.996.996 0 111.41 1.41L11 16.59z" />
                            </svg>
                          ) : (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              height="16px"
                              viewBox="0 -960 960 960"
                              width="16px"
                              className="fill-white"
                            >
                              <path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h167q11-35 43-57.5t70-22.5q40 0 71.5 22.5T594-840h166q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h560v-560h-80v120H280v-120h-80v560Zm280-560q17 0 28.5-11.5T520-800q0-17-11.5-28.5T480-840q-17 0-28.5 11.5T440-800q0 17 11.5 28.5T480-760Z" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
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
                        <path d="M240-80q-50 0-85-35t-35-85v-120h120v-560l60-80h360l60 80v560h120v120q0 50-35 85t-85 35H240Zm480-80q17 0 28.5-11.5T760-200v-40H200v40q0 17 11.5 28.5T240-160h480Zm-360-160h240v-480H360v480Zm-80 0h40v-480h-40v480Zm320 0h40v-480h-40v480ZM200-200v-40 40Z" />
                      </svg>
                      <p>Tidak ada token tersedia</p>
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
        title="Generate Token"
        isOpen={isModalGenerateTokenOpen}
        onClose={handleCloseModalGenerateToken}
      >
        <div className="mt-4">
          <Input
            label=""
            type="number"
            name="token"
            placeholder="Masukkan Jumlah Token"
            required
            min={1}
            onChange={(e) => {
              const value = parseInt(e.target.value, 10);
              if (value >= 1) {
                setTotalToken(value);
              } else {
                setTotalToken(1);
              }
            }}
          />
          <Input
            label="Start Date"
            type="datetime-local"
            name="startDate"
            placeholder="Masukkan Waktu Aktif"
            required
            onChange={(e) => setStartDateToken(e.target.value)}
          />
          <Input
            label="End Date"
            type="datetime-local"
            name="endDate"
            placeholder="Masukkan Waktu Expired"
            required
            onChange={(e) => setEndDateToken(e.target.value)}
          />
          <Button
            text="Generate Token"
            className="w-full"
            onClick={handlePostGenerateToken}
          />
        </div>
      </Modal>
      <Modal
        title="Export Token"
        isOpen={isModalExportTokenOpen}
        onClose={handleCloseModalExportToken}
      >
        <div className="mt-4">
          <div className="mb-4">
            <p className="text-xs text-neutral2">Filter Data</p>
            <div className="flex justify-between mt-1">
              <select
                className="py-1.5 px-2 bg-white border rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm border-neutral4"
                name="isUsed"
                id="isUsed"
                onChange={(e) => setUsed(e.target.value)}
              >
                <option value="">Semua</option>
                <option value="true">Digunakan</option>
                <option value="false">Belum Digunakan</option>
              </select>
              <select
                className="py-1.5 px-2 bg-white border rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm border-neutral4"
                name="expired"
                id="expired"
                onChange={(e) => setExpired(e.target.value)}
              >
                <option value="">Semua</option>
                <option value="true">Kadaluarsa</option>
                <option value="false">Belum Kadaluarsa</option>
              </select>
            </div>
          </div>
          <Button
            text="Export Token"
            className="w-full"
            onClick={handleExportToken}
          />
        </div>
      </Modal>
      <Modal
        title="Send Token"
        isOpen={isModalSendTokenByFormOpen}
        onClose={() => setIsModalSendTokenByFormOpen(false)}
      >
        <div className="mt-4">
          <Input
            label="Identity Code"
            type="text"
            name="identityCode"
            placeholder="Masukkan Identity Code"
            required
            onChange={(e) =>
              setSendTokenForm((prev) => ({
                ...prev,
                identityCode: e.target.value,
              }))
            }
          />
          <Input
            label="Name"
            type="text"
            name="name"
            placeholder="Masukkan Nama"
            required
            onChange={(e) =>
              setSendTokenForm((prev) => ({ ...prev, name: e.target.value }))
            }
          />
          <Input
            label="Email"
            type="email"
            name="email"
            placeholder="Masukkan Email"
            required
            onChange={(e) =>
              setSendTokenForm((prev) => ({ ...prev, email: e.target.value }))
            }
          />
          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="Masukkan Password"
            required
            onChange={(e) =>
              setSendTokenForm((prev) => ({
                ...prev,
                password: e.target.value,
              }))
            }
          />
          <div className="mb-4">
            <label
              htmlFor="categoryClassId"
              className="block text-sm font-medium text-gray-700"
            >
              Category Class
            </label>
            <select
              id="categoryClassId"
              name="categoryClassId"
              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-primary5 focus:border-primary1 sm:text-sm"
              required
              onChange={(e) =>
                setSendTokenForm((prev) => ({
                  ...prev,
                  categoryClassId: parseInt(e.target.value, 10),
                }))
              }
            >
              <option value="">Pilih Category Class</option>
              {classroomCategoru.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <Button
            text="Send Token"
            className="w-full"
            onClick={handleSendTokenByForm}
          />
        </div>
      </Modal>
      <Modal
        title="Send Token By Excel"
        isOpen={isModalSendTokenByExcelOpen}
        onClose={() => setIsModalSendTokenByExcelOpen(false)}
      >
        <div className="mt-4">
          <div className="mb-4">
            <label
              htmlFor="excelFile"
              className="block text-sm font-medium text-gray-700"
            >
              Upload Excel File
            </label>
            <input
              type="file"
              id="excelFile"
              name="excelFile"
              accept=".xlsx, .xls"
              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-primary5 focus:border-primary1 sm:text-sm"
              required
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setSendTokenExcel((prev) => ({
                    ...prev,
                    file: file,
                  }));
                }
              }}
            />
          </div>
          <div className="mb-4">
            <label
              htmlFor="categoryClassIdExcel"
              className="block text-sm font-medium text-gray-700"
            >
              Category Class
            </label>
            <select
              id="categoryClassIdExcel"
              name="categoryClassIdExcel"
              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-primary5 focus:border-primary1 sm:text-sm"
              required
              onChange={(e) => {
                const selectedCategory = parseInt(e.target.value, 10);
                setSendTokenExcel((prev) => ({
                  ...prev,
                  categoryClassId: selectedCategory,
                }));
              }}
            >
              <option value="">Pilih Category Class</option>
              {classroomCategoru.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <Button
            text="Send Token"
            className="w-full"
            onClick={handleSendTokenByExcel}
          />
        </div>
      </Modal>
      <ToastContainer />
    </>
  );
};

export default HomeDashboardTokenPage;
