"use client";
import {
  getAdminDetailLearningPath2,
} from "@/app/api/admin/learning-path";
import { useRegisterBreadcrumbLabel } from "@/app/component/dashboard/admin/BreadcrumbLabelContext";
import {
  deleteAdminLerningPathItem,
  getAdminListLearningPathItem,
  putAdminSortLearningPathItem,
} from "@/app/api/admin/learning-path-item";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import Link from "next/link";
import Modal from "@/app/component/general/Modal";
import Button from "@/app/component/general/Button";

const DashboardDetailLearningPathPage = () => {
  const url = usePathname();
  const segments = url.split("/");
  const userRole = segments[2];
  const learningPathId = Number(
    segments[segments.indexOf("learning-path") + 1]
  );

  // Learning Path
  const [learningPath, setLearningPath] = useState({
    name: "",
    description: "",
    short_description: "",
    image: "",
    background_image: "",
    author: "",
    url_trailer: "",
    category: "",
  });

  const [activeTab, setActiveTab] = useState<"items" | "detail">("items");

  useEffect(() => {
    // Get Detail Learning Path
    const fetchData = async () => {
      try {
        // Response
        const response = await getAdminDetailLearningPath2(learningPathId);
        const data = response.data;
        setLearningPath({
          name: data.name || "",
          description: data.description || "",
          short_description: data.short_description || "",
          image: data.image || "",
          background_image: data.background_image || "",
          author: data.author || "",
          url_trailer: data.url_trailer || "",
          category: data.category || "",
        });
      } catch (err) {
        
      }
    };
    fetchData();
  }, [learningPathId]);

  // Learning Path Items
  const [listLearningItem, setListLearningItem] = useState<
    {
      id: number;
      title: string;
      description: string;
      sort_order: number;
      course: {
        id: number;
        title: string;
        image: string;
        level: string;
      };
    }[]
  >([]);

  const fetchData = async () => {
    try {
      const responseArticle = await getAdminListLearningPathItem(
        learningPathId
      );
      setListLearningItem(responseArticle.data || []);
    } catch (err) {
      
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useRegisterBreadcrumbLabel(learningPathId, learningPath.name || undefined);

  const [learningItemId, setLearningItemId] = useState(0);

  // Modal delete article
  const [isModalOpenDelete, setIsModalOpenDelete] = useState(false);
  const handleOpenDeleteModal = (learning_item_id: number) => {
    setIsModalOpenDelete(true);
    setLearningItemId(learning_item_id);
  };
  const handleCloseDeleteModal = () => {
    setIsModalOpenDelete(false);
  };
  const handleDeleteLearningItem = async () => {
    try {
      const response = await deleteAdminLerningPathItem(learningPathId, learningItemId);
      toast.success(getApiSuccessMessage(response, "Berhasil menghapus item"));

      handleCloseDeleteModal();

      await fetchData();
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Gagal menghapus item"));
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

    const updatedArticles = Array.from(listLearningItem);
    const [reorderedArticle] = updatedArticles.splice(source.index, 1);
    updatedArticles.splice(destination.index, 0, reorderedArticle);

    // Update sort order for each article
    const sortedArticles = updatedArticles.map((article, index) => ({
      ...article,
      sort_order: index + 1,
    }));

    setListLearningItem(sortedArticles);
    setIsChangedSort(true);
    setIsModalOpenSort(true);
  };

  const handlePutSortLearningItem = async () => {
    try {
      // Send updated sort order to the API
      const learning_items = listLearningItem.map(({ id, sort_order }) => ({
        id,
        sort_order,
      }));
      const response = await putAdminSortLearningPathItem(learningPathId, learning_items);
      toast.success(getApiSuccessMessage(response, "Order updated successfully"));
      handleCloseSortModal();
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Failed to update order"));
    }
  };

  return (
    <div className="max-w-7xl">
      {/* Hero Card Banner */}
      <div className="mb-6 rounded-xl overflow-hidden shadow-sm border border-black/5">
        {/* Banner Background */}
        <div
          className="bg-cover bg-center bg-no-repeat px-7 py-6 flex gap-5 items-center"
          style={{
            backgroundImage: learningPath.background_image
              ? `url(${learningPath.background_image})`
              : undefined,
            backgroundColor: learningPath.background_image ? undefined : "#f3f4f6",
            minHeight: "180px",
          }}
        >
          {/* Thumbnail */}
          <div className="w-40 h-32 rounded-lg overflow-hidden flex-shrink-0 bg-gray-200 flex items-center justify-center">
            <img
              src={learningPath.image || "/gambar-kosong.png"}
              alt={learningPath.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Hero Body */}
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-semibold text-white mb-1 leading-tight">
              {learningPath.name}
            </h1>
            <p className="text-sm text-white mb-3 line-clamp-2">
              {learningPath.short_description}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-white/75 text-xs">
              {learningPath.author && (
                <span className="flex items-center gap-1">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                  </svg>
                  {learningPath.author}
                </span>
              )}
              <span className="flex items-center gap-1">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
                {listLearningItem.length} Kursus
              </span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex bg-white border-t border-gray-200">
          <button
            onClick={() => setActiveTab("items")}
            className={`px-5 py-3 text-sm font-medium flex items-center gap-1.5 border-b-2 transition-colors ${
              activeTab === "items"
                ? "text-blue-700 border-blue-700"
                : "text-gray-500 border-transparent hover:text-gray-800"
            }`}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
            List Kursus
          </button>
          <button
            onClick={() => setActiveTab("detail")}
            className={`px-5 py-3 text-sm font-medium flex items-center gap-1.5 border-b-2 transition-colors ${
              activeTab === "detail"
                ? "text-blue-700 border-blue-700"
                : "text-gray-500 border-transparent hover:text-gray-800"
            }`}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            Detail Path
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "items" && (
        <>
          <div className="flex justify-end mb-3">
            <Link
              href={`${learningPathId}/tambah`}
              className="inline-flex items-center gap-1.5 bg-[#1E3A8A] hover:bg-[#152A66] text-white px-4 py-2 rounded-md text-sm font-medium transition-all shadow-sm"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Tambah Kursus
            </Link>
          </div>
          <div className="flex flex-col gap-4 bg-gray-50 rounded-2xl p-4">
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="learning-items">
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="flex flex-col gap-4"
                  >
                    {listLearningItem && listLearningItem.length > 0 ? (
                      listLearningItem.map((item, index) => (
                        <Draggable
                          key={item.id}
                          draggableId={item.id.toString()}
                          index={index}
                        >
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className="bg-white border border-gray-200 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.08)] px-4 py-3.5 flex items-center gap-3 hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(0,0,0,0.12)] transition-all"
                            >
                              {/* Drag Handle */}
                              <div {...provided.dragHandleProps} className="flex flex-col items-center gap-1 cursor-grab text-gray-400 hover:text-gray-600">
                                <div className="flex gap-0.5">
                                  <span className="w-1 h-1 rounded-full bg-current"></span>
                                  <span className="w-1 h-1 rounded-full bg-current"></span>
                                </div>
                                <div className="flex gap-0.5">
                                  <span className="w-1 h-1 rounded-full bg-current"></span>
                                  <span className="w-1 h-1 rounded-full bg-current"></span>
                                </div>
                                <div className="flex gap-0.5">
                                  <span className="w-1 h-1 rounded-full bg-current"></span>
                                  <span className="w-1 h-1 rounded-full bg-current"></span>
                                </div>
                              </div>

                              {/* Order Number */}
                              <div className="w-6 h-6 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-xs font-semibold text-gray-500 flex-shrink-0">
                                {index + 1}
                              </div>

                              {/* Course Image */}
                              <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 flex items-center justify-center">
                                <img
                                  src={item.course.image || "/gambar-kosong.png"}
                                  alt={item.course.title}
                                  className="w-full h-full object-cover"
                                />
                              </div>

                              {/* Body */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                                  <span className="text-sm font-medium text-gray-900">{item.title}</span>
                                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                    item.course.level === "Pemula" ? "bg-blue-100 text-blue-700" :
                                    item.course.level === "Menengah" ? "bg-green-100 text-green-700" :
                                    "bg-amber-100 text-amber-700"
                                  }`}>
                                    {item.course.level}
                                  </span>
                                </div>
                                <div className="text-xs text-gray-500 flex items-center gap-1">
                                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                                  </svg>
                                  {item.course.title}
                                </div>
                              </div>

                              {/* Actions */}
                              <div className="flex gap-2 flex-shrink-0">
                                <Link
                                  href={`/dashboard/${userRole}/kursus/${item.course.id}`}
                                  title="Lihat Kursus"
                                  className="w-8 h-8 rounded-lg bg-blue-600 hover:bg-blue-700 flex items-center justify-center text-white transition-all"
                                >
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                    <circle cx="12" cy="12" r="3" />
                                  </svg>
                                </Link>
                                <Link
                                  href={`${learningPathId}/${item.id}/edit`}
                                  title="Edit"
                                  className="w-8 h-8 rounded-lg bg-yellow-400 hover:bg-yellow-500 flex items-center justify-center text-white transition-all"
                                >
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                  </svg>
                                </Link>
                                <button
                                  onClick={() => handleOpenDeleteModal(item.id)}
                                  className="w-8 h-8 rounded-lg bg-red-500 hover:bg-red-600 flex items-center justify-center text-white transition-all"
                                >
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polyline points="3 6 5 6 21 6" />
                                    <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                                    <path d="M10 11v6M14 11v6" />
                                    <path d="M9 6V4h6v2" />
                                  </svg>
                                </button>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))
                    ) : (
                      <div className="flex flex-col items-center justify-center py-16 bg-white border border-gray-200 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.08)] text-gray-400 gap-3">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          height="48"
                          width="48"
                          viewBox="0 0 24 24"
                          className="opacity-30 fill-current text-gray-400"
                        >
                          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                        </svg>
                        <p className="text-gray-500 text-sm font-medium">Tidak ada materi untuk kursus ini</p>
                      </div>
                    )}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </div>
        </>
      )}

      {activeTab === "detail" && (
        <>
          <div className="flex justify-end mb-3">
            <Link
              href={`${learningPathId}/edit`}
              className="inline-flex items-center gap-1.5 bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-all shadow-sm"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Edit Learning Path
            </Link>
          </div>
          {/* 2 Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-5">
            {/* Left: Description */}
            <div className="bg-white border border-gray-100 rounded-2xl shadow-md p-5">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Deskripsi</p>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                {learningPath.description}
              </p>
            </div>

            {/* Right: Sidebar */}
            <div className="space-y-4">
              {/* YouTube Trailer */}
              <div className="bg-black rounded-xl overflow-hidden aspect-video flex flex-col items-center justify-center">
                {learningPath.url_trailer ? (
                  <iframe
                    src={learningPath.url_trailer.replace("watch?v=", "embed/").replace("youtu.be/", "www.youtube.com/embed/")}
                    title="Trailer"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  />
                ) : (
                  <>
                    <svg
                      width="48"
                      height="34"
                      viewBox="0 0 48 34"
                      fill="none"
                      className="text-white/40"
                    >
                      <rect x="1" y="1" width="46" height="32" rx="8" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M19 11.5L31 17L19 22.5V11.5Z" fill="currentColor" />
                    </svg>
                    <span className="text-xs font-medium text-white/40 mt-2">Trailer belum tersedia</span>
                  </>
                )}
              </div>
                
              {/* Info Card */}
              <div className="bg-white border border-gray-100 rounded-2xl shadow-md overflow-hidden">
                {/* Author */}
                {learningPath.author && (
                  <div className="flex items-start gap-3 px-4 py-3 border-b border-gray-100">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-400 flex-shrink-0 mt-0.5">
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                    </svg>
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Penulis</p>
                      <p className="text-sm text-gray-900">{learningPath.author}</p>
                    </div>
                  </div>
                )}

                {/* Kategori */}
                {learningPath.category && (
                  <div className="flex items-start gap-3 px-4 py-3 border-b border-gray-100">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-400 flex-shrink-0 mt-0.5">
                      <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
                      <line x1="7" y1="7" x2="7.01" y2="7" />
                    </svg>
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Kategori</p>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {learningPath.category.split(",").map((cat: string, i: number) => (
                          <span key={i} className="text-xs px-2 py-0.5 bg-gray-100 border border-gray-200 rounded-full text-gray-700">
                            {cat.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Total Kursus */}
                <div className="flex items-start gap-3 px-4 py-3">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-400 flex-shrink-0 mt-0.5">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                  </svg>
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Total Kursus</p>
                    <p className="text-sm text-gray-900">{listLearningItem.length} kursus</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Delete Section */}
      <Modal
        title="Hapus Learning Item"
        isOpen={isModalOpenDelete}
        onClose={handleCloseDeleteModal}
      >
        <div className="mt-4">
          <p className="mb-4">
            Apakah anda yakin ingin menghapus learning item ini?
          </p>
          <Button
            text="Hapus Learning Item"
            className="w-full"
            onClick={handleDeleteLearningItem}
          />
        </div>
      </Modal>

      {/* Sort Article */}
      <Modal
        title="Ubah Urutan Learning Item"
        isOpen={isModalOpenSort}
        onClose={handleCloseSortModal}
      >
        <div className="mt-4">
          <p className="mb-4">
            Apakah anda yakin ingin merubah urutan learning item?
          </p>
          <Button
            text="Ubah Urutan Learning Item"
            className="w-full"
            onClick={handlePutSortLearningItem}
          />
        </div>
      </Modal>
      <ToastContainer />
    </div>
  );
};

export default DashboardDetailLearningPathPage;
