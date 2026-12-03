"use client";
import {
  getAdminDetailLearningPath2,
} from "@/app/api/admin/learning-path";
import { getAdminSectionCourse } from "@/app/api/admin/course";
import { useRegisterBreadcrumbLabel } from "@/features/admin/context/BreadcrumbLabelContext";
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
import Modal from "@/features/shared/components/Modal";
import Button from "@/features/shared/components/Button";

// Course thumbnail with error handling fallback
const CourseThumbnail = ({ src, alt }: { src?: string; alt?: string }) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-blue-600 to-indigo-800 flex items-center justify-center text-white p-2">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || "Course"}
      onError={() => setHasError(true)}
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
    />
  );
};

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
    path_category: null as { id: number; name: string } | null,
  });

  const [activeTab, setActiveTab] = useState<"items" | "detail">("detail");

  useEffect(() => {
    // Get Detail Learning Path
    const fetchData = async () => {
      try {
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
          path_category: data.path_category || null,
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

  const [previewRoutes, setPreviewRoutes] = useState<Record<number, string>>({});

  useEffect(() => {
    const fetchPreviewRoutes = async () => {
      if (!listLearningItem || listLearningItem.length === 0) return;
      const newRoutes: Record<number, string> = {};
      await Promise.all(
        listLearningItem.map(async (item) => {
          if (!item.course?.id) return;
          try {
            const res = await getAdminSectionCourse(String(item.course.id));
            const sections = res.data || [];
            const sortedSections = [...sections].sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
            for (const section of sortedSections) {
              const isQuiz = section.type?.toUpperCase() === "QUIZ";
              const isAssignment = section.type?.toUpperCase() === "ASSIGNMENT";
              if (isQuiz || isAssignment) {
                newRoutes[item.course.id] = `/kursus/${item.course.id}/${isQuiz ? "quiz" : "assignment"}/${section.id}`;
                return;
              }
              if (section.sub_sections && section.sub_sections.length > 0) {
                const sortedSubs = [...section.sub_sections].sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
                const firstSub = sortedSubs[0];
                if (firstSub?.id) {
                  newRoutes[item.course.id] = `/kursus/${item.course.id}/sub-section/${firstSub.id}`;
                  return;
                }
              }
            }
          } catch {
            // fallback
          }
        })
      );
      setPreviewRoutes(newRoutes);
    };

    fetchPreviewRoutes();
  }, [listLearningItem]);

  useRegisterBreadcrumbLabel("learningPath", learningPathId, learningPath.name || undefined);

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

  // Drag End
  const [isModalOpenSort, setIsModalOpenSort] = useState(false);
  const handleCloseSortModal = () => {
    setIsModalOpenSort(false);
  };
  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(listLearningItem);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update the sort_order of the items
    const updatedArticles = items.map((item, index) => ({
      ...item,
      sort_order: index + 1,
    }));

    // Sort the updatedArticles array by sort_order
    const sortedArticles = updatedArticles.sort(
      (a, b) => a.sort_order - b.sort_order
    );

    setListLearningItem(sortedArticles);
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
      toast.success(getApiSuccessMessage(response, "Urutan berhasil diperbarui"));
      handleCloseSortModal();
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Gagal memperbarui urutan"));
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      {/* Hero Card Banner */}
      <div className="rounded-2xl overflow-hidden shadow-sm border border-slate-200/70 bg-white">
        {/* Banner Background */}
        <div
          className="relative bg-cover bg-center bg-no-repeat px-6 sm:px-8 py-7 flex flex-col sm:flex-row gap-6 items-center overflow-hidden"
          style={{
            backgroundImage: learningPath.background_image
              ? `url(${learningPath.background_image})`
              : "linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%)",
            minHeight: "180px",
          }}
        >
          {/* Subtle backdrop overlay */}
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]"></div>

          {/* Thumbnail */}
          <div className="relative w-36 h-28 sm:w-44 sm:h-32 rounded-xl overflow-hidden flex-shrink-0 bg-white/10 border border-white/20 shadow-md flex items-center justify-center backdrop-blur-md">
            <img
              src={learningPath.image || "/gambar-kosong.png"}
              alt={learningPath.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Hero Body */}
          <div className="relative flex-1 min-w-0 text-center sm:text-left">
            {/* Path Category Badge (Atas Judul) */}
            {learningPath.path_category?.name && (
              <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-normal bg-white/20 text-white backdrop-blur-md border border-white/30 mb-2">
                {learningPath.path_category.name}
              </span>
            )}
            <h1 className="text-xl sm:text-2xl font-normal text-white mb-2 leading-tight">
              {learningPath.name}
            </h1>
            {learningPath.short_description && (
              <p className="text-sm font-normal text-white/85 mb-3 line-clamp-2 leading-relaxed">
                {learningPath.short_description}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-white/90 text-xs font-normal">
              {learningPath.author && (
                <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-lg backdrop-blur-sm border border-white/10">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                  </svg>
                  {learningPath.author}
                </span>
              )}
              <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-lg backdrop-blur-sm border border-white/10">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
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
        <div className="flex bg-white border-t border-slate-100 px-4 sm:px-6">
                    <button
            onClick={() => setActiveTab("detail")}
            className={`px-5 py-3 text-sm flex items-center gap-2 border-b-2 transition-all duration-200 ${
              activeTab === "detail"
                ? "text-[#1E3A8A] border-[#1E3A8A] font-medium"
                : "text-slate-500 border-transparent hover:text-slate-800 font-normal"
            }`}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            Detail Path
          </button>
          <button
            onClick={() => setActiveTab("items")}
            className={`px-5 py-3 text-sm flex items-center gap-2 border-b-2 transition-all duration-200 ${
              activeTab === "items"
                ? "text-[#1E3A8A] border-[#1E3A8A] font-medium"
                : "text-slate-500 border-transparent hover:text-slate-800 font-normal"
            }`}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
            List Kursus
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-normal ${
                activeTab === "items"
                  ? "bg-blue-50 text-[#1E3A8A] border border-blue-100"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {listLearningItem.length}
            </span>
          </button>
        </div>
      </div>

      {/* Tab Content: List Kursus */}
      {activeTab === "items" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <div>
              <h2 className="text-sm sm:text-base font-medium text-slate-800">Alur Belajar Kursus</h2>
              <p className="text-xs font-normal text-slate-400 mt-0.5">Tarik dan lepas item untuk mengatur urutan langkah pembelajaran</p>
            </div>
            <Link
              href={`${learningPathId}/tambah`}
              className="inline-flex items-center justify-center gap-2 bg-[#1E3A8A] hover:bg-[#162d6b] text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-normal transition-all shadow-sm hover:shadow"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Tambah Kursus
            </Link>
          </div>

          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="learning-items">
              {(provided) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className="flex flex-col gap-3"
                >
                  {listLearningItem && listLearningItem.length > 0 ? (
                    listLearningItem.map((item, index) => (
                      <Draggable
                        key={item.id}
                        draggableId={item.id.toString()}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`bg-white border rounded-xl p-3 sm:p-3.5 flex items-center gap-3 sm:gap-3.5 transition-all duration-200 group ${
                              snapshot.isDragging
                                ? "shadow-lg border-blue-300 ring-2 ring-blue-50 scale-[1.01]"
                                : "border-slate-200/70 shadow-[0_1px_4px_rgba(0,0,0,0.02)] hover:shadow-sm hover:border-blue-200/80 hover:-translate-y-0.5"
                            }`}
                          >
                            {/* Drag Handle */}
                            <div
                              {...provided.dragHandleProps}
                              className="p-1 rounded-md text-slate-300 group-hover:text-slate-400 hover:bg-slate-50 cursor-grab active:cursor-grabbing transition-colors shrink-0"
                              title="Tarik untuk urutkan"
                            >
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                                <circle cx="9" cy="5" r="1.5" />
                                <circle cx="15" cy="5" r="1.5" />
                                <circle cx="9" cy="12" r="1.5" />
                                <circle cx="15" cy="12" r="1.5" />
                                <circle cx="9" cy="19" r="1.5" />
                                <circle cx="15" cy="19" r="1.5" />
                              </svg>
                            </div>

                            {/* Order Number Badge */}
                            <div className="w-6 h-6 rounded-lg bg-slate-50 border border-slate-200/60 flex items-center justify-center text-xs font-normal text-slate-500 group-hover:bg-[#1E3A8A] group-hover:text-white group-hover:border-[#1E3A8A] transition-all duration-200 shrink-0">
                              {index + 1}
                            </div>

                            {/* Course Image / Fallback Thumbnail */}
                            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden bg-slate-50 border border-slate-200/60 shrink-0 flex items-center justify-center relative">
                              <CourseThumbnail
                                src={item.course?.image}
                                alt={item.course?.title || item.title}
                              />
                            </div>

                            {/* Body Info */}
                            <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-normal text-slate-800 leading-snug group-hover:text-blue-600 transition-colors line-clamp-1">
                                  {item.title}
                                </span>
                                {item.course?.level && (
                                  <span
                                    className={`text-[11px] px-2 py-0.2 rounded-full font-normal border ${
                                      item.course.level === "Pemula"
                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200/70"
                                        : item.course.level === "Menengah"
                                        ? "bg-blue-50 text-blue-700 border-blue-200/70"
                                        : "bg-purple-50 text-purple-700 border-purple-200/70"
                                    }`}
                                  >
                                    {item.course.level}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-2 text-xs text-slate-400 font-normal">
                                <span className="flex items-center gap-1 text-slate-500 line-clamp-1">
                                  <svg
                                    width="12"
                                    height="12"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    className="shrink-0 text-slate-400"
                                  >
                                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                                  </svg>
                                  {item.course?.title || "Kursus"}
                                </span>
                                {item.description && (
                                  <>
                                    <span className="text-slate-300">•</span>
                                    <span className="text-slate-400 line-clamp-1 text-xs">
                                      {item.description}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-1.5 shrink-0">
                              <Link
                                href={
                                  item.course?.id && previewRoutes[item.course.id]
                                    ? previewRoutes[item.course.id]
                                    : `/kursus/${item.course?.id}/sub-section/1`
                                }
                                title="Preview Materi Kursus"
                                target="_blank"
                                className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 hover:text-blue-700 hover:border-blue-300 flex items-center justify-center transition-all duration-150"
                              >
                                <svg
                                  width="14"
                                  height="14"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                >
                                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                  <circle cx="12" cy="12" r="3" />
                                </svg>
                              </Link>
                              <Link
                                href={`${learningPathId}/${item.id}/edit`}
                                title="Edit Langkah"
                                className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 border border-amber-200 hover:bg-amber-100 hover:text-amber-700 hover:border-amber-300 flex items-center justify-center transition-all duration-150"
                              >
                                <svg
                                  width="14"
                                  height="14"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                >
                                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                </svg>
                              </Link>
                              <button
                                onClick={() => handleOpenDeleteModal(item.id)}
                                title="Hapus Dari Learning Path"
                                className="w-8 h-8 rounded-lg bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 hover:text-red-700 hover:border-red-300 flex items-center justify-center transition-all duration-150"
                              >
                                <svg
                                  width="14"
                                  height="14"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                >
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
                    <div className="flex flex-col items-center justify-center py-14 px-4 bg-white border border-slate-200/70 rounded-xl text-center gap-2.5">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1E3A8A]">
                        <svg
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        >
                          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-slate-800">Belum Ada Kursus</h4>
                        <p className="text-xs font-normal text-slate-400 mt-0.5 max-w-sm">
                          Tambahkan kursus ke learning path ini untuk menyusun alur pembelajaran siswa.
                        </p>
                      </div>
                      <Link
                        href={`${learningPathId}/tambah`}
                        className="mt-1.5 inline-flex items-center gap-1.5 bg-[#1E3A8A] hover:bg-[#162d6b] text-white px-3.5 py-1.5 rounded-lg text-xs font-normal transition-all shadow-sm"
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <line x1="12" y1="5" x2="12" y2="19" />
                          <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                        Tambah Kursus Pertama
                      </Link>
                    </div>
                  )}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </div>
      )}

      {/* Tab Content: Detail Path */}
      {activeTab === "detail" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Link
              href={`${learningPathId}/edit`}
              className="inline-flex items-center gap-1.5 bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-normal transition-all shadow-sm"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Edit Learning Path
            </Link>
          </div>

          {/* 2 Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5">
            {/* Left: Description */}
            <div className="bg-white border border-slate-200/70 rounded-xl p-5 space-y-2.5">
              <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wider">Deskripsi Lengkap</h3>
              <p className="text-sm font-normal text-slate-600 leading-relaxed whitespace-pre-wrap">
                {learningPath.description || "Belum ada deskripsi lengkap."}
              </p>
            </div>

            {/* Right: Sidebar */}
            <div className="space-y-4">
              {/* YouTube Trailer */}
              <div className="bg-slate-900 rounded-xl overflow-hidden aspect-video flex flex-col items-center justify-center border border-slate-200/70 relative">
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
                  <div className="text-center p-4">
                    <svg
                      width="36"
                      height="36"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      className="text-white/30 mx-auto mb-1.5"
                    >
                      <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
                      <line x1="7" y1="2" x2="7" y2="22" />
                      <line x1="17" y1="2" x2="17" y2="22" />
                      <line x1="2" y1="12" x2="22" y2="12" />
                      <line x1="2" y1="7" x2="7" y2="7" />
                      <line x1="2" y1="17" x2="7" y2="17" />
                      <line x1="17" y1="17" x2="22" y2="17" />
                      <line x1="17" y1="7" x2="22" y2="7" />
                    </svg>
                    <span className="text-xs font-normal text-white/40">Trailer belum tersedia</span>
                  </div>
                )}
              </div>
                
              {/* Info Card */}
              <div className="bg-white border border-slate-200/70 rounded-xl divide-y divide-slate-100 overflow-hidden">
                {/* Author */}
                {learningPath.author && (
                  <div className="flex items-start gap-3 px-4 py-3">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-slate-400 shrink-0 mt-0.5">
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                    </svg>
                    <div>
                      <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Penulis</p>
                      <p className="text-sm font-normal text-slate-700 mt-0.5">{learningPath.author}</p>
                    </div>
                  </div>
                )}

                {/* Category (hanya dari field category) */}
                {learningPath.category && (
                  <div className="flex items-start gap-3 px-4 py-3">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-slate-400 shrink-0 mt-0.5">
                      <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
                      <line x1="7" y1="7" x2="7.01" y2="7" />
                    </svg>
                    <div>
                      <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Kategori</p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {learningPath.category
                          .split(",")
                          .map((c: string) => c.trim())
                          .filter(Boolean)
                          .map((c: string, idx: number) => (
                            <span
                              key={idx}
                              className="text-xs font-normal px-2.5 py-0.5 bg-blue-50 border border-blue-100 rounded-full text-[#1E3A8A]"
                            >
                              {c}
                            </span>
                          ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Total Kursus */}
                <div className="flex items-start gap-3 px-4 py-3">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-slate-400 shrink-0 mt-0.5">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                  </svg>
                  <div>
                    <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Total Kursus</p>
                    <p className="text-sm font-normal text-slate-700 mt-0.5">{listLearningItem.length} kursus</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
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
