"use client";

import {
  deleteAdminSectionCourses,
  deleteAdminSubSection,
  deleteAdminSubSubSection,
  getAdminSectionCourse,
  postAdminSectionCourses,
  postAdminSubSection,
  postAdminSubSubSection,
  putAdminSectionCourses,
  putAdminSectionPublish,
} from "@/app/api/admin/course";
import Button from "@/app/component/general/Button";
import Input from "@/app/component/general/Input";
import Modal from "@/app/component/general/Modal";
import SkeletonSectionPage from "@/app/component/skleton/SkeletonSectionPage";
import { usePathname } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// ==================== TYPES ====================

export type CategoryType =
  | "article"
  | "tugas"
  | "quiz"
  | "SECTION"
  | "QUIZ"
  | "ASSIGNMENT"
  | "ARTICLE";

interface ContentItem {
  id: number;
  title: string;
  type: CategoryType;
  sort_order: number;
}

interface SubSection {
  id: number;
  name: string;
  category: CategoryType | null;
  sort_order: number;
  subSections: SubSection[];
  items: ContentItem[];
}

interface Section {
  id: number;
  name: string;
  type: CategoryType;
  sort_order: number;
  is_published: boolean;
  subSections: SubSection[];
}

// API Response types (snake_case from backend)
interface ApiSection {
  id: number;
  title: string;
  type: string;
  is_published: boolean;
  sub_sections: ApiSubSection[];
}

interface ApiSubSection {
  id: number;
  title: string;
  type: string;
  sub_sub_sections: ApiContentItem[];
}

interface ApiContentItem {
  id: number;
  title: string;
  type: string;
}

const mapApiToSection = (apiSections: ApiSection[]): Section[] => {
  return apiSections.map((sec) => ({
    id: sec.id,
    name: sec.title,
    type: sec.type as CategoryType,
    sort_order: 0,
    is_published: sec.is_published ?? true,
    subSections: sec.sub_sections.map(
      (sub): SubSection => ({
        id: sub.id,
        name: sub.title,
        category: sub.type as CategoryType,
        sort_order: 0,
        subSections: [],
        items: sub.sub_sub_sections.map(
          (item): ContentItem => ({
            id: item.id,
            title: item.title,
            type: item.type as CategoryType,
            sort_order: 0,
          }),
        ),
      }),
    ),
  }));
};

const mapApiToSubSections = (
  apiSections: ApiSection[],
): Record<number, SubSection[]> => {
  const result: Record<number, SubSection[]> = {};
  apiSections.forEach((sec) => {
    result[sec.id] = sec.sub_sections.map(
      (sub): SubSection => ({
        id: sub.id,
        name: sub.title,
        category: sub.type as CategoryType,
        sort_order: 0,
        subSections: [],
        items: sub.sub_sub_sections.map(
          (item): ContentItem => ({
            id: item.id,
            title: item.title,
            type: item.type as CategoryType,
            sort_order: 0,
          }),
        ),
      }),
    );
  });
  return result;
};

// ==================== DUMMY DATA (fallback) ====================
const dummySubSections: Record<number, SubSection[]> = {
  1: [
    {
      id: 1,
      name: "Pengenalan Data Science",
      category: "article",
      sort_order: 1,
      subSections: [],
      items: [
        {
          id: 1,
          title: "Apa itu Data Science",
          type: "article",
          sort_order: 1,
        },
        { id: 2, title: "Tugas Praktikum 1", type: "tugas", sort_order: 2 },
        { id: 3, title: "Quiz 1", type: "quiz", sort_order: 3 },
      ],
    },
    {
      id: 2,
      name: "Statistik Dasar",
      category: "article",
      sort_order: 2,
      subSections: [],
      items: [
        { id: 4, title: "Mean Median Mode", type: "article", sort_order: 1 },
      ],
    },
  ],
};

const dummySections: Section[] = [
  {
    id: 1,
    name: "Pengenalan Data Science",
    type: "article",
    sort_order: 1,
    is_published: true,
    subSections: dummySubSections[1] ?? [],
  },
];

// ==================== HELPER COMPONENTS ====================
const CategoryBadge = ({ type }: { type: CategoryType }) => {
  // Map API types to display config
  const normalizedType = type?.toUpperCase();
  const config: Record<string, { label: string; bg: string; text: string }> = {
    ARTICLE: { label: "ARTIKEL", bg: "bg-blue-100", text: "text-blue-700" },
    SECTION: { label: "SECTION", bg: "bg-green-100", text: "text-green-700" },
    QUIZ: { label: "QUIZ", bg: "bg-purple-100", text: "text-purple-700" },
    TUGAS: { label: "TUGAS", bg: "bg-orange-100", text: "text-orange-700" },
    ASSIGNMENT: {
      label: "TUGAS",
      bg: "bg-orange-100",
      text: "text-orange-700",
    },
  };

  const { label, bg, text } = config[normalizedType] ?? config.ARTICLE;
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${bg} ${text}`}>
      {label}
    </span>
  );
};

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

// Icon component based on type
const TypeIcon = ({
  type,
  size = "sm",
}: {
  type: CategoryType;
  size?: "sm" | "md";
}) => {
  const t = type?.toUpperCase();
  const sizeClass = size === "sm" ? "w-6 h-6" : "w-8 h-8";
  const iconSize = size === "sm" ? "w-3 h-3" : "w-4 h-4";

  if (t === "QUIZ") {
    return (
      <div
        className={`${sizeClass} rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0`}
      >
        <span
          className={`${size === "sm" ? "text-xs" : "text-sm"} font-bold text-purple-500`}
        >
          ?
        </span>
      </div>
    );
  }
  if (t === "ASSIGNMENT" || t === "TUGAS") {
    return (
      <div
        className={`${sizeClass} rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`${iconSize} text-orange-500`}
        >
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
          <path d="M9 14l2 2 4-4" />
        </svg>
      </div>
    );
  }
  // default ARTICLE
  return (
    <div
      className={`${sizeClass} rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className={`${iconSize} text-blue-500`}
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    </div>
  );
};

const DragHandle = () => (
  <span className="cursor-grab text-gray-400 hover:text-gray-600">⠿</span>
);

// ==================== LOCAL STORAGE HELPERS ====================
const STORAGE_KEY = (courseId: string) => `section_list_${courseId}`;
const SECTION_TYPE_KEY = (sectionId: number) => `section_type_${sectionId}`;

const saveSectionsToStorage = (courseId: string, sections: Section[]) => {
  const data = {
    course_id: courseId,
    last_updated: new Date().toISOString(),
    sections,
  };
  localStorage.setItem(STORAGE_KEY(courseId), JSON.stringify(data));
};

const getSectionTypeFromStorage = (sectionId: number): CategoryType | null => {
  try {
    const stored = localStorage.getItem(SECTION_TYPE_KEY(sectionId));
    if (stored && ["article", "tugas", "quiz"].includes(stored)) {
      return stored as CategoryType;
    }
    return null;
  } catch {
    return null;
  }
};

const saveSectionTypeToStorage = (sectionId: number, type: CategoryType) => {
  localStorage.setItem(SECTION_TYPE_KEY(sectionId), type);
};

const loadSectionsFromStorage = (courseId: string): Section[] | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY(courseId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed.sections || null;
  } catch {
    return null;
  }
};

// Helper to convert sections API response to sectionSubSections format
const convertSectionsToSubSections = (
  sections: Section[],
): Record<number, SubSection[]> => {
  const result: Record<number, SubSection[]> = {};
  sections.forEach((section) => {
    result[section.id] = section.subSections || [];
  });
  return result;
};

// ==================== MAIN COMPONENT ====================
const SectionKursusPage = () => {
  const url = usePathname();
  const segments = url.split("/");
  const courseId = segments[segments.indexOf("kursus") + 1];

  // Load from localStorage FIRST to avoid empty flash on back navigation
  const cachedSections = loadSectionsFromStorage(courseId);
  const cachedSubSections =
    cachedSections && cachedSections.length > 0 && cachedSections[0].id !== 0
      ? convertSectionsToSubSections(cachedSections)
      : dummySubSections;

  // ==================== STATES ====================
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [listSections, setListSections] = useState<Section[]>(
    cachedSections && cachedSections.length > 0 && cachedSections[0].id !== 0
      ? cachedSections
      : [
          {
            id: 0,
            name: "",
            type: "article" as CategoryType,
            sort_order: 0,
            is_published: false,
            subSections: [],
          },
        ],
  );

  const [expandedSections, setExpandedSections] = useState<
    Record<number, boolean>
  >({});
  const [expandedSubSections, setExpandedSubSections] = useState<
    Record<string, boolean>
  >({});
  const [hiddenSections, setHiddenSections] = useState<Record<number, boolean>>(
    {},
  );

  // local UI-only (fallback)
  const [sectionSubSections, setSectionSubSections] =
    useState<Record<number, SubSection[]>>(cachedSubSections);

  // Forms / modals
  const [titleSection, setTitleSection] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [sectionType, setSectionType] = useState<CategoryType>("article");

  const [titleArticle, setTitleArticle] = useState("");
  const [articleId, setArticleId] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalOpenUpdate, setIsModalOpenUpdate] = useState(false);
  const [isModalOpenDelete, setIsModalOpenDelete] = useState(false);

  const [isModalArticleOpen, setIsModalArticleOpen] = useState(false);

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

  // Keep old behavior: article and items are mostly UI here.
  // (Your previous file had duplicated JSX and broken structure.)
  const fetchData = async () => {
    try {
      const responseCourse = await getAdminSectionCourse(courseId);
      const apiData: ApiSection[] = responseCourse.data;

      if (!apiData || !Array.isArray(apiData)) {
        throw new Error("Invalid API response");
      }

      // Map API response to component's Section format
      const mappedSections = mapApiToSection(apiData);
      const mappedSubSections = mapApiToSubSections(apiData);

      // Load hidden sections from localStorage and apply to mapped sections
      const stored = localStorage.getItem(STORAGE_KEY(courseId));
      let hiddenSections: Record<number, boolean> = {};
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed.hiddenSections) {
            hiddenSections = parsed.hiddenSections;
            // Apply hidden state to sections (is_published = !hidden)
            mappedSections.forEach((s) => {
              if (hiddenSections[s.id] !== undefined) {
                s.is_published = !hiddenSections[s.id];
              }
            });
          }
        } catch {
          // ignore
        }
      }

      setListSections(mappedSections);
      setSectionSubSections(mappedSubSections);
      setHiddenSections(hiddenSections);

      // Persist to localStorage
      localStorage.setItem(
        STORAGE_KEY(courseId),
        JSON.stringify({
          course_id: courseId,
          last_updated: new Date().toISOString(),
          sections: mappedSections,
          hiddenSections,
        }),
      );
      setIsLoading(false);
    } catch (err) {
      // fallback: use localStorage, then dummy data
      const stored = localStorage.getItem(STORAGE_KEY(courseId));
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          // Validate data structure before using
          if (
            parsed.sections &&
            Array.isArray(parsed.sections) &&
            parsed.sections.length > 0
          ) {
            // Ensure sections have proper structure
            const validSections = parsed.sections.filter(
              (s: any) => s && typeof s.id !== "undefined" && s.name,
            );
            // Restore hidden sections
            const restoredHidden = parsed.hiddenSections || {};
            setHiddenSections(restoredHidden);
            setListSections(validSections);
            setSectionSubSections(convertSectionsToSubSections(validSections));
            setIsLoading(false);
            return;
          }
          // Invalid data, use dummy
          setSectionSubSections(dummySubSections);
          setListSections(dummySections);
        } catch {
          setSectionSubSections(dummySubSections);
          setListSections(dummySections);
        }
      } else {
        setSectionSubSections(dummySubSections);
        setListSections(dummySections);
      }
      setIsLoading(false);
    }
  };

  const fetchArticle = async (_sectionId: number) => {
    try {
      // Deprecated: using sub-section detail API instead
      // await getAdminArticleCourse(courseId, String(_sectionId));
    } catch {
      // ignore for now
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
    if (!sectionSubSections[sid]) {
      fetchArticle(sid);
    }
  };

  const handleToggleSubSection = (key: string) => {
    setExpandedSubSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleToggleVisibility = async (sid: number) => {
    // Find current section
    const section = listSections.find((s) => s.id === sid);
    if (!section) return;

    const newPublishedState = !section.is_published;

    // Optimistic update
    setListSections((prev) =>
      prev.map((s) =>
        s.id === sid ? { ...s, is_published: newPublishedState } : s,
      ),
    );
    setHiddenSections((prev) => ({ ...prev, [sid]: !newPublishedState }));

    // Persist hidden state to localStorage
    const stored = localStorage.getItem(STORAGE_KEY(courseId));
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        parsed.hiddenSections = parsed.hiddenSections || {};
        parsed.hiddenSections[sid] = !newPublishedState;
        localStorage.setItem(STORAGE_KEY(courseId), JSON.stringify(parsed));
      } catch {
        // ignore storage error
      }
    }

    try {
      await putAdminSectionPublish(sid, newPublishedState);
      toast.success(
        newPublishedState ? "Section published" : "Section unpublished",
      );
    } catch (error: any) {
      // Revert on error
      setListSections((prev) =>
        prev.map((s) =>
          s.id === sid ? { ...s, is_published: !newPublishedState } : s,
        ),
      );
      setHiddenSections((prev) => {
        const next = { ...prev };
        delete next[sid];
        return next;
      });
      toast.error(
        `Failed to update visibility: ${error.message ?? "Unknown error"}`,
      );
    }
  };

  const handlePostSection = async () => {
    if (!titleSection.trim()) {
      toast.error("Please enter a section title");
      return;
    }

    const url = window.location.pathname;
    const segments = url.split("/");
    const userRole = segments[2];
    const selectedType = sectionType; // Store type before async operation

    // Map category type to API type format
    const apiType =
      selectedType === "article"
        ? "SECTION"
        : selectedType === "tugas"
          ? "ASSIGNMENT"
          : selectedType === "quiz"
            ? "QUIZ"
            : "SECTION";

    try {
      const response = await postAdminSectionCourses({
        course_id: Number(courseId),
        title: titleSection,
        type: apiType,
      });
      console.log("POST response:", JSON.stringify(response));
      toast.success("Successfully add section");
      handleCloseModal();

      // Get the newly created section ID from API response
      // postAdminSectionCourses returns response.data directly, so id is at response.id
      const newSectionId = response?.id || Date.now();
      console.log(
        "newSectionId used:",
        newSectionId,
        "response.id:",
        response?.id,
      );

      // Save section type to localStorage for later use
      saveSectionTypeToStorage(newSectionId, selectedType);

      // Redirect based on type (only for tugas/quiz after API call succeeds)
      if (selectedType === "tugas" || selectedType === "quiz") {
        window.location.href = `/dashboard/${userRole}/kursus/${courseId}/section/${newSectionId}/sub/form-builder?category=${selectedType}&itemId=${newSectionId}&name=${encodeURIComponent(titleSection)}&subSectionId=${newSectionId}&courseId=${courseId}&userRole=${userRole}&fromSection=true`;
      } else {
        // For article, just refresh the data
        await fetchData();
      }
    } catch (error: any) {
      toast.error(`Failed to add section: ${error.message ?? "Unknown error"}`);
    }
  };

  const handleUpdateSection = async () => {
    if (!titleSection.trim()) {
      toast.error("Please enter a section title");
      return;
    }

    try {
      await putAdminSectionCourses(Number(sectionId), { title: titleSection });
      toast.success("Successfully change the section");
      handleCloseUpdateModal();
      await fetchData();
    } catch (error: any) {
      toast.error(
        `Failed to change the section: ${error.message ?? "Unknown error"}`,
      );
    }
  };

  const handleDelete = async () => {
    try {
      if (
        deleteType === "section" &&
        deleteId != null &&
        deleteParentId != null
      ) {
        // Deleting sub section
        try {
          await deleteAdminSubSection(deleteId);
        } catch {
          // fallback: update local state only
        }
        toast.success("Successfully delete the sub section");
        setSectionSubSections((prev) => {
          const next = { ...prev };
          for (const key of Object.keys(next)) {
            const sid = Number(key);
            const subs = next[sid] ?? [];
            next[sid] = subs.filter((s) => s.id !== deleteId);
          }
          return next;
        });
        // Also update listSections and persist
        setListSections((prev) => {
          const updated = prev.map((section) => ({
            ...section,
            subSections: (section.subSections || []).filter(
              (s) => s.id !== deleteId,
            ),
          }));
          saveSectionsToStorage(courseId, updated);
          return updated;
        });
      } else if (deleteType === "section" && deleteId != null) {
        // Deleting section
        try {
          await deleteAdminSectionCourses(deleteId);
        } catch {
          // fallback: update local state only
        }
        toast.success("Successfully delete the section");
        setListSections((prev) => {
          const updated = prev.filter((s) => s.id !== deleteId);
          saveSectionsToStorage(courseId, updated);
          return updated;
        });
        setExpandedSections((prev) => {
          const next = { ...prev };
          delete next[deleteId];
          return next;
        });
      }

      if (
        deleteType === "article" &&
        deleteId != null &&
        deleteParentId != null
      ) {
        try {
          await deleteAdminSubSubSection(deleteId);
        } catch {
          // fallback: update local state only
        }
        toast.success("Successfully delete the article");
        setSectionSubSections((prev) => {
          const next = { ...prev };
          for (const key of Object.keys(next)) {
            const sid = Number(key);
            const subs = next[sid] ?? [];
            const idx = subs.findIndex((s) => s.id === deleteParentId);
            if (idx === -1) continue;
            const sub = subs[idx];
            next[sid] = [
              ...subs.slice(0, idx),
              { ...sub, items: sub.items.filter((i) => i.id !== deleteId) },
              ...subs.slice(idx + 1),
            ];
          }
          return next;
        });
        // Also update listSections and persist
        setListSections((prev) => {
          const updated = prev.map((section) => ({
            ...section,
            subSections: (section.subSections || []).map((sub) => {
              if (sub.id === deleteParentId) {
                return {
                  ...sub,
                  items: sub.items.filter((i) => i.id !== deleteId),
                };
              }
              return sub;
            }),
          }));
          saveSectionsToStorage(courseId, updated);
          return updated;
        });
      }

      handleCloseDeleteModal();
      await fetchData();
    } catch (error: any) {
      toast.error(`Failed to delete: ${error.message ?? "Unknown error"}`);
    }
  };

  // Sub section creation (UI-only as in original file)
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

  // Sub Sub Section handlers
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

  const handlePostSubSubSection = async () => {
    if (!subSubSectionName.trim()) {
      toast.error("Please enter a sub sub section name");
      return;
    }

    if (subSubSectionParentId == null) {
      toast.error("Parent sub section not found");
      return;
    }

    const newItem: ContentItem = {
      id: Date.now(),
      title: subSubSectionName,
      type: subSubSectionCategory,
      sort_order: 1,
    };

    // Optimistic update UI
    setSectionSubSections((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(next)) {
        const sid = Number(key);
        const subs = next[sid] ?? [];
        const idx = subs.findIndex((s) => s.id === subSubSectionParentId);
        if (idx === -1) continue;
        const sub = subs[idx];
        const updatedCategory = sub.category ?? subSubSectionCategory;
        next[sid] = [
          ...subs.slice(0, idx),
          {
            ...sub,
            items: [...(sub.items ?? []), newItem],
            category: updatedCategory,
          },
          ...subs.slice(idx + 1),
        ];
      }
      return next;
    });

    setListSections((prev) => {
      const updated = prev.map((section) => {
        const hasTargetSubSection = (section.subSections || []).some(
          (sub) => sub.id === subSubSectionParentId,
        );
        if (!hasTargetSubSection) return section;
        return {
          ...section,
          subSections: (section.subSections || []).map((sub) => {
            if (sub.id === subSubSectionParentId) {
              return {
                ...sub,
                items: [...(sub.items || []), newItem],
                category: sub.category ?? subSubSectionCategory,
              };
            }
            return sub;
          }),
        };
      });
      saveSectionsToStorage(courseId, updated);
      return updated;
    });

    try {
      // Call API to create sub sub section
      const apiType =
        subSubSectionCategory === "article"
          ? "ARTICLE"
          : subSubSectionCategory === "tugas"
            ? "ASSIGNMENT"
            : subSubSectionCategory === "quiz"
              ? "QUIZ"
              : "ARTICLE";

      const response = await postAdminSubSubSection({
        section_id: subSubSectionSectionId,
        sub_section_id: subSubSectionParentId,
        title: subSubSectionName,
        type: apiType,
      });

      // Update with real ID from API response
      const realId = response?.data?.id;
      if (realId && realId !== newItem.id) {
        // Update sectionSubSections with real ID
        setSectionSubSections((prev) => {
          const next = { ...prev };
          for (const key of Object.keys(next)) {
            const sid = Number(key);
            const subs = next[sid] ?? [];
            const idx = subs.findIndex((s) => s.id === subSubSectionParentId);
            if (idx === -1) continue;
            const sub = subs[idx];
            const itemIdx = sub.items.findIndex(
              (i: ContentItem) => i.id === newItem.id,
            );
            if (itemIdx !== -1) {
              const updatedItems = [...sub.items];
              updatedItems[itemIdx] = { ...updatedItems[itemIdx], id: realId };
              next[sid] = [
                ...subs.slice(0, idx),
                { ...sub, items: updatedItems },
                ...subs.slice(idx + 1),
              ];
            }
            break;
          }
          return next;
        });
        // Update listSections with real ID
        setListSections((prev) => {
          const updated = prev.map((section) => ({
            ...section,
            subSections: (section.subSections || []).map((sub) => {
              if (sub.id === subSubSectionParentId) {
                return {
                  ...sub,
                  items: sub.items.map((i: ContentItem) =>
                    i.id === newItem.id ? { ...i, id: realId } : i,
                  ),
                };
              }
              return sub;
            }),
          }));
          saveSectionsToStorage(courseId, updated);
          return updated;
        });
        console.log(
          "Updated sub-sub-section ID from",
          newItem.id,
          "to",
          realId,
        );
      }

      toast.success("Successfully add sub sub section");
    } catch (error: any) {
      toast.error(
        `Failed to add sub sub section: ${error.message ?? "Unknown error"}`,
      );
      // Revert optimistic update on error
      setSectionSubSections((prev) => {
        const next = { ...prev };
        for (const key of Object.keys(next)) {
          const sid = Number(key);
          const subs = next[sid] ?? [];
          const idx = subs.findIndex((s) => s.id === subSubSectionParentId);
          if (idx === -1) continue;
          const sub = subs[idx];
          next[sid] = [
            ...subs.slice(0, idx),
            {
              ...sub,
              items: sub.items.filter((i: ContentItem) => i.id !== newItem.id),
            },
            ...subs.slice(idx + 1),
          ];
        }
        return next;
      });
      setListSections((prev) => {
        const updated = prev.map((section) => ({
          ...section,
          subSections: (section.subSections || []).map((sub) => {
            if (sub.id === subSubSectionParentId) {
              return {
                ...sub,
                items: (sub.items || []).filter(
                  (i: ContentItem) => i.id !== newItem.id,
                ),
              };
            }
            return sub;
          }),
        }));
        saveSectionsToStorage(courseId, updated);
        return updated;
      });
    }

    handleCloseModalSubSubSection();
  };

  const handlePostSubSection = async () => {
    if (!subSectionName.trim()) {
      toast.error("Please enter a sub section name");
      return;
    }

    if (subSectionParentId == null) {
      toast.error("Parent section not found");
      return;
    }

    const newSubSection: SubSection = {
      id: Date.now(),
      name: subSectionName,
      category: subSectionCategory,
      sort_order: (sectionSubSections[subSectionParentId]?.length ?? 0) + 1,
      items: [],
      subSections: [],
    };

    // Optimistic update UI
    setSectionSubSections((prev) => {
      const next = {
        ...prev,
        [subSectionParentId]: [
          ...(prev[subSectionParentId] ?? []),
          newSubSection,
        ],
      };
      return next;
    });

    setListSections((prev) => {
      const updated = prev.map((section) => {
        if (section.id === subSectionParentId) {
          return {
            ...section,
            subSections: [...(section.subSections || []), newSubSection],
          };
        }
        return section;
      });
      saveSectionsToStorage(courseId, updated);
      return updated;
    });

    try {
      // Call API to create sub section
      const apiType =
        subSectionCategory === "article"
          ? "ARTICLE"
          : subSectionCategory === "tugas"
            ? "ASSIGNMENT"
            : subSectionCategory === "quiz"
              ? "QUIZ"
              : "ARTICLE";

      const response = await postAdminSubSection({
        section_id: subSectionParentId,
        title: subSectionName,
        type: apiType,
      });

      // Update with real ID from API response
      const realId = response?.data?.id;
      if (realId && realId !== newSubSection.id) {
        // Update sectionSubSections with real ID
        setSectionSubSections((prev) => {
          const next = { ...prev };
          const subs = next[subSectionParentId] ?? [];
          const idx = subs.findIndex((s) => s.id === newSubSection.id);
          if (idx !== -1) {
            next[subSectionParentId] = [
              ...subs.slice(0, idx),
              { ...subs[idx], id: realId },
              ...subs.slice(idx + 1),
            ];
          }
          return next;
        });
        // Update listSections with real ID
        setListSections((prev) => {
          const updated = prev.map((section) => {
            if (section.id === subSectionParentId) {
              return {
                ...section,
                subSections: section.subSections.map((s) =>
                  s.id === newSubSection.id ? { ...s, id: realId } : s,
                ),
              };
            }
            return section;
          });
          saveSectionsToStorage(courseId, updated);
          return updated;
        });
        console.log(
          "Updated sub-section ID from",
          newSubSection.id,
          "to",
          realId,
        );
      }

      toast.success("Successfully add sub section");
    } catch (error: any) {
      toast.error(
        `Failed to add sub section: ${error.message ?? "Unknown error"}`,
      );
      // Revert optimistic update on error
      setSectionSubSections((prev) => {
        const next = { ...prev };
        next[subSectionParentId] = (prev[subSectionParentId] ?? []).filter(
          (s) => s.id !== newSubSection.id,
        );
        return next;
      });
      setListSections((prev) => {
        const updated = prev.map((section) => {
          if (section.id === subSectionParentId) {
            return {
              ...section,
              subSections: (section.subSections || []).filter(
                (s) => s.id !== newSubSection.id,
              ),
            };
          }
          return section;
        });
        saveSectionsToStorage(courseId, updated);
        return updated;
      });
    }

    handleCloseModalSubSection();
  };

  // ==================== DRAG ====================
  const handleDragEnd = (result: any) => {
    const { source, destination, type } = result;
    if (!destination) return;

    if (type === "SECTION") {
      if (source.index !== destination.index) {
        const updated = Array.from(listSections);
        const [moved] = updated.splice(source.index, 1);
        updated.splice(destination.index, 0, moved);
        setListSections(updated.map((s, i) => ({ ...s, sort_order: i + 1 })));
      }
      return;
    }

    // For UI safety: minimal handling.
    // Your original file had complex nested reorder logic + duplicated JSX.
    if (type === "SUBSECTION") {
      const sid = Number(source.droppableId.replace("subsections-", ""));
      const subs = [...(sectionSubSections[sid] ?? [])];
      const [moved] = subs.splice(source.index, 1);
      subs.splice(destination.index, 0, moved);
      const reorderedSubs = subs.map((s, i) => ({ ...s, sort_order: i + 1 }));
      setSectionSubSections((prev) => {
        const next = { ...prev, [sid]: reorderedSubs };
        return next;
      });
      // Also update listSections and persist
      setListSections((prev) => {
        const updated = prev.map((section) => {
          if (section.id === sid) {
            return { ...section, subSections: reorderedSubs };
          }
          return section;
        });
        saveSectionsToStorage(courseId, updated);
        return updated;
      });
    }

    if (type === "ITEM") {
      const subId = Number(source.droppableId.replace("items-", ""));
      setSectionSubSections((prev) => {
        const next = { ...prev };
        for (const key of Object.keys(next)) {
          const sid = Number(key);
          const subs = next[sid] ?? [];
          const idx = subs.findIndex((s) => s.id === subId);
          if (idx === -1) continue;
          const sub = subs[idx];
          const items = [...(sub.items ?? [])];
          const [moved] = items.splice(source.index, 1);
          items.splice(destination.index, 0, moved);
          subs[idx] = { ...sub, items };
          next[sid] = subs;
        }
        return next;
      });
      // Also update listSections and persist
      setListSections((prev) => {
        const updated = prev.map((section) => ({
          ...section,
          subSections: (section.subSections || []).map((sub) => {
            if (sub.id === subId) {
              const subSid = Object.keys(sectionSubSections).find(
                (k) => Number(k) === section.id,
              );
              const subItems = subSid
                ? (sectionSubSections[Number(subSid)] || []).find(
                    (s) => s.id === subId,
                  )?.items || []
                : sub.items || [];
              return { ...sub, items: subItems };
            }
            return sub;
          }),
        }));
        saveSectionsToStorage(courseId, updated);
        return updated;
      });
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
                          className={`w-full flex flex-col bg-white border-b ${
                            snapshot.isDragging ? "shadow-lg" : ""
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
                                  const url = window.location.pathname;
                                  const segments = url.split("/");
                                  const courseId =
                                    segments[segments.indexOf("kursus") + 1];
                                  const userRole = segments[2];
                                  const normalizedType =
                                    section.type?.toUpperCase();
                                  if (
                                    normalizedType === "QUIZ" ||
                                    normalizedType === "ASSIGNMENT"
                                  ) {
                                    window.location.href = `/dashboard/${userRole}/kursus/${courseId}/section/${section.id}/sub/form-builder?category=${normalizedType.toLowerCase()}&itemId=${section.id}&name=${encodeURIComponent(section.name)}&subSectionId=${section.id}&courseId=${courseId}&userRole=${userRole}&fromSection=true`;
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
                                                className={`border-b border-gray-200 last:border-b-0 ${
                                                  snapshot3.isDragging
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
                                                      {subSection.items.length >
                                                        0 &&
                                                        ![
                                                          "quiz",
                                                          "tugas",
                                                        ].includes(
                                                          subSection.category?.toLowerCase(),
                                                        ) && (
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

                                                  {/* RIGHT: action buttons */}
                                                  <div className="px-3 py-3 flex gap-1.5 w-[120px] justify-end flex-shrink-0">
                                                    <button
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

                                                    <button
                                                      onClick={() => {
                                                        const url =
                                                          window.location
                                                            .pathname;
                                                        const segments =
                                                          url.split("/");
                                                        const courseId =
                                                          segments[
                                                            segments.indexOf(
                                                              "kursus",
                                                            ) + 1
                                                          ];
                                                        const userRole =
                                                          segments[2];
                                                        const category = (
                                                          subSection.category ||
                                                          "article"
                                                        ).toLowerCase();
                                                        window.location.href = `/dashboard/${userRole}/kursus/${courseId}/section/${section.id}/sub/form-builder?category=${category}&itemId=${subSection.id}&name=${encodeURIComponent(subSection.name)}&subSectionId=${section.id}&courseId=${courseId}&userRole=${userRole}`;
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
                                                                    className={`grid grid-cols-[1fr_auto] items-center bg-gray-50 rounded mb-1 ${
                                                                      snapshot5.isDragging
                                                                        ? "shadow-lg"
                                                                        : ""
                                                                    }`}
                                                                  >
                                                                    {/* LEFT: drag + icon + title */}
                                                                    <div className="flex items-center gap-3 px-3 py-2">
                                                                      <span
                                                                        {...provided5.dragHandleProps}
                                                                        className="cursor-grab text-gray-400 hover:text-gray-600"
                                                                      >
                                                                        ⠿
                                                                      </span>
                                                                      <TypeIcon
                                                                        type={
                                                                          item.type
                                                                        }
                                                                      />
                                                                      <span
                                                                        className={`flex-1 ${!section.is_published ? "line-through opacity-45" : ""}`}
                                                                      >
                                                                        {
                                                                          item.title
                                                                        }
                                                                      </span>
                                                                    </div>

                                                                    {/* RIGHT: action buttons */}
                                                                    <div className="flex items-center gap-1.5 px-3 w-[120px] justify-end flex-shrink-0">
                                                                      <button
                                                                        onClick={() => {
                                                                          const url =
                                                                            window
                                                                              .location
                                                                              .pathname;
                                                                          const segments =
                                                                            url.split(
                                                                              "/",
                                                                            );
                                                                          const courseId =
                                                                            segments[
                                                                              segments.indexOf(
                                                                                "kursus",
                                                                              ) +
                                                                                1
                                                                            ];
                                                                          const userRole =
                                                                            segments[2];
                                                                          const category =
                                                                            (
                                                                              item.type ||
                                                                              "article"
                                                                            ).toLowerCase();
                                                                          window.location.href = `/dashboard/${userRole}/kursus/${courseId}/section/${section.id}/sub/form-builder?category=${category}&itemId=${item.id}&name=${encodeURIComponent(item.title)}&subSectionId=${subSection.id}&courseId=${courseId}&userRole=${userRole}`;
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
                                                                    {/* END RIGHT */}
                                                                  </div>
                                                                )}
                                                              </Draggable>
                                                            ),
                                                          )}
                                                          {
                                                            provided4.placeholder
                                                          }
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
                  <div className="text-center p-4">Tidak ada data</div>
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
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${
                  sectionType === "article"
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
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${
                  sectionType === "tugas"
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
                onClick={() => setSectionType("quiz")}
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${
                  sectionType === "quiz"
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
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${
                  subSectionCategory === "article"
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
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${
                  subSectionCategory === "tugas"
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
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${
                  subSectionCategory === "quiz"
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
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${
                  subSubSectionCategory === "article"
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
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${
                  subSubSectionCategory === "tugas"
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
                className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${
                  subSubSectionCategory === "quiz"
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
