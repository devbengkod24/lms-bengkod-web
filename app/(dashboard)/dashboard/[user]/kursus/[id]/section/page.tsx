"use client";

import Button from "@/features/shared/components/Button";
import Input from "@/features/shared/components/Input";
import Modal from "@/features/shared/components/Modal";
import SkeletonSectionPage from "@/features/shared/skeletons/SkeletonSectionPage";
import TypeIcon from "@/features/shared/kursus/section/TypeIcon";
import { useRegisterBreadcrumbLabel } from "@/features/admin/context/BreadcrumbLabelContext";
import {
  contentEditorUrl,
  createContent,
  createSection,
  createSubSection,
  findSectionOfSubSection,
  inList,
  inMap,
  isLeafType,
  loadSectionTree,
  mapApiToSections,
  mapApiToSubSections,
  moveAndRenumber,
  publishSection,
  realContentId,
  realSubSectionId,
  removeContent,
  removeSection,
  removeSubSection,
  renameSection,
  reorderContent,
  reorderSections,
  reorderSubSections,
  saveRealContentId,
  saveRealSubSectionId,
  saveSectionType,
  sectionEditorUrl,
  subSectionEditorUrl,
  toApiContentType,
  toApiSectionType,
  toOrderPayload,
  type ApiSection,
  type CategoryType,
  type ContentItem,
  type Section,
  type SubSection,
  type SubSectionMap,
} from "@/features/admin/course-section";
import { usePathname } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { DragDropContext, Draggable, Droppable, type DropResult } from "@hello-pangea/dnd";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getApiErrorMessage } from "@/app/lib/apiErrors";

// ==================== HELPER COMPONENTS ====================
const ChevronIcon = ({ expanded }: { expanded: boolean }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="7"
    height="12"
    viewBox="0 0 7 12"
    fill="none"
    className={`transition-transform duration-200 ${expanded ? "rotate-90" : ""}`}
  >
    <path
      d="M1 1L6 6L1 11"
      stroke="black"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const DragHandle = () => (
  <span className="cursor-grab text-gray-400 hover:text-gray-600">⠿</span>
);

const errorStatus = (error: unknown): number | undefined => {
  const value = error as { status?: number; response?: { status?: number } } | null;
  return value?.response?.status || value?.status;
};

// ==================== MAIN COMPONENT ====================
const SectionKursusPage = () => {
  const url = usePathname();
  const segments = url.split("/");
  const courseId = segments[segments.indexOf("kursus") + 1];

  // ==================== STATES ====================
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [listSections, setListSections] = useState<Section[]>([]);

  const [expandedSections, setExpandedSections] = useState<
    Record<number, boolean>
  >({});
  const [expandedSubSections, setExpandedSubSections] = useState<
    Record<string, boolean>
  >({});

  const [sectionSubSections, setSectionSubSections] =
    useState<SubSectionMap>({});
  // Forms / modals
  const [titleSection, setTitleSection] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [sectionType, setSectionType] = useState<CategoryType>("article");
  const [finalQuizSectionId, setFinalQuizSectionId] = useState<number | null>(
    null,
  );
  const [courseTitle, setCourseTitle] = useState<string | null>(null);

  useRegisterBreadcrumbLabel("course", courseId, courseTitle ?? undefined, isLoading);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalOpenUpdate, setIsModalOpenUpdate] = useState(false);
  const [isModalOpenDelete, setIsModalOpenDelete] = useState(false);

  const [deleteType, setDeleteType] = useState<"section" | "article">(
    "section",
  );
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteParentId, setDeleteParentId] = useState<number | null>(null);

  const [subSectionName, setSubSectionName] = useState("");
  const [subSectionCategory, setSubSectionCategory] =
    useState<CategoryType>("article");
  const [subSectionParentId, setSubSectionParentId] = useState<number | null>(
    null,
  );
  const [isModalSubSectionOpen, setIsModalSubSectionOpen] = useState(false);

  // Sub Sub Section states
  const [subSubSectionName, setSubSubSectionName] = useState("");
  const [subSubSectionCategory, setSubSubSectionCategory] =
    useState<CategoryType>("article");
  const [subSubSectionParentId, setSubSubSectionParentId] = useState<
    number | null
  >(null);
  const [subSubSectionSectionId, setSubSubSectionSectionId] = useState<
    number | null
  >(null);
  const [isModalSubSubSectionOpen, setIsModalSubSubSectionOpen] =
    useState(false);

  // 404 berarti kursus belum punya section (kosong, bukan galat).
  const fetchData = async () => {
    try {
      const tree = await loadSectionTree(courseId);
      setCourseTitle(tree.courseTitle);
      setFinalQuizSectionId(tree.finalQuizSectionId);
      if (!tree.apiSections || !Array.isArray(tree.apiSections)) {
        throw new Error("Invalid API response");
      }
      const apiData = tree.apiSections as ApiSection[];
      setListSections(mapApiToSections(apiData));
      setSectionSubSections(mapApiToSubSections(apiData));
      setIsLoading(false);
    } catch (err) {
      if (errorStatus(err) === 404) {
        setListSections([]);
        setSectionSubSections({});
        setError(null);
      } else {
        setError((err as { message?: string } | null)?.message ?? "Gagal memuat data section");
        setListSections([]);
        setSectionSubSections({});
      }
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ==================== ACTIONS ====================
  const handleOpenModal = () => {
    setSectionType("article");
    setTitleSection("");
    setIsModalOpen(true);
  };
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTitleSection("");
    setSectionType("article");
  };

  const handleOpenUpdateModal = (id: number, currentName: string) => {
    setIsModalOpenUpdate(true);
    setSectionId(String(id));
    setTitleSection(currentName);
  };
  const handleCloseUpdateModal = () => {
    setIsModalOpenUpdate(false);
    setTitleSection("");
    setSectionId("");
  };

  const handleOpenDeleteModal = (
    id: number,
    type: "section" | "article",
    parentId?: number,
  ) => {
    setIsModalOpenDelete(true);
    setDeleteType(type);
    setDeleteId(id);
    setDeleteParentId(parentId ?? null);
  };
  const handleCloseDeleteModal = () => {
    setIsModalOpenDelete(false);
    setDeleteType("section");
    setDeleteId(null);
    setDeleteParentId(null);
  };

  const handleToggleSection = (sid: number) => {
    setExpandedSections((prev) => ({ ...prev, [sid]: !prev[sid] }));
  };

  const handleToggleSubSection = (key: string) => {
    setExpandedSubSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleToggleVisibility = async (sid: number) => {
    const section = listSections.find((s) => s.id === sid);
    if (!section) return;

    const newPublishedState = !section.is_published;

    // Optimistis, dikembalikan bila gagal.
    setListSections((prev) => inList.setPublished(prev, sid, newPublishedState));

    try {
      toast.success(await publishSection(sid, newPublishedState));
    } catch (error) {
      setListSections((prev) => inList.setPublished(prev, sid, !newPublishedState));
      toast.error(getApiErrorMessage(error, "Gagal mengubah visibilitas"));
    }
  };

  const handlePostSection = async () => {
    if (!titleSection.trim()) {
      toast.error("Harap masukkan judul section");
      return;
    }

    const selectedType = sectionType;
    const apiType = toApiSectionType(selectedType);

    try {
      const payload: { course_id: number; title: string; type: string; is_final_quiz?: boolean } = {
        course_id: Number(courseId),
        title: titleSection,
        type: apiType,
      };
      if (apiType === "QUIZ") {
        payload.is_final_quiz = true;
      }
      const created = await createSection(payload);
      toast.success(created.message);
      handleCloseModal();
      saveSectionType(created.id || Date.now(), selectedType);
      await fetchData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menambahkan section"));
    }
  };

  const handleUpdateSection = async () => {
    if (!titleSection.trim()) {
      toast.error("Harap masukkan judul section");
      return;
    }

    try {
      toast.success(await renameSection(Number(sectionId), titleSection));
      handleCloseUpdateModal();
      await fetchData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal mengubah section"));
    }
  };

  const handleDelete = async () => {
    try {
      if (deleteType === "section" && deleteId != null && deleteParentId != null) {
        toast.success(await removeSubSection(deleteId));
        setSectionSubSections((prev) => inMap.removeSubSection(prev, deleteId));
        setListSections((prev) => inList.removeSubSection(prev, deleteId));
      } else if (deleteType === "section" && deleteId != null) {
        toast.success(await removeSection(deleteId));
        setListSections((prev) => inList.removeSection(prev, deleteId));
        setExpandedSections((prev) => {
          const next = { ...prev };
          delete next[deleteId];
          return next;
        });
      }

      if (deleteType === "article" && deleteId != null && deleteParentId != null) {
        toast.success(await removeContent(deleteId));
        setSectionSubSections((prev) => inMap.removeItem(prev, deleteParentId, deleteId));
        setListSections((prev) => inList.removeItem(prev, deleteParentId, deleteId));
      }

      handleCloseDeleteModal();
      await fetchData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menghapus"));
    }
  };

  const handleOpenModalSubSection = (sid: number) => {
    setSectionId(String(sid));
    setSubSectionParentId(sid);
    setSubSectionName("");
    setSubSectionCategory("article");
    setIsModalSubSectionOpen(true);
  };

  const handleCloseModalSubSection = () => {
    setIsModalSubSectionOpen(false);
    setSubSectionName("");
    setSubSectionCategory("article");
    setSubSectionParentId(null);
  };

  const handleOpenModalSubSubSection = (
    subSectionId: number,
    sectionId: number,
  ) => {
    setSubSubSectionParentId(subSectionId);
    setSubSubSectionSectionId(sectionId);
    setSubSubSectionName("");
    setSubSubSectionCategory("article");
    setIsModalSubSubSectionOpen(true);
  };

  const handleCloseModalSubSubSection = () => {
    setIsModalSubSubSectionOpen(false);
    setSubSubSectionName("");
    setSubSubSectionCategory("article");
    setSubSubSectionParentId(null);
  };

  // ID sementara Date.now() lalu diganti ID asli; pemetaannya disimpan di localStorage.
  const handlePostSubSubSection = async () => {
    if (!subSubSectionName.trim()) {
      toast.error("Harap masukkan nama sub section");
      return;
    }

    if (subSubSectionParentId == null) {
      toast.error("Parent sub section tidak ditemukan");
      return;
    }

    const parentId = subSubSectionParentId;
    const newItem: ContentItem = {
      id: Date.now(),
      title: subSubSectionName,
      type: subSubSectionCategory,
      sort_order: 1,
    };

    setSectionSubSections((prev) => inMap.addItem(prev, parentId, newItem, subSubSectionCategory));
    setListSections((prev) => inList.addItem(prev, parentId, newItem, subSubSectionCategory));

    try {
      const created = await createContent({
        section_id: subSubSectionSectionId,
        sub_section_id: parentId,
        title: subSubSectionName,
        type: toApiContentType(subSubSectionCategory),
      });

      const realId = created.realId;
      if (realId && realId !== newItem.id) {
        saveRealContentId(newItem.id, realId);
        setSectionSubSections((prev) => inMap.replaceItemId(prev, parentId, newItem, realId));
        setListSections((prev) => inList.replaceItemId(prev, parentId, newItem, realId));
      }

      toast.success(created.message);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menambahkan konten"));
      setSectionSubSections((prev) => inMap.removeItem(prev, parentId, newItem.id));
      setListSections((prev) => inList.removeItem(prev, parentId, newItem.id));
    }

    handleCloseModalSubSubSection();
  };

  const handlePostSubSection = async () => {
    if (!subSectionName.trim()) {
      toast.error("Harap masukkan nama sub section");
      return;
    }

    if (subSectionParentId == null) {
      toast.error("Section parent tidak ditemukan");
      return;
    }

    const parentId = subSectionParentId;
    const newSubSection: SubSection = {
      id: Date.now(),
      name: subSectionName,
      category: subSectionCategory,
      sort_order: (sectionSubSections[parentId]?.length ?? 0) + 1,
      items: [],
      subSections: [],
    };

    setSectionSubSections((prev) => inMap.addSubSection(prev, parentId, newSubSection));
    setListSections((prev) => inList.addSubSection(prev, parentId, newSubSection));

    try {
      const created = await createSubSection({
        section_id: parentId,
        title: subSectionName,
        type: toApiContentType(subSectionCategory),
      });

      const realId = created.realId;
      if (realId && realId !== newSubSection.id) {
        saveRealSubSectionId(newSubSection.id, realId);
        setSectionSubSections((prev) => inMap.replaceSubSectionId(prev, parentId, newSubSection.id, realId));
        setListSections((prev) => inList.replaceSubSectionId(prev, parentId, newSubSection.id, realId));
      }

      toast.success(created.message);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menambahkan sub section"));
      setSectionSubSections((prev) => inMap.removeSubSection(prev, newSubSection.id));
      setListSections((prev) => inList.removeSubSection(prev, newSubSection.id));
    }

    handleCloseModalSubSection();
  };

  // ==================== DRAG ====================
  // Urutan diterapkan dulu, dikembalikan bila API gagal.
  const handleDragEnd = async (result: DropResult) => {
    const { source, destination, type } = result;
    if (!destination) return;

    if (type === "SECTION") {
      if (source.index !== destination.index) {
        const reorderedSections = moveAndRenumber(listSections, source.index, destination.index);
        const prevSections = listSections;
        setListSections(reorderedSections);
        try {
          toast.success(await reorderSections(Number(courseId), toOrderPayload(reorderedSections)));
        } catch (error) {
          setListSections(prevSections);
          toast.error(getApiErrorMessage(error, "Gagal mengurutkan section"));
        }
      }
      return;
    }

    if (type === "SUBSECTION") {
      const sid = Number(source.droppableId.replace("subsections-", ""));
      const reorderedSubs = moveAndRenumber(sectionSubSections[sid] ?? [], source.index, destination.index);
      const prevSubSections = sectionSubSections;
      const prevSections = listSections;
      setSectionSubSections((prev) => inMap.setSubSections(prev, sid, reorderedSubs));
      setListSections(inList.setSubSections(listSections, sid, reorderedSubs));
      try {
        toast.success(await reorderSubSections(sid, toOrderPayload(reorderedSubs)));
      } catch (error) {
        setSectionSubSections(prevSubSections);
        setListSections(prevSections);
        toast.error(getApiErrorMessage(error, "Gagal mengurutkan sub section"));
      }
    }

    if (type === "ITEM") {
      const subId = Number(source.droppableId.replace("items-", ""));
      const sectionKey = findSectionOfSubSection(sectionSubSections, subId);
      const subs = sectionSubSections[sectionKey] ?? [];
      const subIdx = subs.findIndex((s) => s.id === subId);
      if (subIdx === -1) return;

      const reorderedItems = moveAndRenumber(subs[subIdx].items ?? [], source.index, destination.index);
      const prevSubSections = sectionSubSections;
      const prevSections = listSections;
      setSectionSubSections(inMap.setItems(sectionSubSections, sectionKey, subIdx, reorderedItems));
      setListSections(inList.setItems(listSections, subId, reorderedItems));

      const order = toOrderPayload(reorderedItems);
      if (order.length > 0) {
        try {
          toast.success(await reorderContent(subId, order));
        } catch (error) {
          setSectionSubSections(prevSubSections);
          setListSections(prevSections);
          toast.error(getApiErrorMessage(error, "Gagal mengurutkan item"));
        }
      }
    }
  };

  // ==================== MEMO ====================
  const hasSections = useMemo(() => listSections.length > 0, [listSections]);

  // ==================== RENDER ====================
  if (isLoading) {
    return (
      <div className="bg-[#f7f9fa] min-h-screen">
        <div className="lg:max-w-screen-xl mx-auto px-2 lg:px-4 py-4">
          <SkeletonSectionPage />
        </div>
      </div>
    );
  }

  if (error) return <p>{error}</p>;


  return (
    <>
      <div className="lg:max-w-screen-xl">
        <div className="flex flex-column sm:flex-row flex-wrap space-y-4 sm:space-y-0 items-center justify-between pb-4">
          <p className="font-semibold text-lg">List Section</p>
          <div className="flex gap-2">
            <button
              onClick={handleOpenModal}
              className="cursor-pointer flex items-center gap-2 bg-primary1 text-white hover:bg-primary2 px-4 py-2 rounded-lg transition-all"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="20px"
                viewBox="0 0 24 24"
                width="20px"
                fill="white"
              >
                <path d="M0 0h24v24H0V0z" fill="none" />
                <path d="M18 13h-5v5c0 .55-.45 1-1 1s-1-.45-1-1v-5H6c-.55 0-1-.45-1-1s.45-1 1-1h5V6c0-.55.45-1 1-1s1 .45 1 1v5h5c.55 0 1 .45 1 1s-.45 1-1 1z" />
              </svg>
              <p>Section</p>
            </button>
          </div>
        </div>

        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex flex-row text-sm text-neutral2 bg-gray-100">
            <div className="w-8" />
            <div className="w-full px-6 py-3">Name</div>
            <div className="w-80 px-6 py-3">Action</div>
          </div>

          <Droppable droppableId="sections" type="SECTION">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="w-full text-sm text-left text-neutral3 rounded-lg overflow-hidden"
              >
                {hasSections ? (
                  listSections.map((section, sectionIndex) => (
                    <Draggable
                      key={section.id}
                      draggableId={`section-${section.id}`}
                      index={sectionIndex}
                    >
                      {(providedDraggable, snapshot) => (
                        <div
                          ref={providedDraggable.innerRef}
                          {...providedDraggable.draggableProps}
                          className={`w-full flex flex-col bg-white border-b ${snapshot.isDragging ? "shadow-lg" : ""
                            }`}
                        >
                          {/* ── Section Row ── */}
                          <div className="grid grid-cols-[1fr_auto] items-center bg-white border-b">
                            {/* LEFT: drag handle + name + visibility toggle */}
                            <div className="flex items-center gap-2">
                              <div
                                className="w-8 flex items-center justify-center"
                                {...providedDraggable.dragHandleProps}
                              >
                                <DragHandle />
                              </div>

                              <div className="px-6 py-4 flex items-center gap-2">
                                {!["QUIZ", "ASSIGNMENT"].includes(
                                  section.type?.toUpperCase(),
                                ) && (
                                    <span
                                      onClick={() =>
                                        handleToggleSection(section.id)
                                      }
                                      className="cursor-pointer p-1 hover:bg-gray-100 rounded"
                                    >
                                      <ChevronIcon
                                        expanded={!!expandedSections[section.id]}
                                      />
                                    </span>
                                  )}
                                <span
                                  className={`font-medium ${!section.is_published ? "line-through opacity-45" : ""}`}
                                >
                                  {section.name}
                                </span>
                                <button
                                  onClick={() =>
                                    handleToggleVisibility(section.id)
                                  }
                                  className={`p-1 hover:bg-gray-100 rounded transition-all ${!section.is_published ? "text-red-500" : "text-gray-500"}`}
                                  title={
                                    !section.is_published
                                      ? "Show Section"
                                      : "Hide Section"
                                  }
                                >
                                  {!section.is_published ? (
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      height="14"
                                      width="14"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                    >
                                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                                      <line x1="1" y1="1" x2="23" y2="23" />
                                    </svg>
                                  ) : (
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      height="14"
                                      width="14"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                    >
                                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                      <circle cx="12" cy="12" r="3" />
                                    </svg>
                                  )}
                                </button>
                              </div>
                            </div>
                            {/* END LEFT */}

                            {/* RIGHT: action buttons */}
                            <div className="flex items-center gap-2 w-[120px] justify-end flex-shrink-0 pr-2">
                              {(!section.type ||
                                !["QUIZ", "ASSIGNMENT"].includes(
                                  section.type.toUpperCase(),
                                )) && (
                                  <button
                                    onClick={() =>
                                      handleOpenModalSubSection(section.id)
                                    }
                                    className="bg-green-500 hover:bg-green-600 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
                                    title="Tambah Sub Section"
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      height="16"
                                      width="16"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                    >
                                      <line x1="12" y1="5" x2="12" y2="19" />
                                      <line x1="5" y1="12" x2="19" y2="12" />
                                    </svg>
                                  </button>
                                )}

                              <button
                                onClick={() => {
                                  const normalizedType =
                                    section.type?.toUpperCase();
                                  if (
                                    normalizedType === "QUIZ" ||
                                    normalizedType === "ASSIGNMENT"
                                  ) {
                                    window.location.href = sectionEditorUrl(window.location.pathname, section, normalizedType.toLowerCase());
                                  } else {
                                    handleOpenUpdateModal(
                                      section.id,
                                      section.name,
                                    );
                                  }
                                }}
                                className="bg-yellow2 hover:bg-yellow1 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
                                title="Edit Section"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  className="w-4 h-4"
                                >
                                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                                  <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                                </svg>
                              </button>

                              <button
                                onClick={() =>
                                  handleOpenDeleteModal(section.id, "section")
                                }
                                className="bg-red-500 hover:bg-red-600 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
                                title="Delete Section"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  className="w-4 h-4"
                                >
                                  <polyline points="3 6 5 6 21 6" />
                                  <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                                  <path d="M10 11v6M14 11v6" />
                                  <path d="M9 6V4h6v2" />
                                </svg>
                              </button>
                            </div>
                            {/* END RIGHT */}
                          </div>
                          {/* ── END Section Row ── */}

                          {/* ── Sub Sections ── */}
                          {expandedSections[section.id] && (
                            <div className="bg-gray-50">
                              <Droppable
                                droppableId={`subsections-${section.id}`}
                                type="SUBSECTION"
                              >
                                {(provided2) => (
                                  <div
                                    {...provided2.droppableProps}
                                    ref={provided2.innerRef}
                                    className="pl-4"
                                  >
                                    {(sectionSubSections[section.id] ?? []).map(
                                      (subSection, subIndex) => {
                                        const subKey = `${section.id}-${subSection.id}`;
                                        return (
                                          <Draggable
                                            key={subSection.id}
                                            draggableId={`subsection-${subSection.id}`}
                                            index={subIndex}
                                          >
                                            {(provided3, snapshot3) => (
                                              <div
                                                ref={provided3.innerRef}
                                                {...provided3.draggableProps}
                                                className={`border-b border-gray-200 last:border-b-0 ${snapshot3.isDragging
                                                  ? "shadow-lg bg-white"
                                                  : ""
                                                  }`}
                                              >
                                                {/* ── SubSection Row ── */}
                                                <div className="grid grid-cols-[1fr_auto] items-center ml-8">
                                                  {/* LEFT: drag handle + name */}
                                                  <div className="flex items-center gap-2">
                                                    <div
                                                      className="w-6 flex items-center justify-center"
                                                      {...provided3.dragHandleProps}
                                                    >
                                                      <DragHandle />
                                                    </div>

                                                    <div className="px-6 py-3 flex items-center gap-2">
                                                      {subSection.items.length > 0 &&
                                                        !isLeafType(subSection.category) && (
                                                          <span
                                                            onClick={() =>
                                                              handleToggleSubSection(
                                                                subKey,
                                                              )
                                                            }
                                                            className="cursor-pointer p-1 hover:bg-gray-200 rounded"
                                                          >
                                                            <ChevronIcon
                                                              expanded={
                                                                !!expandedSubSections[
                                                                subKey
                                                                ]
                                                              }
                                                            />
                                                          </span>
                                                        )}
                                                      <TypeIcon
                                                        type={
                                                          subSection.category
                                                        }
                                                      />
                                                      <span
                                                        className={`font-medium ${!section.is_published ? "line-through opacity-45" : ""}`}
                                                      >
                                                        {subSection.name}
                                                      </span>
                                                    </div>
                                                  </div>
                                                  {/* END LEFT */}

                                                  <div className="px-6 py-3 flex gap-1.5 ml-auto">
                                                    {/* Hanya tampilkan tombol + jika subsection BUKAN quiz/tugas/assignment */}
                                                    {!isLeafType(subSection.category) && (
                                                      <button
                                                        type="button"
                                                        onClick={() =>
                                                          handleOpenModalSubSubSection(
                                                            subSection.id,
                                                            section.id,
                                                          )
                                                        }
                                                        className="bg-green-500 hover:bg-green-600 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
                                                        title="Tambah Item"
                                                      >
                                                        <svg
                                                          xmlns="http://www.w3.org/2000/svg"
                                                          height="16"
                                                          width="16"
                                                          viewBox="0 0 24 24"
                                                          fill="none"
                                                          stroke="currentColor"
                                                          strokeWidth="2.5"
                                                        >
                                                          <line
                                                            x1="12"
                                                            y1="5"
                                                            x2="12"
                                                            y2="19"
                                                          />
                                                          <line
                                                            x1="5"
                                                            y1="12"
                                                            x2="19"
                                                            y2="12"
                                                          />
                                                        </svg>
                                                      </button>
                                                    )}

                                                    <button
                                                      onClick={() => {
                                                        window.location.href = subSectionEditorUrl(window.location.pathname, section, subSection, realSubSectionId(subSection.id));
                                                      }}
                                                      className="bg-yellow2 hover:bg-yellow1 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
                                                      title="Edit Sub Section"
                                                    >
                                                      <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                        className="w-4 h-4"
                                                      >
                                                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                                                        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                                                      </svg>
                                                    </button>

                                                    <button
                                                      onClick={() =>
                                                        handleOpenDeleteModal(
                                                          subSection.id,
                                                          "section",
                                                          section.id,
                                                        )
                                                      }
                                                      className="bg-red-500 hover:bg-red-600 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
                                                      title="Delete Sub Section"
                                                    >
                                                      <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                        className="w-4 h-4"
                                                      >
                                                        <polyline points="3 6 5 6 21 6" />
                                                        <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                                                        <path d="M10 11v6M14 11v6" />
                                                        <path d="M9 6V4h6v2" />
                                                      </svg>
                                                    </button>
                                                  </div>
                                                  {/* END RIGHT */}
                                                </div>
                                                {/* ── END SubSection Row ── */}

                                                {/* ── Items ── */}
                                                {expandedSubSections[
                                                  subKey
                                                ] && (
                                                    <div className="ml-16 bg-white border-l-2 border-blue-200">
                                                      <Droppable
                                                        droppableId={`items-${subSection.id}`}
                                                        type="ITEM"
                                                      >
                                                        {(provided4) => (
                                                          <div
                                                            {...provided4.droppableProps}
                                                            ref={
                                                              provided4.innerRef
                                                            }
                                                            className="space-y-1 p-2"
                                                          >
                                                            {subSection.items.map(
                                                              (
                                                                item,
                                                                itemIndex,
                                                              ) => (
                                                                <Draggable
                                                                  key={item.id}
                                                                  draggableId={`item-${item.id}`}
                                                                  index={
                                                                    itemIndex
                                                                  }
                                                                >
                                                                  {(
                                                                    provided5,
                                                                    snapshot5,
                                                                  ) => (
                                                                    <div
                                                                      ref={
                                                                        provided5.innerRef
                                                                      }
                                                                      {...provided5.draggableProps}
                                                                      className={`flex items-center gap-2 bg-gray-50 rounded mb-1 px-2 py-2 ${snapshot5.isDragging
                                                                        ? "shadow-lg"
                                                                        : ""
                                                                        }`}
                                                                    >
                                                                      <span
                                                                        {...provided5.dragHandleProps}
                                                                        className="cursor-grab text-gray-400 hover:text-gray-600 flex-shrink-0"
                                                                      >
                                                                        ⠿
                                                                      </span>
                                                                      <TypeIcon
                                                                        type={
                                                                          item.type
                                                                        }
                                                                      />
                                                                      <span className={`flex-1 text-sm ${!section.is_published ? "line-through opacity-45" : ""}`}>
                                                                        {
                                                                          item.title
                                                                        }
                                                                      </span>
                                                                      <div className="flex items-center gap-1 flex-shrink-0">
                                                                        <button
                                                                          onClick={() => {
                                                                            window.location.href = contentEditorUrl(window.location.pathname, section, subSection, item, realContentId(item.id));
                                                                          }}
                                                                          className="bg-yellow2 hover:bg-yellow1 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
                                                                          title="Edit Item"
                                                                        >
                                                                          <svg
                                                                            xmlns="http://www.w3.org/2000/svg"
                                                                            viewBox="0 0 24 24"
                                                                            fill="none"
                                                                            stroke="currentColor"
                                                                            strokeWidth="2"
                                                                            className="w-4 h-4"
                                                                          >
                                                                            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                                                                            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                                                                          </svg>
                                                                        </button>
                                                                        <button
                                                                          onClick={() =>
                                                                            handleOpenDeleteModal(
                                                                              item.id,
                                                                              "article",
                                                                              subSection.id,
                                                                            )
                                                                          }
                                                                          className="bg-red-500 hover:bg-red-600 text-white w-7 h-7 rounded-md flex items-center justify-center transition-all"
                                                                          title="Delete Item"
                                                                        >
                                                                          <svg
                                                                            xmlns="http://www.w3.org/2000/svg"
                                                                            viewBox="0 0 24 24"
                                                                            fill="none"
                                                                            stroke="currentColor"
                                                                            strokeWidth="2"
                                                                            className="w-4 h-4"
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
                                                              ),
                                                            )}
                                                            {provided4.placeholder}
                                                          </div>
                                                        )}
                                                      </Droppable>
                                                    </div>
                                                  )}
                                                {/* ── END Items ── */}
                                              </div>
                                            )}
                                          </Draggable>
                                        );
                                      },
                                    )}
                                    {provided2.placeholder}
                                    {(sectionSubSections[section.id] ?? [])
                                      .length === 0 && (
                                        <p className="text-gray-400 text-sm italic px-6 py-4 ml-8">
                                          Belum ada sub section
                                        </p>
                                      )}
                                  </div>
                                )}
                              </Droppable>
                            </div>
                          )}
                          {/* ── END Sub Sections ── */}
                        </div>
                      )}
                    </Draggable>
                  ))
                ) : (
                  <div className="flex flex-col items-center gap-3 py-16">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="48"
                      width="48"
                      viewBox="0 0 24 24"
                      className="opacity-30 fill-current text-gray-400"
                    >
                      <path d="M3 7V5a2 2 0 0 1 2-2h5l2 2h5a2 2 0 0 1 2 2v1M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9M3 7l1-4h16l1 4" />
                    </svg>
                    <p className="text-gray-400 text-sm">Tidak ada materi untuk kursus ini</p>
                  </div>
                )}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>

      {/* ==================== MODALS ==================== */}

      <Modal
        title="Tambah Section"
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      >
        <div className="mt-4 space-y-4">
          <Input
            label="Nama Section"
            type="text"
            name="title"
            placeholder="Masukkan Nama Section"
            value={titleSection}
            required
            onChange={(e) => setTitleSection(e.target.value)}
          />

          <div>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setSectionType("article")}
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${sectionType === "article"
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-blue-300"
                  }`}
              >
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="24"
                    width="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-blue-600"
                  >
                    <path d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-blue-700">
                  Section
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSectionType("tugas")}
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${sectionType === "tugas"
                  ? "border-green-500 bg-green-50"
                  : "border-gray-200 hover:border-green-300"
                  }`}
              >
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="24"
                    width="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-green-600"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <path d="M9 15l2 2 4-4" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-green-700">
                  Tugas
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  finalQuizSectionId === null && setSectionType("quiz")
                }
                disabled={finalQuizSectionId !== null}
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${sectionType === "quiz"
                  ? "border-purple-500 bg-purple-50"
                  : "border-gray-200 hover:border-purple-300"
                  } ${finalQuizSectionId !== null ? "opacity-40 cursor-not-allowed" : ""}`}
              >
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="24"
                    width="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-purple-600"
                  >
                    {/* Trofi / piala - ikon untuk Final Quiz */}
                    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                    <path d="M4 22h16" />
                    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-purple-700">
                  Kuis Akhir
                </span>
              </button>
            </div>
            {finalQuizSectionId !== null && (
              <p className="text-xs text-amber-600 mt-2">
                Kursus ini sudah memiliki Final Quiz.
              </p>
            )}
          </div>

          <Button
            text="Tambah Section"
            className="w-full"
            onClick={handlePostSection}
          />
        </div>
      </Modal>

      <Modal
        title="Edit"
        isOpen={isModalOpenUpdate}
        onClose={handleCloseUpdateModal}
      >
        <div className="mt-4">
          <Input
            label="Judul"
            type="text"
            name="name"
            placeholder="Masukkan Judul"
            value={titleSection}
            required
            onChange={(e) => setTitleSection(e.target.value)}
          />
          <Button
            text="Simpan"
            className="w-full mt-4"
            onClick={handleUpdateSection}
          />
        </div>
      </Modal>

      <Modal
        title={deleteType === "section" ? "Hapus Section" : "Hapus Artikel"}
        isOpen={isModalOpenDelete}
        onClose={handleCloseDeleteModal}
      >
        <div className="mt-4">
          <p className="mb-4">Apakah anda yakin ingin menghapus ini?</p>
          <Button text="Hapus" className="w-full" onClick={handleDelete} />
        </div>
      </Modal>

      <Modal
        title="Tambah Sub Section"
        isOpen={isModalSubSectionOpen}
        onClose={handleCloseModalSubSection}
      >
        <div className="mt-4 space-y-4">
          <Input
            label="Nama Sub Section"
            type="text"
            name="subSectionName"
            placeholder="Masukkan Nama Sub Section"
            value={subSectionName}
            required
            onChange={(e) => setSubSectionName(e.target.value)}
          />

          <div>
            <label className="block text-sm font-medium text-neutral2 mb-2">
              Kategori
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setSubSectionCategory("article")}
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${subSectionCategory === "article"
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-blue-300"
                  }`}
              >
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="24"
                    width="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-blue-600"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-blue-700">
                  Artikel
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSubSectionCategory("tugas")}
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${subSectionCategory === "tugas"
                  ? "border-green-500 bg-green-50"
                  : "border-gray-200 hover:border-green-300"
                  }`}
              >
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="24"
                    width="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-green-600"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <path d="M9 15l2 2 4-4" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-green-700">
                  Tugas
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSubSectionCategory("quiz")}
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${subSectionCategory === "quiz"
                  ? "border-purple-500 bg-purple-50"
                  : "border-gray-200 hover:border-purple-300"
                  }`}
              >
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="24"
                    width="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-purple-600"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-purple-700">
                  Kuis
                </span>
              </button>
            </div>
          </div>

          <Button
            text="Tambah Sub Section"
            className="w-full"
            onClick={handlePostSubSection}
          />
        </div>
      </Modal>

      <Modal
        title="Tambah Item"
        isOpen={isModalSubSubSectionOpen}
        onClose={handleCloseModalSubSubSection}
      >
        <div className="mt-4 space-y-4">
          <Input
            label="Nama Item"
            type="text"
            name="subSubSectionName"
            placeholder="Masukkan Nama Item"
            value={subSubSectionName}
            required
            onChange={(e) => setSubSubSectionName(e.target.value)}
          />

          <div>
            <label className="block text-sm font-medium text-neutral2 mb-2">
              Kategori
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setSubSubSectionCategory("article")}
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${subSubSectionCategory === "article"
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-blue-300"
                  }`}
              >
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="24"
                    width="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-blue-600"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-blue-700">
                  Artikel
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSubSubSectionCategory("tugas")}
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${subSubSectionCategory === "tugas"
                  ? "border-green-500 bg-green-50"
                  : "border-gray-200 hover:border-green-300"
                  }`}
              >
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="24"
                    width="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-green-600"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <path d="M9 15l2 2 4-4" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-green-700">
                  Tugas
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSubSubSectionCategory("quiz")}
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${subSubSectionCategory === "quiz"
                  ? "border-purple-500 bg-purple-50"
                  : "border-gray-200 hover:border-purple-300"
                  }`}
              >
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="24"
                    width="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-purple-600"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-purple-700">
                  Kuis
                </span>
              </button>
            </div>
          </div>

          <Button
            text="Tambah Item"
            className="w-full"
            onClick={handlePostSubSubSection}
          />
        </div>
      </Modal>

      <ToastContainer />
    </>
  );
};

export default SectionKursusPage;
