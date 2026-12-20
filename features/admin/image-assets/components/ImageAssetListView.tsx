"use client";

import { ImageAssetTable } from "./ImageAssetTable";
import Image from "next/image";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";

import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import { ImageRespon, ImageSimple } from "@/app/interface/Image";
import { deleteImage, findImageData, getAllImage } from "@/app/api/imageAsset";
import Pagination from "@/features/shared/components/PaginationCustom";
import Modal from "@/features/shared/components/Modal";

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
      .catch(() => {});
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
        <ImageAssetTable
          DataImage={DataImage}
          copied={copied}
          handleImageClick={handleImageClick}
          handleCopy={handleCopy}
          openDeleteModal={openDeleteModal}
        />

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
