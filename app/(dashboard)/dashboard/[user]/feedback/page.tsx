"use client";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import Pagination from "@/app/component/general/PaginationCustom";
import Modal from "@/app/component/general/Modal";
import Button from "@/app/component/general/Button";
import { FeedbackResponse } from "@/app/interface/dashboard/admin/Feedback";
import {
  deleteAdminFeedback,
  getAdminListFeedback,
} from "@/app/api/admin/feedback";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { formatDate, formatDateTime } from "@/app/lib/formatDate";

const HomeDashboardFeedbackPage = () => {
  const access_token = Cookies.get("access_token");
  const role_user = Cookies.get("user_role");

  const [feedback, setFeedback] = useState<FeedbackResponse>();
  const [isLoading, setIsLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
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
        response = await getAdminListFeedback(
          searchTerm,
          currentPage,
          itemsPerPage
        );
      }

      if (response) {
        setFeedback(response);
        setTotalPages(response.meta.pagination.total_pages);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [role_user, searchTerm, access_token, currentPage, itemsPerPage]);

  // useEffect untuk memanggil fetchData setiap kali searchTerm berubah
  useEffect(() => {
    fetchData();
  }, [fetchData]); // Jalankan fetchData saat searchTerm berubah

  const [feedbackId, setFeedbackId] = useState(0);
  const [feedbackName, setFeedbackName] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const handleOpenModal = (feedbackId: number, feedbackName: string) => {
    setFeedbackId(feedbackId);
    setFeedbackName(feedbackName);
    setIsModalOpen(true);
  };
  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleDelete = async () => {
    try {
      const response = await deleteAdminFeedback(feedbackId);
      toast.success(getApiSuccessMessage(response, `Berhasil Menghapus Feedback ${feedbackName}`));
      fetchData();
      handleCloseModal();
    } catch (error) {
      console.error("Failed to delete Feedback", error);
      toast.error(getApiErrorMessage(error, `Gagal Menghapus Feedback : ${feedbackName}`));
      if (error instanceof Error) {
        console.error("Error message:", error.message);
      }
    }
  };

  return (
    <>
      <div className="overflow-x-auto w-full">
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
              placeholder="Cari feedback"
            />
          </div>
          <Link
            href={"feedback/tambah"}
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
            <p>Feedback</p>
          </Link>
        </div>

        {/* Table */}
        <div className="overflow-x-auto bg-white rounded-[12px] shadow-sm border border-gray-200">
          <table className="min-w-full text-sm">
            <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
              <tr className="text-center">
                <th className="px-6 py-4 text-left font-medium w-16">No</th>
                <th className="px-6 py-4 text-left font-medium min-w-[200px]">
                  Mahasiswa
                </th>
                <th className="px-6 py-4 text-left font-medium min-w-[250px]">
                  Kursus
                </th>
                <th className="px-6 py-4 text-center font-medium w-20">
                  Rating
                </th>
                <th className="px-6 py-4 text-left font-medium min-w-[200px]">
                  Comment
                </th>
                <th className="px-6 py-4 text-center font-medium min-w-[120px]">
                  Dikirim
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
                    <td className="px-6 py-4 min-w-[200px]">
                      <div className="h-4 bg-gray-200 rounded w-2/3" />
                    </td>
                    <td className="px-6 py-4 min-w-[250px]">
                      <div className="h-4 bg-gray-200 rounded w-4/5" />
                    </td>
                    <td className="px-6 py-4 text-center w-20">
                      <div className="h-6 bg-gray-200 rounded-[6px] w-12 mx-auto" />
                    </td>
                    <td className="px-6 py-4 min-w-[200px]">
                      <div className="h-4 bg-gray-200 rounded w-5/6" />
                    </td>
                    <td className="px-6 py-4 text-center min-w-[120px]">
                      <div className="h-6 bg-gray-200 rounded-[6px] w-20 mx-auto" />
                    </td>
                    <td className="px-6 py-4 min-w-[120px]">
                      <div className="flex gap-1 justify-center">
                        <div className="h-8 w-8 bg-gray-200 rounded-[6px]" />
                        <div className="h-8 w-8 bg-gray-200 rounded-[6px]" />
                      </div>
                    </td>
                  </tr>
                ))
              ) : feedback && feedback.data ? (
                feedback.data.map((f, index) => (
                  <tr
                    key={index}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200"
                  >
                    <td className="px-6 py-4 text-[#888888] w-16">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 min-w-[200px]">
                      <div className="text-xs flex flex-col gap-1">
                        <p className="font-semibold text-[#1E3A8A] whitespace-normal break-words">
                          {f.student_name}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[#888888] min-w-[250px] whitespace-normal break-words">
                      {f.course_title}
                    </td>
                    <td className="px-6 py-4 text-center w-20">
                      <div className="flex justify-center items-center">
                        <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-[6px] text-xs font-medium whitespace-nowrap flex items-center gap-1">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            height="12px"
                            viewBox="0 0 24 24"
                            width="12px"
                            className="fill-current"
                          >
                            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                          </svg>
                          {f.rating}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[#888888] min-w-[200px] whitespace-normal break-words">
                      <div className="max-w-[200px] truncate" title={f.comment}>
                        {f.comment}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center min-w-[120px]">
                      <div className="bg-green-100 text-green-700 px-2 py-1 rounded-[6px] text-xs whitespace-nowrap">
                        {formatDate(f.created_at)}
                      </div>
                    </td>
                    <td className="px-6 py-4 min-w-[120px]">
                      <div className="flex gap-1 justify-center flex-row">
                        {/* <Link
                          href={`feedback/${f.id}`}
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
                        </Link> */}
                        <Link
                          href={`feedback/${f.id}/edit`}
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
                          onClick={() => handleOpenModal(f.id, f.student_name)}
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
              ) : (
                <tr>
                  <td
                    colSpan={7}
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
                      <p>Tidak ada feedback tersedia</p>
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
      <Modal
        title="Hapus Feedback"
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      >
        <div className="mt-4">
          <p className="mb-4 text-sm">
            Anda yakin ingin menghapus Feedback <b>{feedbackName}</b>?
          </p>
          <Button
            text="Hapus Feedback"
            className="w-full"
            onClick={handleDelete}
          />
        </div>
      </Modal>
      <ToastContainer />
    </>
  );
};

export default HomeDashboardFeedbackPage;
