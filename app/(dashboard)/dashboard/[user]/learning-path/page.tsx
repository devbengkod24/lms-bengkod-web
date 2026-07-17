"use client";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import Pagination from "@/app/component/general/PaginationCustom";
import {
  deleteAdminLerningPath,
  getAdminListLearningPath,
  getAdminListLearningPath2,
} from "@/app/api/admin/learning-path";
import { LearningPathResponse } from "@/app/interface/dashboard/admin/LearningPath";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import ListLearningPathSearchBar from "./_components/ListLearningPathSearchBar";
import ListLearningPath from "./_components/ListLearningPath";
import ListLearningPathDeleteModal from "./_components/ListLearningPathDeleteModal";

const HomeDashboardLearningPathPage = () => {
  const access_token = Cookies.get("access_token");
  const role_user = Cookies.get("user_role");

  const [listLearningPath, setListLearningPath] =
    useState<LearningPathResponse>();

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
    try {
      let response;
      if (role_user && (role_user === "superadmin" || role_user === "admin")) {
        response = await getAdminListLearningPath(
          searchTerm,
          currentPage,
          itemsPerPage
        );
      }

      if (response) {
        console.log("Response data:", response);
        setListLearningPath(response);
        setTotalPages(response.meta.pagination.total_pages);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, [role_user, searchTerm, access_token, currentPage, itemsPerPage]);

  // useEffect untuk memanggil fetchData setiap kali searchTerm berubah
  useEffect(() => {
    fetchData();
  }, [fetchData]); // Jalankan fetchData saat searchTerm berubah

  const [learningPathId, setLearningPathId] = useState(0);
  const [learningPathName, setLearningPathName] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const handleOpenModal = (
    learningPathId: number,
    learningPathName: string
  ) => {
    setLearningPathId(learningPathId);
    setLearningPathName(learningPathName);
    setIsModalOpen(true);
  };
  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleDelete = async () => {
    try {
      const response = await deleteAdminLerningPath(learningPathId);
      toast.success(getApiSuccessMessage(response, `Berhasil Menghapus Alur Pembelajaran ${learningPathName}`));
      fetchData();
      handleCloseModal();
    } catch (error) {
      console.error("Failed to delete classroom", error);
      toast.error(getApiErrorMessage(error, `Gagal Menghapus Alur Pembelajaran : ${learningPathName}`));
      if (error instanceof Error) {
        console.error("Error message:", error.message);
      }
    }
  };

  return (
    <>
      <div className="overflow-x-auto max-w-7xl">
        {/* Searching + Button */}
        <div className="flex flex-column sm:flex-row flex-wrap space-y-4 sm:space-y-0 items-center justify-between pb-4">
          {/* Search */}
          <ListLearningPathSearchBar onChange={handleSearchChange} />
          {/* Add */}
          <Link
            href={"learning-path/tambah"}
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
            <p>Learning Path</p>
          </Link>
        </div>

        {/* Table */}
        <ListLearningPath
          allLearningPath={listLearningPath}
          onClickDelete={handleOpenModal}
        />
        {/* pagination */}
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      </div>
      <ListLearningPathDeleteModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onDelete={handleDelete}
        learningPathName={learningPathName}
      />
      <ToastContainer />
    </>
  );
};

export default HomeDashboardLearningPathPage;
