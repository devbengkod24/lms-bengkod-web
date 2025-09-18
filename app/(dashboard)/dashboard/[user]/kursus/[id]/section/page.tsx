"use client";
import {
  deleteAdminSectionCourses,
  deleteAdminArticleCourses,
  getAdminArticleCourse,
  getAdminSectionCourse,
  postAdminSectionCourses,
  putAdminSectionCourses,
  putAdminSortSectionCourses,
  putAdminSortArticleCourses,
  postAdminArticleCourses,
} from "@/app/api/admin/course";
import Button from "@/app/component/general/Button";
import Input from "@/app/component/general/Input";
import Modal from "@/app/component/general/Modal";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

const SectionKursusPage = () => {
  // ==================== STATES ====================
  // Basic states
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [listSections, setListSections] = useState([
    {
      id: 0,
      name: "",
      sort_order: 0,
    },
  ]);

  // Article states - changed to object to store articles per section
  const [sectionArticles, setSectionArticles] = useState({});
  const [titleArticle, setTitleArticle] = useState("");

  // UI states
  const [expandedSections, setExpandedSections] = useState({});
  const [changedSortSections, setChangedSortSections] = useState({});

  // Form states
  const [titleSection, setTitleSection] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [articleId, setArticleId] = useState("");

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalArticleOpen, setIsModalArticleOpen] = useState(false);
  const [isModalOpenUpdate, setIsModalOpenUpdate] = useState(false);
  const [isModalOpenDelete, setIsModalOpenDelete] = useState(false);
  const [isChangedSort, setIsChangedSort] = useState(false);
  const [isModalOpenSort, setIsModalOpenSort] = useState(false);
  const [isModalOpenSortArticle, setIsModalOpenSortArticle] = useState(false);

  // Additional states for operations
  const [deleteType, setDeleteType] = useState(""); // "section" or "article"
  const [sortArticleSectionId, setSortArticleSectionId] = useState("");

  // ==================== URL PARSING ====================
  const url = usePathname();
  const segments = url.split("/");
  const courseId = segments[segments.indexOf("kursus") + 1];

  // ==================== DATA FETCHING FUNCTIONS ====================
  const fetchData = async () => {
    try {
      const responseCourse = await getAdminSectionCourse(courseId);
      setListSections(responseCourse.data);
      setIsLoading(false);
    } catch (err) {
      setError("Failed to load data. Please try again.");
      setIsLoading(false);
    }
  };

  const fetchArticle = async (sectionId) => {
    try {
      const responseArticle = await getAdminArticleCourse(courseId, sectionId);
      // Store articles specific to this section
      setSectionArticles((prev) => ({
        ...prev,
        [sectionId]: responseArticle.data,
      }));
    } catch (err) {
      console.error("Failed to load articles:", err);
    }
  };

  // UseEffect to load data on component mount
  useEffect(() => {
    fetchData();
  }, []);

  // Add Section Modal Functions
  const handleOpenModalArticle = () => {
    setIsModalArticleOpen(true);
  };

  // ==================== SECTION OPERATIONS ====================
  // Add Section Modal Functions
  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTitleSection(""); // Clear input
  };

  // Handle post article
  const handlePostArticle = async () => {
    if (!titleArticle.trim()) {
      toast.error("Please enter a article title");
      return;
    }

    try {
      await postAdminArticleCourses(courseId, sectionId, titleArticle, "-");
      toast.success("Successfully add article");

      handleCloseModalArticle();
      if (sectionArticles[sectionId]) {
        fetchArticle(sectionId);
      }
    } catch (error) {
      toast.error(`Failed to add article: ${error.message}`);
    }
  };

  // Handle post section
  const handlePostSection = async () => {
    if (!titleSection.trim()) {
      toast.error("Please enter a section title");
      return;
    }

    try {
      await postAdminSectionCourses(courseId, titleSection);
      toast.success("Successfully add section");

      handleCloseModal();
      await fetchData();
    } catch (error) {
      toast.error(`Failed to add section: ${error.message}`);
    }
  };

  // Update Section Modal Functions
  const handleOpenUpdateModal = (section_id, currentName) => {
    setIsModalOpenUpdate(true);
    setSectionId(section_id);
    setTitleSection(currentName); // Pre-fill with current name
  };

  const handleCloseUpdateModal = () => {
    setIsModalOpenUpdate(false);
    setTitleSection(""); // Clear input
  };

  const handleCloseModalArticle = () => {
    setIsModalArticleOpen(false);
    setTitleArticle(""); // Clear input
  };

  const handleUpdateSection = async () => {
    if (!titleSection.trim()) {
      toast.error("Please enter a section title");
      return;
    }

    try {
      await putAdminSectionCourses(courseId, sectionId, titleSection);
      toast.success("Successfully change the section");

      handleCloseUpdateModal();
      await fetchData();
    } catch (error) {
      toast.error(`Failed to change the section: ${error.message}`);
    }
  };

  // ==================== DELETE OPERATIONS ====================
  // Delete Modal Functions (for both section and article)
  const handleOpenDeleteModal = (id, type = "section") => {
    setIsModalOpenDelete(true);
    setDeleteType(type);
    if (type === "section") {
      setSectionId(id);
    } else {
      setArticleId(id);
    }
  };

  const handleCloseDeleteModal = () => {
    setIsModalOpenDelete(false);
    setDeleteType("");
    setArticleId("");
    setSectionId("");
  };

  const handleDeleteSection = async () => {
    try {
      await deleteAdminSectionCourses(courseId, sectionId);
      toast.success("Successfully delete the section");

      // Remove articles for this section from state
      setSectionArticles((prev) => {
        const newState = { ...prev };
        delete newState[sectionId];
        return newState;
      });

      // Remove from expanded sections
      setExpandedSections((prev) => {
        const newState = { ...prev };
        delete newState[sectionId];
        return newState;
      });

      // Remove from changed sort sections
      setChangedSortSections((prev) => {
        const newState = { ...prev };
        delete newState[sectionId];
        return newState;
      });

      handleCloseDeleteModal();
      await fetchData();
    } catch (error) {
      toast.error(`Failed to delete the section: ${error.message}`);
    }
  };

  const handleDeleteArticle = async () => {
    try {
      // Find which section this article belongs to
      let targetSectionId = null;
      Object.keys(sectionArticles).forEach((secId) => {
        if (
          sectionArticles[secId]?.some(
            (article) => article.id.toString() === articleId
          )
        ) {
          targetSectionId = secId;
        }
      });

      if (targetSectionId) {
        await deleteAdminArticleCourses(courseId, targetSectionId, articleId);
        toast.success("Successfully delete the article");

        // Remove article from state
        setSectionArticles((prev) => ({
          ...prev,
          [targetSectionId]:
            prev[targetSectionId]?.filter(
              (article) => article.id.toString() !== articleId
            ) || [],
        }));

        handleCloseDeleteModal();
      }
    } catch (error) {
      toast.error(`Failed to delete the article: ${error.message}`);
    }
  };

  const handleDelete = () => {
    if (deleteType === "section") {
      handleDeleteSection();
    } else {
      handleDeleteArticle();
    }
  };

  // ==================== SORTING OPERATIONS ====================
  // Section Sort Modal Functions
  const handleOpenSortModal = () => {
    setIsModalOpenSort(true);
  };

  const handleCloseSortModal = () => {
    setIsModalOpenSort(false);
  };

  // Article Sort Modal Functions
  const handleOpenSortArticleModal = (sectionId) => {
    setIsModalOpenSortArticle(true);
    setSortArticleSectionId(sectionId);
  };

  const handleCloseSortArticleModal = () => {
    setIsModalOpenSortArticle(false);
    setSortArticleSectionId("");
  };

  // Drag and Drop Handler
  const handleDragEnd = async (result) => {
    const { source, destination, type } = result;
    if (!destination) return;

    if (type === "SECTION") {
      const updatedSections = Array.from(listSections);
      const [reorderedSection] = updatedSections.splice(source.index, 1);
      updatedSections.splice(destination.index, 0, reorderedSection);

      // Update sort order for each section
      const sortedSections = updatedSections.map((section, index) => ({
        ...section,
        sort_order: index + 1,
      }));

      setListSections(sortedSections);
      setIsChangedSort(true);
    } else if (type.startsWith("ARTICLE-")) {
      const sectionId = type.replace("ARTICLE-", "");
      const currentArticles = sectionArticles[sectionId] || [];
      const updatedArticles = Array.from(currentArticles);
      const [reorderedArticle] = updatedArticles.splice(source.index, 1);
      updatedArticles.splice(destination.index, 0, reorderedArticle);

      // Update sort order for each article
      const sortedArticles = (updatedArticles as any[]).map(
        (article, index) => ({
          ...article,
          sort_order: index + 1,
        })
      );

      setSectionArticles((prev) => ({
        ...prev,
        [sectionId]: sortedArticles,
      }));

      // Mark this section as having changed sort order
      setChangedSortSections((prev) => ({
        ...prev,
        [sectionId]: true,
      }));
    }
  };

  const handlePostSortSection = async () => {
    try {
      // Send updated sort order to the API
      const sections = listSections.map(({ id, sort_order }) => ({
        id,
        sort_order,
      }));
      await putAdminSortSectionCourses(courseId, sections);
      toast.success("Section order updated successfully");
      setIsChangedSort(false);
      handleCloseSortModal();
    } catch (error) {
      toast.error(`Failed to update section order: ${error.message}`);
    }
  };

  const handlePostSortArticle = async () => {
    try {
      if (!sortArticleSectionId) return;

      const articles =
        sectionArticles[sortArticleSectionId]?.map(({ id, sort_order }) => ({
          id,
          sort_order,
        })) || [];

      await putAdminSortArticleCourses(
        courseId,
        sortArticleSectionId,
        articles
      );
      toast.success("Article order updated successfully");

      // Remove this section from changed sort sections
      setChangedSortSections((prev) => {
        const newState = { ...prev };
        delete newState[sortArticleSectionId];
        return newState;
      });

      handleCloseSortArticleModal();
    } catch (error) {
      toast.error(`Failed to update article order: ${error.message}`);
    }
  };

  // ==================== UI INTERACTION FUNCTIONS ====================
  const handleToggleSection = (sectionId) => {
    const isCurrentlyExpanded = expandedSections[sectionId];

    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !isCurrentlyExpanded,
    }));

    // Only fetch articles if expanding and not already loaded
    if (!isCurrentlyExpanded && !sectionArticles[sectionId]) {
      fetchArticle(sectionId);
    }
  };

  // ==================== LOADING AND ERROR HANDLING ====================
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

  // ==================== MAIN RENDER ====================
  return (
    <>
      <div className="lg:max-w-screen-xl">
        {/* ==================== HEADER SECTION ==================== */}
        <div className="flex flex-column sm:flex-row flex-wrap space-y-4 sm:space-y-0 items-center justify-between pb-4">
          <p className="font-semibold text-lg">List Section</p>
          {/* action button */}
          <div className="flex gap-2">
            <div
              onClick={handleOpenModal}
              className="cursor-pointer flex items-center gap-2 bg-primary1 text-white fill-white hover:bg-primary2 focus:ring-primary5 px-4 py-2 lg:px-5 lg:py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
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
              <p>Section</p>
            </div>
            <div
              onClick={handleOpenSortModal}
              className={`${
                isChangedSort ? "block" : "hidden"
              } cursor-pointer flex items-center gap-2 bg-secondary1 text-white hover:bg-secondary2 focus:ring-secondary3 px-4 py-2 lg:px-5 lg:py-2.5 font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300`}
            >
              <p>Ubah Urutan Section</p>
            </div>
          </div>
        </div>

        {/* ==================== DRAG DROP TABLE ==================== */}
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="sections" type="SECTION">
            {(provided) => (
              <div
                className="w-full text-sm text-left rtl:text-right text-neutral3 rounded-lg overflow-hidden"
                {...provided.droppableProps}
                ref={provided.innerRef}
              >
                {/* Table Header */}
                <div className="flex flex-row text-sm text-neutral2 bg-gray-100">
                  <div className="w-8"></div>
                  <div className="w-full px-6 py-3">Name</div>
                  <div className="w-80 px-6 py-3">Action</div>
                </div>

                {/* Table Body - Sections */}
                {listSections.length > 0 ? (
                  listSections.map((section, index) => (
                    <Draggable
                      key={section.id}
                      draggableId={`section-${section.id}`}
                      index={index}
                    >
                      {(provided, snapshot) => (
                        <div
                          key={section.id}
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className={`w-full flex flex-col bg-white border rounded pl-4 ${
                            snapshot.isDragging
                              ? "shadow-lg"
                              : "hover:bg-gray-50"
                          }`}
                        >
                          {/* Section Row */}
                          <div className="flex flex-row items-center">
                            {/* Drag Handle */}
                            <div
                              className="w-8 fill-neutral3 flex flex-row items-center cursor-grab"
                              {...provided.dragHandleProps}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                height="24px"
                                viewBox="0 -960 960 960"
                                width="24px"
                                className="block mx-auto"
                              >
                                <path d="M360-160q-33 0-56.5-23.5T280-240q0-33 23.5-56.5T360-320q33 0 56.5 23.5T440-240q0 33-23.5 56.5T360-160Zm240 0q-33 0-56.5-23.5T520-240q0-33 23.5-56.5T600-320q33 0 56.5 23.5T680-240q0 33-23.5 56.5T600-160ZM360-400q-33 0-56.5-23.5T280-480q0-33 23.5-56.5T360-560q33 0 56.5 23.5T440-480q0 33-23.5 56.5T360-400Zm240 0q-33 0-56.5-23.5T520-480q0-33 23.5-56.5T600-560q33 0 56.5 23.5T680-480q0 33-23.5 56.5T600-400ZM360-640q-33 0-56.5-23.5T280-720q0-33 23.5-56.5T360-800q33 0 56.5 23.5T440-720q0 33-23.5 56.5T360-640Zm240 0q-33 0-56.5-23.5T520-720q0-33 23.5-56.5T600-800q33 0 56.5 23.5T680-720q0 33-23.5 56.5T600-640Z" />
                              </svg>
                            </div>

                            {/* Section Name */}
                            <div className="w-full px-6 py-4 flex flex-row items-center gap-2">
                              <span
                                onClick={() => handleToggleSection(section.id)}
                                className="cursor-pointer p-2 transition-transform duration-200"
                                style={{
                                  transform: expandedSections[section.id]
                                    ? "rotate(90deg)"
                                    : "rotate(0deg)",
                                }}
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="7"
                                  height="12"
                                  viewBox="0 0 7 12"
                                  fill="none"
                                >
                                  <path
                                    d="M1 1L6 6L1 11"
                                    stroke="black"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </span>
                              {section.name}
                            </div>

                            {/* Section Actions */}
                            <div className="px-6 py-4 flex gap-2">
                              <button
                                onClick={() => {
                                  setSectionId(String(section.id));
                                  handleOpenModalArticle();
                                }}
                                className="bg-green-500 hover:bg-green-600 text-white p-1 rounded-md transition-all ease-in-out duration-150 flex items-center"
                                title="Tambah Article"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  height="18"
                                  width="18"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <line x1="12" y1="5" x2="12" y2="19" />
                                  <line x1="5" y1="12" x2="19" y2="12" />
                                </svg>
                              </button>
                              <button
                                onClick={() =>
                                  handleOpenUpdateModal(
                                    section.id.toString(),
                                    section.name
                                  )
                                }
                                className="block bg-yellow2 p-1 rounded-md fill-white hover:bg-yellow1 transition-all ease-in-out duration-150"
                                title="Edit Section"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  height="18px"
                                  viewBox="0 0 24 24"
                                  width="18px"
                                >
                                  <path d="M0 0h24v24H0V0z" fill="none" />
                                  <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                                </svg>
                              </button>
                              <button
                                onClick={() =>
                                  handleOpenDeleteModal(
                                    section.id.toString(),
                                    "section"
                                  )
                                }
                                className="block bg-red2 p-1 rounded-md fill-white hover:bg-red1 transition-all ease-in-out duration-150"
                                title="Delete Section"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  height="18px"
                                  viewBox="0 0 24 24"
                                  width="18px"
                                >
                                  <path d="M0 0h24v24H0V0z" fill="none" />
                                  <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                                </svg>
                              </button>
                            </div>
                          </div>

                          {/* Articles Section - Only show if expanded */}
                          {expandedSections[section.id] && (
                            <>
                              {/* Article Sort Button */}
                              {changedSortSections[section.id] && (
                                <div className="px-10 pb-2">
                                  <button
                                    onClick={() =>
                                      handleOpenSortArticleModal(section.id)
                                    }
                                    className="cursor-pointer flex items-center gap-2 bg-secondary1 text-white hover:bg-secondary2 focus:ring-secondary3 px-3 py-1.5 text-sm font-medium rounded-lg focus:ring-4 focus:outline-none transition-all ease-in-out duration-300"
                                  >
                                    <p>Ubah Urutan Article</p>
                                  </button>
                                </div>
                              )}

                              {/* Articles Droppable */}
                              <Droppable
                                droppableId={`articles-${section.id}`}
                                type={`ARTICLE-${section.id}`}
                              >
                                {(provided) => (
                                  <div
                                    className="mb-4 mx-auto w-[92%] text-sm text-left rtl:text-right text-neutral3 rounded-lg overflow-hidden"
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                  >
                                    {sectionArticles[section.id] &&
                                    sectionArticles[section.id].length > 0 ? (
                                      sectionArticles[section.id].map(
                                        (article, index) => (
                                          <Draggable
                                            key={article.id}
                                            draggableId={`article-${section.id}-${article.id}`}
                                            index={index}
                                          >
                                            {(provided, snapshot) => (
                                              <div
                                                key={article.id}
                                                ref={provided.innerRef}
                                                {...provided.draggableProps}
                                                className={`flex flex-row items-center pl-4 border rounded bg-white border-b ${
                                                  snapshot.isDragging
                                                    ? "shadow-lg"
                                                    : "hover:bg-gray-50"
                                                }`}
                                              >
                                                {/* Article Drag Handle */}
                                                <div
                                                  className="w-6 fill-neutral3 cursor-grab"
                                                  {...provided.dragHandleProps}
                                                >
                                                  <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    height="20px"
                                                    viewBox="0 -960 960 960"
                                                    width="20px"
                                                    className="block mx-auto"
                                                  >
                                                    <path d="M360-160q-33 0-56.5-23.5T280-240q0-33 23.5-56.5T360-320q33 0 56.5 23.5T440-240q0 33-23.5 56.5T360-160Zm240 0q-33 0-56.5-23.5T520-240q0-33 23.5-56.5T600-320q33 0 56.5 23.5T680-240q0 33-23.5 56.5T600-160ZM360-400q-33 0-56.5-23.5T280-480q0-33 23.5-56.5T360-560q33 0 56.5 23.5T440-480q0 33-23.5 56.5T360-400Zm240 0q-33 0-56.5-23.5T520-480q0-33 23.5-56.5T600-560q33 0 56.5 23.5T680-480q0 33-23.5 56.5T600-400ZM360-640q-33 0-56.5-23.5T280-720q0-33 23.5-56.5T360-800q33 0 56.5 23.5T440-720q0 33-23.5 56.5T360-640Zm240 0q-33 0-56.5-23.5T520-720q0-33 23.5-56.5T600-800q33 0 56.5 23.5T680-720q0 33-23.5 56.5T600-640Z" />
                                                  </svg>
                                                </div>

                                                {/* Article Title */}
                                                <div className="w-full px-6 py-4">
                                                  {article.title}
                                                </div>

                                                {/* Article Actions */}
                                                <div className="px-6 py-4 flex gap-2">
                                                  <Link
                                                    href={`section/${section.id}/${article.id}`}
                                                    className="block bg-yellow2 p-1 rounded-md fill-white hover:bg-yellow1 transition-all ease-in-out duration-150"
                                                    title="Edit Article"
                                                  >
                                                    <svg
                                                      xmlns="http://www.w3.org/2000/svg"
                                                      height="18px"
                                                      viewBox="0 0 24 24"
                                                      width="18px"
                                                    >
                                                      <path
                                                        d="M0 0h24v24H0V0z"
                                                        fill="none"
                                                      />
                                                      <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                                                    </svg>
                                                  </Link>
                                                  <button
                                                    onClick={() =>
                                                      handleOpenDeleteModal(
                                                        article.id.toString(),
                                                        "article"
                                                      )
                                                    }
                                                    className="block bg-red2 p-1 rounded-md fill-white hover:bg-red1 transition-all ease-in-out duration-150"
                                                    title="Delete Article"
                                                  >
                                                    <svg
                                                      xmlns="http://www.w3.org/2000/svg"
                                                      height="18px"
                                                      viewBox="0 0 24 24"
                                                      width="18px"
                                                    >
                                                      <path
                                                        d="M0 0h24v24H0V0z"
                                                        fill="none"
                                                      />
                                                      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v10zM18 4h-2.5l-.71-.71c-.18-.18-.44-.29-.7-.29H9.91c-.26 0-.52.11-.7.29L8.5 4H6c-.55 0-1 .45-1 1s.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1z" />
                                                    </svg>
                                                  </button>
                                                </div>
                                              </div>
                                            )}
                                          </Draggable>
                                        )
                                      )
                                    ) : (
                                      <div className="text-center p-4 text-gray-500">
                                        Tidak ada artikel
                                      </div>
                                    )}
                                    {provided.placeholder}
                                  </div>
                                )}
                              </Droppable>
                            </>
                          )}
                        </div>
                      )}
                    </Draggable>
                  ))
                ) : (
                  <div className="text-center p-4">Tidak ada data</div>
                )}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>

      {/* Add Section */}
      <Modal
        title="Tambah Section"
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      >
        <div className="mt-4">
          <Input
            label="Judul"
            type="text"
            name="title"
            placeholder="Masukkan Judul Section"
            value={titleSection}
            required
            onChange={(e) => setTitleSection(e.target.value)}
          />
          <Button
            text="Tambah Section"
            className="w-full"
            onClick={handlePostSection}
          />
        </div>
      </Modal>

      {/* Update Section */}
      <Modal
        title="Edit Section"
        isOpen={isModalOpenUpdate}
        onClose={handleCloseUpdateModal}
      >
        <div className="mt-4">
          <Input
            label="Judul"
            type="text"
            name="name"
            placeholder="Masukkan Judul Section"
            value={titleSection}
            required
            onChange={(e) => setTitleSection(e.target.value)}
          />
          <Button
            text="Edit Section"
            className="w-full"
            onClick={handleUpdateSection}
          />
        </div>
      </Modal>

      {/* Delete Section/Article */}
      <Modal
        title={deleteType === "section" ? "Hapus Section" : "Hapus Artikel"}
        isOpen={isModalOpenDelete}
        onClose={handleCloseDeleteModal}
      >
        <div className="mt-4">
          <p className="mb-4">
            {deleteType === "section"
              ? "Apakah anda yakin ingin menghapus section ini?"
              : "Apakah anda yakin ingin menghapus artikel ini?"}
          </p>
          <Button
            text={deleteType === "section" ? "Hapus Section" : "Hapus Artikel"}
            className="w-full"
            onClick={handleDelete}
          />
        </div>
      </Modal>

      {/* Sort Section */}
      <Modal
        title="Ubah Urutan Section"
        isOpen={isModalOpenSort}
        onClose={handleCloseSortModal}
      >
        <div className="mt-4">
          <p className="mb-4">
            Apakah anda yakin ingin merubah urutan section?
          </p>
          <Button
            text="Ubah Urutan Section"
            className="w-full"
            onClick={handlePostSortSection}
          />
        </div>
      </Modal>

      {/* Add Article */}
      <Modal
        title="Tambah Article"
        isOpen={isModalArticleOpen}
        onClose={handleCloseModalArticle}
      >
        <div className="mt-4">
          <Input
            label="Judul"
            type="text"
            name="title"
            placeholder="Masukkan Judul Article"
            value={titleArticle}
            required
            onChange={(e) => setTitleArticle(e.target.value)}
          />
          <Button
            text="Tambah Article"
            className="w-full"
            onClick={handlePostArticle}
          />
        </div>
      </Modal>

      {/* Sort Article */}
      <Modal
        title="Ubah Urutan Artikel"
        isOpen={isModalOpenSortArticle}
        onClose={handleCloseSortArticleModal}
      >
        <div className="mt-4">
          <p className="mb-4">
            Apakah anda yakin ingin merubah urutan artikel?
          </p>
          <Button
            text="Ubah Urutan Artikel"
            className="w-full"
            onClick={handlePostSortArticle}
          />
        </div>
      </Modal>

      <ToastContainer />
    </>
  );
};

export default SectionKursusPage;
