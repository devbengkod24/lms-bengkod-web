"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";

import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import { ImageSimple } from "@/app/interface/Image";
import { findImageData, getAllImage } from "@/app/api/imageAsset";
import Pagination from "@/app/component/general/PaginationCustom";
import Modal from "@/app/component/general/Modal";
import { EventResponse } from "@/app/interface/Event";
import { deleteAdminEvent, getAdminAllEvent } from "@/app/api/event";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

const HomeDashboardEventPage = () => {
  const access_token = Cookies.get("access_token");
  const role_user = Cookies.get("user_role");

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 10; // Jumlah data per halaman

  const [eventData, setEventData] = useState<EventResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<ImageSimple | null>(null);

  const [isModalOpenEdit, setIsModalOpenEdit] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [imageToDelete, setImageToDelete] = useState<{
    id: number;
    title: string;
  } | null>(null);

  const openDeleteModal = (id: number, title: string) => {
    setImageToDelete({ id, title });
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setImageToDelete(null);
  };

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
        response = await getAdminAllEvent();
      }

      if (response) {
        setEventData(response.data);
        setTotalPages(response.meta.pagination.total_pages); // Set total halaman dari meta pagination API
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [role_user, searchTerm, access_token, currentPage, itemsPerPage]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleImageClick = async (id: number) => {
    try {
      const response = await findImageData(String(id));
      setSelectedImage(response.data); // Set the selected image
      setIsModalOpenEdit(true); // Open the modal
    } catch (error) {
      console.error("Error fetching image data:", error);
    }
  };

  // Close the modal
  const handleCloseModal = () => {
    setIsModalOpenEdit(false);
    setSelectedImage(null); // Clear the selected image
  };

  const handleDelete = async (idImage) => {
    try {
      const response = await deleteAdminEvent(idImage);
      toast.success(getApiSuccessMessage(response, `Berhasil menghapus event`));
      fetchData();
    } catch (error) {
      console.error("Gagal menghapus tugas:", error);
      toast.error(getApiErrorMessage(error, `Gagal menghapus event`));
    }
  };

  const confirmDelete = () => {
    if (imageToDelete) {
      handleDelete(imageToDelete.id);
      closeDeleteModal();
    }
  };

  return (
    <>
      <div className="relative overflow-x-auto">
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
              placeholder="Cari Gambar"
            />
          </div>
          <Link
            href={"event/tambah"}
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
            <p>Event</p>
          </Link>
        </div>

        {/* Table */}
        <div className="overflow-x-auto bg-white rounded-[12px] shadow-sm border border-gray-200">
          <table className="min-w-full text-sm">
            <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
              <tr className="text-center">
                <th className="px-6 py-4 text-left font-medium w-16">No</th>
                <th className="px-6 py-4 text-left font-medium min-w-[120px]">
                  Image
                </th>
                <th className="px-6 py-4 text-left font-medium min-w-[250px]">
                  Judul Event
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
              {isLoading ? (
                [...Array(5)].map((_, idx) => (
                  <tr key={idx} className="border-b border-gray-100 animate-pulse">
                    <td className="px-6 py-4 w-16">
                      <div className="h-4 bg-gray-200 rounded w-6" />
                    </td>
                    <td className="px-6 py-4 min-w-[120px]">
                      <div className="w-24 h-16 bg-gray-200 rounded-[6px]" />
                    </td>
                    <td className="px-6 py-4 min-w-[250px]">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                    </td>
                    <td className="px-6 py-4 min-w-[300px]">
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-full" />
                        <div className="h-3 bg-gray-200 rounded w-5/6" />
                      </div>
                    </td>
                    <td className="px-6 py-4 min-w-[120px]">
                      <div className="flex gap-1 justify-center">
                        <div className="h-8 w-8 bg-gray-200 rounded-[6px]" />
                        <div className="h-8 w-8 bg-gray-200 rounded-[6px]" />
                      </div>
                    </td>
                  </tr>
                ))
              ) : eventData && eventData.length === 0 ? (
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
                        <path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h280v80H200v560h560v-280h80v280q0 33-23.5 56.5T800-120H200Zm188-212-56-56 372-372H560v-80h280v280h-80v-144L388-332Z" />
                      </svg>
                      <p>Tidak ada event tersedia</p>
                    </div>
                  </td>
                </tr>
              ) : eventData ? (
                eventData.map((event, index) => (
                  <tr
                    key={event.id || index}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200"
                  >
                    <td className="px-6 py-4 text-[#888888] w-16">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 min-w-[120px]">
                      {event.images && event.images[0] ? (
                        <Image
                          src={`${event.images[0].image}`}
                          alt="Event Image"
                          width={96}
                          height={64}
                          className="w-24 h-16 object-cover rounded-[6px] transition-transform duration-300 ease-in-out hover:scale-105 hover:shadow-lg cursor-pointer"
                          onClick={() => handleImageClick(event.id)}
                        />
                      ) : (
                        <div className="w-24 h-16 bg-gray-200 rounded-[6px] flex items-center justify-center text-gray-400 text-xs">
                          No Image
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 min-w-[250px]">
                      <div className="text-xs flex flex-col gap-1">
                        <p className="font-semibold text-[#1E3A8A] whitespace-normal break-words">
                          {event.title}
                        </p>
                        <p className="text-[#888888] whitespace-normal">
                          {event.date_event || "Tanggal belum ditentukan"}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[#888888] min-w-[300px] whitespace-normal break-words">
                      {event.description}
                    </td>
                    <td className="px-6 py-4 min-w-[120px]">
                      <div className="flex gap-1 justify-center flex-wrap">
                        <Link
                          href={`event/${event.id}/edit`}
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
                            openDeleteModal(event.id, event.title || "Event")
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
                        className="opacity-30 fill-current animate-spin"
                      >
                        <path d="M480-80q-82 0-155-31.5t-127.5-86Q143-252 111.5-325T80-480q0-83 31.5-156t86-127Q252-817 325-848.5T480-880q17 0 28.5 11.5T520-840q0 17-11.5 28.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160q133 0 226.5-93.5T800-480q0-17 11.5-28.5T840-520q17 0 28.5 11.5T880-480q0 82-31.5 155t-86 127.5q-54.5 54.5-127.5 86T480-80Z" />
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
        <p>Apakah Anda yakin ingin menghapus Event {imageToDelete?.title}?</p>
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

      {/* Modal to display larger image */}
      {selectedImage && (
        <Modal
          isOpen={isModalOpenEdit}
          onClose={handleCloseModal}
          title={selectedImage.title}
        >
          <Image
            src={selectedImage.full_url}
            alt={selectedImage.title}
            width={500}
            height={500}
          />
        </Modal>
      )}
      <ToastContainer />
    </>
  );
};

export default HomeDashboardEventPage;
