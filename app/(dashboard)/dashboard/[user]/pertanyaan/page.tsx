"use client";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import Pagination from "@/app/component/general/PaginationCustom";
import Modal from "@/app/component/general/Modal";
import Button from "@/app/component/general/Button";
import { FAQResponse } from "@/app/interface/dashboard/admin/FAQ";
import {
  deleteAdminFAQ,
  getAdminAnsweredFAQ,
  postAdminFAQ,
  putAdminFAQ,
} from "@/app/api/admin/faq";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import Input from "@/app/component/general/Input";

const HomeDashboardPertanyaan = () => {
  const access_token = Cookies.get("access_token");
  const role_user = Cookies.get("user_role");

  const [FAQ, setFAQ] = useState<FAQResponse>();
  const [isLoading, setIsLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [status, setStatus] = useState(0);
  const itemsPerPage = 10;

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const fetchData = useCallback(async () => {
    if (!access_token) {
      throw new Error("Access token not found");
    }
    setIsLoading(true);
    try {
      let response;
      if (role_user && (role_user === "superadmin" || role_user === "admin")) {
        response = await getAdminAnsweredFAQ(
          searchTerm,
          currentPage,
          itemsPerPage,
          status
        );
      }

      if (response) {
        setFAQ(response);
        setTotalPages(response.meta.pagination.total_pages);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [role_user, searchTerm, access_token, currentPage, itemsPerPage, status]);

  // useEffect untuk memanggil fetchData setiap kali searchTerm berubah
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const [FAQId, setFAQId] = useState(0);
  const [FAQQuestion, setFAQQuestion] = useState("");
  const [FAQAnswer, setFAQAnswer] = useState("");
  const [FAQStatus, setFAQStatus] = useState<number>();

  // Add FAQ
  const [isModalAddOpen, setIsModalAddOpen] = useState(false);
  const handleOpenModalAdd = () => {
    setIsModalAddOpen(true);
  };
  const handleCloseModalAdd = () => {
    setIsModalAddOpen(false);
  };

  const handleAdd = async () => {
    try {
      const response = await postAdminFAQ(FAQQuestion, FAQAnswer, FAQStatus);
      toast.success(getApiSuccessMessage(response, `Berhasil menambahkan FAQ ${FAQQuestion}`));
      fetchData();
      handleCloseModalAdd();
    } catch (error) {
      console.error("Failed to delete classroom", error);
      toast.error(getApiErrorMessage(error, `Gagal menambahkan FAQ : ${FAQQuestion}`));
      if (error instanceof Error) {
        console.error("Error message:", error.message);
      }
    }
  };

  // Edit FAQ
  const [isModalEditOpen, setIsModalEditOpen] = useState(false);
  const handleOpenModalEdit = (
    FAQId: number,
    FAQQuestion: string,
    FAQAnswer: string,
    FAQStatus: number
  ) => {
    setFAQId(FAQId);
    setFAQQuestion(FAQQuestion);
    setFAQAnswer(FAQAnswer);
    setFAQStatus(FAQStatus);
    setIsModalEditOpen(true);
  };
  const handleCloseModalEdit = () => {
    setIsModalEditOpen(false);
  };

  const handleEdit = async () => {
    try {
      const response = await putAdminFAQ(FAQId, FAQQuestion, FAQAnswer, FAQStatus);
      toast.success(getApiSuccessMessage(response, `Berhasil mengedit FAQ ${FAQQuestion}`));
      fetchData();
      handleCloseModalEdit();
    } catch (error) {
      console.error("Failed to delete classroom", error);
      toast.error(getApiErrorMessage(error, `Gagal mengedit FAQ : ${FAQQuestion}`));
      if (error instanceof Error) {
        console.error("Error message:", error.message);
      }
    }
  };

  // Delete FAQ
  const [isModalDeleteOpen, setIsModalDeleteOpen] = useState(false);
  const handleOpenModalDelete = (FAQId: number, FAQQuestion: string) => {
    setFAQId(FAQId);
    setFAQQuestion(FAQQuestion);
    setIsModalDeleteOpen(true);
  };
  const handleCloseModalDelete = () => {
    setIsModalDeleteOpen(false);
  };

  const handleDelete = async () => {
    try {
      const response = await deleteAdminFAQ(FAQId);
      toast.success(getApiSuccessMessage(response, `Berhasil menghapus FAQ ${FAQQuestion}`));
      fetchData();
      handleCloseModalDelete();
    } catch (error) {
      console.error("Failed to delete classroom", error);
      toast.error(getApiErrorMessage(error, `Gagal menghapus FAQ : ${FAQQuestion}`));
      if (error instanceof Error) {
        console.error("Error message:", error.message);
      }
    }
  };

  return (
    <>
      <div className="overflow-x-auto w-full">
        {/* Searching + Button */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:items-center sm:justify-between pb-4">
          <div className="flex flex-row gap-2 w-full sm:w-auto">
            {/* Search — lebih panjang */}
            <label className="sr-only">Search</label>
            <div className="relative flex-1 sm:flex-none">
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
                className="block w-full sm:w-[280px] lg:w-[380px] p-2 ps-10 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 text-sm"
                placeholder="Cari pertanyaan"
              />
            </div>

            {/* Status Selector — lebih pendek, shrink biar gak makan tempat search */}
            <select
              value={status}
              onChange={(e) => setStatus(Number(e.target.value))}
              className="shrink-0 w-[110px] sm:w-auto bg-white block p-2 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 text-sm"
            >
              <option value={0}>Semua</option>
              <option value={1}>Tidak Ditampilkan</option>
              <option value={2}>Ditampilkan di FAQ</option>
              <option value={3}>Ditampilkan di Home Page</option>
            </select>
          </div>

          <button
            onClick={() => handleOpenModalAdd()}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary1 text-white fill-white hover:bg-primary2 focus:ring-primary5 px-4 py-2 lg:px-5 lg:py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
          >
            <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 0 24 24" width="20px">
              <path d="M0 0h24v24H0V0z" fill="none" />
              <path d="M18 13h-5v5c0 .55-.45 1-1 1s-1-.45-1-1v-5H6c-.55 0-1-.45-1-1s.45-1 1-1h5V6c0-.55.45-1 1-1s1 .45 1 1v5h5c.55 0 1 .45 1 1s-.45 1-1 1z" />
            </svg>
            <p>FAQ</p>
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto bg-white rounded-[12px] shadow-sm border border-gray-200">
          <table className="min-w-full text-sm">
            <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
              <tr className="text-center">
                <th className="px-6 py-4 text-left font-medium w-16">No</th>
                <th className="px-6 py-4 text-left font-medium min-w-[300px]">
                  Pertanyaan
                </th>
                <th className="px-6 py-4 text-left font-medium min-w-[300px]">
                  Jawaban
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
              {isLoading ? (
                [...Array(5)].map((_, idx) => (
                  <tr key={idx} className="border-b border-gray-100 animate-pulse">
                    <td className="px-6 py-4 w-16">
                      <div className="h-4 bg-gray-200 rounded w-6" />
                    </td>
                    <td className="px-6 py-4 min-w-[300px]">
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-5/6" />
                        <div className="h-3 bg-gray-200 rounded w-2/3" />
                      </div>
                    </td>
                    <td className="px-6 py-4 min-w-[300px]">
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-full" />
                        <div className="h-3 bg-gray-200 rounded w-4/5" />
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center w-24">
                      <div className="h-6 bg-gray-200 rounded-[6px] w-16 mx-auto" />
                    </td>
                    <td className="px-6 py-4 min-w-[120px]">
                      <div className="flex gap-1 justify-center">
                        <div className="h-8 w-8 bg-gray-200 rounded-[6px]" />
                        <div className="h-8 w-8 bg-gray-200 rounded-[6px]" />
                      </div>
                    </td>
                  </tr>
                ))
              ) : FAQ && FAQ.data && FAQ.data.length > 0 ? (
                FAQ.data.map((faq, index) => (
                  <tr
                    key={faq.id || index}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200"
                  >
                    <td className="px-6 py-4 text-[#888888] w-16">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 min-w-[300px]">
                      <div className="text-xs">
                        <p className="font-semibold text-[#1E3A8A] whitespace-normal break-words">
                          {faq.question}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[#888888] min-w-[300px]">
                      <div className="text-xs whitespace-normal break-words">
                        {faq.answer}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center w-24">
                      {faq.status === 3 ? (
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
                      <div className="flex gap-1 justify-center flex-nowrap">

                        <button
                          onClick={() =>
                            handleOpenModalEdit(
                              faq.id,
                              faq.question,
                              faq.answer,
                              faq.status
                            )
                          }
                          className="bg-yellow-500 hover:bg-yellow-600 p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-yellow-500/50 focus:outline-none"
                          title="Edit"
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
                        </button>

                        <button
                          onClick={() =>
                            handleOpenModalDelete(faq.id, faq.question)
                          }
                          className="bg-red-500 hover:bg-red-600 p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-red-500/50 focus:outline-none"
                          title="Hapus"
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
              ) : (
                <tr>
                  <td
                    colSpan={5}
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
                        <path d="M484-247q16 0 27-11t11-27q0-16-11-27t-27-11q-16 0-27 11t-11 27q0 16 11 27t27 11Zm-35-146h59q0-26 6.5-47.5T555-490q31-26 44-51t13-55q0-53-34.5-85T486-713q-49 0-86.5 24.5T345-621l53 20q11-28 33-43.5t52-15.5q34 0 55 18.5t21 47.5q0 22-13 41.5T508-512q-30 26-44.5 51.5T449-393Zm31 313q-82 0-155-31.5t-127.5-86Q143-252 111.5-325T80-480q0-83 31.5-156t86-127Q252-817 325-848.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 82-31.5 155T763-197.5q-54 54.5-127 86T480-80Z" />
                      </svg>
                      <p>Tidak ada pertanyaan FAQ tersedia</p>
                    </div>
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

      {/* Modal Tambah FAQ */}
      <Modal
        title="Tambah FAQ"
        isOpen={isModalAddOpen}
        onClose={handleCloseModalAdd}
      >
        <div className="mt-4">
          <Input
            label="Pertanyaan"
            type="text"
            name="question"
            placeholder="Masukkan Pertanyaan"
            required
            onChange={(e) => setFAQQuestion(e.target.value)}
          />
          <Input
            label="Jawaban"
            type="text"
            name="question"
            placeholder="Masukkan Jawaban"
            required
            onChange={(e) => setFAQAnswer(e.target.value)}
          />

          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm font-medium text-neutral1">
              Tampilkan di Home Page
            </span>
            <button
              type="button"
              onClick={() => setFAQStatus(FAQStatus === 3 ? 1 : 3)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${FAQStatus === 3 ? "bg-primary1" : "bg-gray-300"
                }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${FAQStatus === 3 ? "translate-x-6" : "translate-x-1"
                  }`}
              />
            </button>
          </div>
          <Button text="Tambah FAQ" className="w-full" onClick={handleAdd} />
        </div>
      </Modal>

      {/* Modal Edit FAQ */}
      <Modal
        title="Edit FAQ"
        isOpen={isModalEditOpen}
        onClose={handleCloseModalEdit}
      >
        <div className="mt-4">
          <Input
            label="Pertanyaan"
            type="text"
            name="question"
            placeholder="Masukkan Pertanyaan"
            required
            value={FAQQuestion}
            onChange={(e) => setFAQQuestion(e.target.value)}
          />
          <Input
            label="Jawaban"
            type="text"
            name="question"
            placeholder="Masukkan Jawaban"
            required
            value={FAQAnswer}
            onChange={(e) => setFAQAnswer(e.target.value)}
          />

          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm font-medium text-neutral1">
              Tampilkan di Home Page
            </span>
            <button
              type="button"
              onClick={() => setFAQStatus(FAQStatus === 3 ? 1 : 3)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${FAQStatus === 3 ? "bg-primary1" : "bg-gray-300"
                }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${FAQStatus === 3 ? "translate-x-6" : "translate-x-1"
                  }`}
              />
            </button>
          </div>

          <Button text="Edit FAQ" className="w-full" onClick={handleEdit} />
        </div>
      </Modal>

      {/* Modal Hapus FAQ */}
      <Modal
        title="Hapus FAQ"
        isOpen={isModalDeleteOpen}
        onClose={handleCloseModalDelete}
      >
        <div className="mt-4">
          <p className="mb-4 text-sm">
            Anda yakin ingin menghapus FAQ <b>{FAQQuestion}</b>
          </p>
          <Button text="Hapus FAQ" className="w-full" onClick={handleDelete} />
        </div>
      </Modal>
      <ToastContainer />
    </>
  );
};

export default HomeDashboardPertanyaan;
