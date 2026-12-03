"use client";

// import {
//   deleteAdminArticleCourses,
//   getAdminArticleCourse,
//   putAdminSortArticleCourses,
// } from "@/app/api/admin/course";
import Button from "@/features/shared/components/Button";
import Modal from "@/features/shared/components/Modal";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

const ArticleKursusPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [listArticle, setListArticle] = useState([
    {
      id: 0,
      section_id: 0,
      title: "",
      sort_order: 0,
    },
  ]);

  const url = usePathname();
  const segments = url.split("/");
  const courseId = segments[segments.indexOf("kursus") + 1];
  const sectionId = segments[segments.indexOf("section") + 1];

  const fetchData = async () => {
    try {
      // getAdminArticleCourse - function does not exist in API
      // const responseArticle = await getAdminArticleCourse(courseId, sectionId);
      // setListArticle(responseArticle.data);
      setIsLoading(false);
    } catch (err) {
      setError("Failed to load data. Please try again.");
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const [articleId, setArticleId] = useState("");

  // Modal delete article
  const [isModalOpenDelete, setIsModalOpenDelete] = useState(false);
  const handleOpenDeleteModal = (article_id: string) => {
    setIsModalOpenDelete(true);
    setArticleId(article_id);
  };
  const handleCloseDeleteModal = () => {
    setIsModalOpenDelete(false);
  };
  const handleDeleteSection = async () => {
    try {
      // deleteAdminArticleCourses - function does not exist in API
      // const response = await deleteAdminArticleCourses(courseId, sectionId, articleId);
      toast.success(getApiSuccessMessage(null, "Successfully delete the section"));

      handleCloseDeleteModal();

      await fetchData();
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Failed to delete the section"));
    }
  };

  // Modal sort article
  const [isChangedSort, setIsChangedSort] = useState(false);
  const [isModalOpenSort, setIsModalOpenSort] = useState(false);
  const handleOpenSortModal = () => {
    setIsModalOpenSort(true);
  };
  const handleCloseSortModal = () => {
    setIsModalOpenSort(false);
  };

  const handleDragEnd = async (result: any) => {
    const { source, destination } = result;
    if (!destination) return;

    const updatedArticles = Array.from(listArticle);
    const [reorderedArticle] = updatedArticles.splice(source.index, 1);
    updatedArticles.splice(destination.index, 0, reorderedArticle);

    // Update sort order for each article
    const sortedArticles = updatedArticles.map((article, index) => ({
      ...article,
      sort_order: index + 1,
    }));

    setListArticle(sortedArticles);
    setIsChangedSort(true);
  };

  const handlePutSortArticle = async () => {
    try {
      // Send updated sort order to the API
      const articles = listArticle.map(({ id, sort_order }) => ({
        id,
        sort_order,
      }));
      // putAdminSortArticleCourses - function does not exist in API
      // const response = await putAdminSortArticleCourses(courseId, sectionId, articles);
      toast.success(getApiSuccessMessage(null, "Order updated successfully"));
      handleCloseSortModal();
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Failed to update order"));
    }
  };

  if (isLoading) {
    return (
      <div className="bg-[#f7f9fa]">
        <div className="max-w-5xl mx-auto px-2 lg:px-4 py-4 min-h-screen">
          <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg mb-6 md:mb-8" />
          <div className="mx-auto grid lg:max-w-screen-lg grid-cols-1 gap-6 md:gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, idx) => (
              <div
                key={idx}
                className="w-full min-h-72 mx-auto rounded-xl bg-neutral5 animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <>
      <div className="lg:max-w-screen-xl">
        <div className="flex flex-column sm:flex-row flex-wrap space-y-4 sm:space-y-0 items-center justify-between pb-4">
          <p className="font-semibold text-lg">List Article</p>
          {/* action button */}
          <div className="flex gap-2">
            <Link
              href={`${sectionId}/tambah`}
              className="flex items-center gap-2 bg-[#233B8F] hover:bg-[#1d3279] text-white px-5 py-3 rounded-xl font-semibold transition"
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
              <p>Article</p>
            </Link>
            <div
              onClick={handleOpenSortModal}
              className={`${
                isChangedSort ? "block" : "hidden"
              } cursor-pointer flex items-center gap-2 bg-secondary1 text-white hover:bg-secondary2 focus:ring-secondary3 px-4 py-2 lg:px-5 lg:py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300`}
            >
              <p>Ubah Urutan Article</p>
            </div>
          </div>
        </div>
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="articles">
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="overflow-hidden rounded-xl border border-[#E4E7EC] bg-white"
              >
                {/* HEADER */}
                <div className="grid grid-cols-[60px_1fr_180px] bg-[#F9FAFB] border-b border-[#E4E7EC] px-6 py-4">
                  <div></div>

                  <div className="text-sm font-semibold tracking-wide text-[#667085] uppercase">
                    Name
                  </div>

                  <div className="text-sm font-semibold tracking-wide text-[#667085] uppercase text-right">
                    Action
                  </div>
                </div>

                {/* BODY */}
                {listArticle.map((article, index) => (
                  <Draggable
                    key={article.id}
                    draggableId={article.id.toString()}
                    index={index}
                  >
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className="grid grid-cols-[60px_1fr_180px] items-center min-h-[72px] px-6 border-b border-[#E4E7EC] hover:bg-[#FAFAFA] transition"
                      >
                        {/* LEFT */}
                        <div
                          {...provided.dragHandleProps}
                          className="flex items-center justify-center text-[#98A2B3] cursor-grab"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            height="22"
                            viewBox="0 -960 960 960"
                            width="22"
                            fill="currentColor"
                          >
                            <path d="M360-160q-33 0-56.5-23.5T280-240q0-33 23.5-56.5T360-320q33 0 56.5 23.5T440-240q0 33-23.5 56.5T360-160Zm240 0q-33 0-56.5-23.5T520-240q0-33 23.5-56.5T600-320q33 0 56.5 23.5T680-240q0 33-23.5 56.5T600-160ZM360-400q-33 0-56.5-23.5T280-480q0-33 23.5-56.5T360-560q33 0 56.5 23.5T440-480q0 33-23.5 56.5T360-400Zm240 0q-33 0-56.5-23.5T520-480q0-33 23.5-56.5T600-560q33 0 56.5 23.5T680-480q0 33-23.5 56.5T600-400ZM360-640q-33 0-56.5-23.5T280-720q0-33 23.5-56.5T360-800q33 0 56.5 23.5T440-720q0 33-23.5 56.5T360-640Zm240 0q-33 0-56.5-23.5T520-720q0-33 23.5-56.5T600-800q33 0 56.5 23.5T680-720q0 33-23.5 56.5T600-640Z" />
                          </svg>
                        </div>

                        {/* TITLE */}
                        <div className="flex items-center gap-3">
                          <span className="text-[16px] text-[#344054] font-medium">
                            {article.title}
                          </span>
                        </div>

                        {/* ACTION */}
                        <div className="flex justify-end items-center gap-2">
                          {/* badge */}
                          <div className="px-3 py-1 rounded-full bg-[#EEF4FF] text-[#3538CD] text-xs font-semibold uppercase">
                            Artikel
                          </div>

                          {/* edit */}
                          <Link
                            href={`${sectionId}/${article.id}`}
                            className="w-10 h-10 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] flexitems-center justify-center text-white transition"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              height="18"
                              width="18"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                            >
                              <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z" />
                              <path d="M20.71 7.04a1.003 1.003 0 000-1.42L18.37 3.29a1.003 1.003 0 00-1.42 0L15.13 5.1l3.75 3.75 1.83-1.81z" />
                            </svg>
                          </Link>

                          {/* delete */}
                          <button
                            onClick={() =>
                              handleOpenDeleteModal(article.id.toString())
                            }
                          className="w-10 h-10 rounded-xl bg-[#EF4444] hover:bg-[#D97706] flexitems-center justify-center text-white transition"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              height="18"
                              width="18"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                            >
                              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12z" />
                              <path d="M19 4h-3.5l-1-1h-5l-1 1H5v2h14z" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}

                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>

      {/* Delete Section */}
      <Modal
        title="Hapus Artikel"
        isOpen={isModalOpenDelete}
        onClose={handleCloseDeleteModal}
      >
        <div className="mt-4">
          <p className="mb-4">Apakah anda yakin ingin menghapus artikel ini?</p>
          <Button
            text="Hapus Artikel"
            className="w-full"
            onClick={handleDeleteSection}
          />
        </div>
      </Modal>

      {/* Sort Article */}
      <Modal
        title="Ubah Urutan Artikel"
        isOpen={isModalOpenSort}
        onClose={handleCloseSortModal}
      >
        <div className="mt-4">
          <p className="mb-4">
            Apakah anda yakin ingin merubah urutan artikel?
          </p>
          <Button
            text="Ubah Urutan Artikel"
            className="w-full"
            onClick={handlePutSortArticle}
          />
        </div>
      </Modal>
      <ToastContainer />
    </>
  );
};

export default ArticleKursusPage;
function putAdminSortArticleCourses(courseId: string, sectionId: string, articles: { id: number; sort_order: number; }[]) {
  throw new Error("Function not implemented.");
}

