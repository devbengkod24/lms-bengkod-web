"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";

import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import { ImageRespon, ImageSimple } from "@/app/interface/Image";
import { deleteImage, findImageData, getAllImage } from "@/app/api/imageAsset";
import Pagination from "@/app/component/general/PaginationCustom";
import Modal from "@/app/component/general/Modal";

import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

const HomeDashboardAsetGambarPage = () => {
  const access_token = Cookies.get("access_token");
  const role_user = Cookies.get("user_role");

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 10; // Jumlah data per halaman

  const [DataImage, setDataImage] = useState<ImageRespon>();
  const [selectedImage, setSelectedImage] = useState<ImageSimple | null>(null);

  const [isModalOpenEdit, setIsModalOpenEdit] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);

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

  const handleCopy = (url: string, index: number) => {
    navigator.clipboard
      .writeText(url)
      .then(() => {
        setCopied(index); // Track the copied image
        setTimeout(() => {
          setCopied(null); // Reset after 2 seconds
        }, 2000);
      })
      .catch((error) => console.error("Failed to copy", error));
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
        response = await getAllImage(searchTerm, currentPage, itemsPerPage);
      }

      if (response) {
        setDataImage(response);
        setTotalPages(response.meta.pagination.total_pages); // Set total halaman dari meta pagination API
      }
    } catch (error) {
      console.error("Error fetching data:", error);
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
      const response = await deleteImage(idImage);
      toast.success(getApiSuccessMessage(response, "Berhasil menghapus image"));
      fetchData();
    } catch (error: any) {
      console.error("Gagal menghapus tugas:", error);
      toast.error(getApiErrorMessage(error, "Gagal menghapus image"));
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
              placeholder="Cari Gambar"
            />
          </div>
          <Link
            href={"aset-gambar/tambah"}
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
            <p>Gambar</p>
          </Link>
        </div>

        {/* Table */}
        <div className="overflow-x-auto bg-white rounded-[12px] shadow-sm border border-gray-200">
          <table className="min-w-full text-sm">
            <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
              <tr>
                <th
                  className="px-4 py-4 text-left font-medium"
                  style={{ width: "60px" }}
                >
                  No
                </th>
                <th
                  className="px-4 py-4 text-left font-medium"
                  style={{ width: "120px" }}
                >
                  Image
                </th>
                <th className="px-6 py-4 text-left font-medium">Detail File</th>
                <th
                  className="px-6 py-4 text-left font-medium"
                  style={{ width: "200px" }}
                >
                  Path
                </th>
                <th
                  className="px-6 py-4 text-center font-medium"
                  style={{ width: "140px" }}
                >
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {DataImage && DataImage.data ? (
                DataImage.data.map((listImage, index) => (
                  <tr
                    key={index}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200"
                  >
                    <td
                      className="px-4 py-4 text-[#888888]"
                      style={{ width: "60px" }}
                    >
                      {index + 1}
                    </td>
                    <td className="px-4 py-4" style={{ width: "120px" }}>
                      <div className="flex justify-center">
                        <Image
                          src={`${listImage.full_url}`}
                          alt="Aset Image"
                          width={96}
                          height={64}
                          className="w-24 h-16 object-cover rounded-[6px] transition-transform duration-300 ease-in-out hover:scale-105 hover:shadow-lg cursor-pointer"
                          onClick={() => handleImageClick(listImage.id)}
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-xs flex flex-col gap-1">
                        <p className="font-semibold text-[#1E3A8A] whitespace-normal break-words">
                          {listImage.title}
                        </p>
                        <p className="text-[#888888] whitespace-normal break-words">
                          {listImage.file}
                        </p>
                      </div>
                    </td>
                    <td
                      className="px-6 py-4 text-[#888888] whitespace-normal break-words"
                      style={{ width: "200px" }}
                    >
                      {listImage.path_name}
                    </td>
                    <td className="px-6 py-4" style={{ width: "140px" }}>
                      <div className="flex gap-1 justify-center flex-row">
                        <button
                          className={`p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:outline-none ${
                            copied === index
                              ? "bg-green-500 hover:bg-green-600 focus:ring-green-500/50"
                              : "bg-[#1E3A8A] hover:bg-[#152A66] focus:ring-[#1E3A8A]/50"
                          }`}
                          onClick={() => handleCopy(listImage.full_url, index)}
                          title={copied === index ? "Copied!" : "Copy URL"}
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

                        <Link
                          href={{
                            pathname: `aset-gambar/tambah`,
                            query: {
                              idImage: listImage.id,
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
                          onClick={() =>
                            openDeleteModal(
                              listImage.id,
                              listImage.title || "Gambar"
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
                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2 2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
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
                        <path d="M200-120q-33 0-56.5-23.5T120-200v-520q0-33 23.5-56.5T200-800h40v-40q0-17 11.5-28.5T280-880q17 0 28.5 11.5T320-840v40h320v-40q0-17 11.5-28.5T680-880q17 0 28.5 11.5T720-840v40h40q33 0 56.5 23.5T840-720v520q0 33-23.5 56.5T760-120H200Zm0-80h560v-400H200v400Zm0-480h560v-40H200v40Zm0 0v-40 40Z" />
                      </svg>
                      <p>Tidak ada gambar tersedia</p>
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
        <p>Apakah Anda yakin ingin menghapus gambar {imageToDelete?.title}?</p>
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

export default HomeDashboardAsetGambarPage;
