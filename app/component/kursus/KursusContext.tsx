"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { useSearchParams, usePathname } from "next/navigation";
import Cookies from "js-cookie";
import { getStudentClassroomsV2 } from "@/app/api/student/dashboard";
import { getClassroomDetail3 } from "@/app/api/student/course";
import { getStudentClassroomsHistoryV3 } from "@/app/api/student/course";

interface SubSubSection {
  id: number;
  title: string;
  sort_order: number;
  completed?: boolean;
  type?: string;
}

interface SubSection {
  id: number;
  title: string;
  sort_order: number;
  completed: boolean;
  type?: string;
  sub_sub_sections?: SubSubSection[];
}

interface Section {
  id: number;
  name: string;
  type?: string;
  sort_order: number;
  is_published?: boolean;
  passing_grade?: number | null;
  configuration?: any;
  sub_sections: SubSection[];
}

interface CurrentArticle {
  id: number;
  title: string;
  type?: string;
  urlType?: "sub-section" | "sub-sub-section" | "quiz" | "assignment";
  prev?: { id: number; name: string; type?: string; routeType?: string } | null;
  next?: { id: number; name: string; type?: string; routeType?: string } | null;
}

export interface FlattenedLesson {
  id: number;
  title: string;
  type: "ARTICLE" | "QUIZ" | "ASSIGNMENT" | "VIDEO";
  urlType: "sub-section" | "sub-sub-section" | "quiz" | "assignment";
  sectionId: number;
  sectionIndex: number;
  sectionName: string;
  completed: boolean;
  active: boolean;
}

interface KursusContextType {
  courseId: string;
  sections: Section[];
  courseTitle: string;
  courseCategory: string;
  courseProgress: number;
  completedItems: string[];
  currentArticle: CurrentArticle | null;
  setCurrentArticle: (article: CurrentArticle | null) => void;
  addCompletedItem: (itemId: number, itemLevel: "section" | "sub_section" | "sub_sub_section") => void;
  isSidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  isVionaCollapsed: boolean;
  setVionaCollapsed: (collapsed: boolean) => void;
  toggleViona: () => void;
  isClassExpired: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  flattenedLessons: FlattenedLesson[];
  completedBabCount: number;
  totalBabCount: number;
}

const KursusContext = createContext<KursusContextType | null>(null);

export function useKursusContext() {
  const context = useContext(KursusContext);
  if (!context) throw new Error("useKursusContext must be used within KursusProvider");
  return context;
}

export function KursusProvider({
  children,
  courseId,
  initialSections = [],
  initialTitle = "",
  initialCategory = "Web Developer",
  initialProgress = 0,
  initialCompletedItems = [],
  isClassExpired: initialIsClassExpired = false,

}: {
  children: ReactNode;
  courseId: string;
  initialSections?: Section[];
  initialTitle?: string;
  initialCategory?: string;
  initialProgress?: number;
  initialCompletedItems?: string[];
  isClassExpired?: boolean;
}) {
  const [courseTitle] = useState(initialTitle);
  const [courseCategory] = useState(initialCategory || "Web Developer");
  const [completedItems, setCompletedItems] = useState<string[]>(initialCompletedItems);
  const [currentArticle, setCurrentArticle] = useState<CurrentArticle | null>(null);
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isVionaCollapsed, setVionaCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchParams = useSearchParams();
  const pathIdFromUrl = searchParams.get("path_id");
  const [isClassExpired, setIsClassExpired] = useState(initialIsClassExpired);

  const pathname = usePathname();
  const pathParts = pathname ? pathname.split("/") : [];
  const currentUrlType = pathParts[3] || "";
  const currentUrlId = Number(pathParts[4]) || 0;

  // Compute progress dynamically from completedItems so it updates without a page refresh
  const courseProgress = (() => {
    // Collect all trackable leaf-item keys from sections (namespaced by level to avoid cross-level id collisions)
    const allItemKeys: string[] = [];
    for (const section of initialSections) {
      if (section.type?.toUpperCase() === "QUIZ" || section.type?.toUpperCase() === "ASSIGNMENT") {
        allItemKeys.push(`section:${section.id}`);
      } else {
        for (const sub of section.sub_sections) {
          const subSubs = sub.sub_sub_sections ?? [];
          if (subSubs.length > 0) {
            subSubs.forEach((ss) => allItemKeys.push(`sub_sub_section:${ss.id}`));
          } else {
            allItemKeys.push(`sub_section:${sub.id}`);
          }
        }
      }
    }
    if (allItemKeys.length === 0) return initialProgress;
    const done = allItemKeys.filter((key) => completedItems.includes(key)).length;
    return Math.round((done / allItemKeys.length) * 100);
  })();

  // Flatten all navigable lessons for navigation, status lists, and search
  const flattenedLessons: FlattenedLesson[] = (() => {
    const list: FlattenedLesson[] = [];
    const sortedSections = [...initialSections].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    sortedSections.forEach((section, sIdx) => {
      const isQuiz = section.type?.toUpperCase() === "QUIZ";
      const isAssignment = section.type?.toUpperCase() === "ASSIGNMENT";
      if (isQuiz || isAssignment) {
        const secUrlType = isQuiz ? "quiz" : "assignment";
        const isSecActive =
          currentUrlId && currentUrlType
            ? section.id === currentUrlId && currentUrlType === secUrlType
            : currentArticle?.id === section.id &&
              (currentArticle?.type === (isQuiz ? "QUIZ" : "ASSIGNMENT") || currentArticle?.urlType === secUrlType);

        list.push({
          id: section.id,
          title: section.name,
          type: isQuiz ? "QUIZ" : "ASSIGNMENT",
          urlType: secUrlType,
          sectionId: section.id,
          sectionIndex: sIdx,
          sectionName: section.name,
          completed: completedItems.includes(`section:${section.id}`),
          active: Boolean(isSecActive),
        });
        return;
      }

      const sortedSubs = [...(section.sub_sections || [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      sortedSubs.forEach((sub) => {
        const subSubs = sub.sub_sub_sections || [];
        const hasSubSubs = subSubs.length > 0;
        const isCompleted = hasSubSubs
          ? subSubs.every((ss) => completedItems.includes(`sub_sub_section:${ss.id}`))
          : completedItems.includes(`sub_section:${sub.id}`);

        const isActive =
          currentUrlId && currentUrlType
            ? sub.id === currentUrlId && currentUrlType === "sub-section"
            : currentArticle?.id === sub.id &&
              (currentArticle?.type === "SUB_SECTION" || (!currentArticle?.type && currentArticle?.urlType === "sub-section"));

        list.push({
          id: sub.id,
          title: sub.title,
          type: (sub.type?.toUpperCase() as any) || "ARTICLE",
          urlType: "sub-section",
          sectionId: section.id,
          sectionIndex: sIdx,
          sectionName: section.name,
          completed: isCompleted,
          active: Boolean(isActive),
        });

        const sortedSubSubs = [...subSubs].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
        sortedSubSubs.forEach((ss) => {
          const isSsCompleted = completedItems.includes(`sub_sub_section:${ss.id}`);
          const isSsActive =
            currentUrlId && currentUrlType
              ? ss.id === currentUrlId && currentUrlType === "sub-sub-section"
              : currentArticle?.id === ss.id &&
                (currentArticle?.type === "SUB_SUB_SECTION" || (!currentArticle?.type && currentArticle?.urlType === "sub-sub-section"));

          list.push({
            id: ss.id,
            title: ss.title,
            type: (ss.type?.toUpperCase() as any) || "ARTICLE",
            urlType: "sub-sub-section",
            sectionId: section.id,
            sectionIndex: sIdx,
            sectionName: section.name,
            completed: isSsCompleted,
            active: Boolean(isSsActive),
          });
        });
      });
    });
    return list;
  })();

  const totalBabCount = Math.max(initialSections.length, 1);
  const completedBabCount = (() => {
    if (initialSections.length === 0) return 0;
    const completed = initialSections.filter((sec) => {
      const isQuiz = sec.type?.toUpperCase() === "QUIZ";
      const isAssignment = sec.type?.toUpperCase() === "ASSIGNMENT";
      if (isQuiz || isAssignment) {
        return completedItems.includes(`section:${sec.id}`);
      }
      const subs = sec.sub_sections || [];
      if (subs.length === 0) return false;
      return subs.every((sub) => {
        const subSubs = sub.sub_sub_sections || [];
        if (subSubs.length > 0) {
          return subSubs.every((ss) => completedItems.includes(`sub_sub_section:${ss.id}`));
        }
        return completedItems.includes(`sub_section:${sub.id}`);
      });
    }).length;

    // If no Bab is strictly 100% yet but user has some progress, or initial mock displays 1
    if (completed === 0 && courseProgress > 0) {
      return Math.max(1, Math.round((courseProgress / 100) * totalBabCount));
    }
    return completed;
  })();

  const addCompletedItem = (itemId: number, itemLevel: "section" | "sub_section" | "sub_sub_section") => {
    const key = `${itemLevel}:${itemId}`;
    setCompletedItems((prev) => (prev.includes(key) ? prev : [...prev, key]));
  };

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        localStorage.setItem("sidebarCollapsed", String(next));
      }
      return next;
    });
  };

  const toggleViona = () => {
    setVionaCollapsed((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        localStorage.setItem("vionaCollapsed", String(next));
      }
      return next;
    });
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedSidebar = localStorage.getItem("sidebarCollapsed");
      if (storedSidebar === "true") setSidebarCollapsed(true);
      const storedViona = localStorage.getItem("vionaCollapsed");
      if (storedViona === "true") setVionaCollapsed(true);
    }
  }, []);

  useEffect(() => {
    setCompletedItems((prev) => {
      const merged = Array.from(new Set([...prev, ...initialCompletedItems]));
      return merged;
    });
  }, [initialCompletedItems]);

  useEffect(() => {
    const resolveClassroomId = async () => {
      const existing = Cookies.get("current_classroom_id");
      let classroomId: string | null = existing && Number(existing) > 0 ? existing : null;

      if (!classroomId) {
        try {
          const response = await getStudentClassroomsV2();
          const categories = (response?.data ?? []) as any[];
          const numericCourseId = Number(courseId);
          const numericPathId = pathIdFromUrl ? Number(pathIdFromUrl) : null;
          let matchFound: any = null;

          for (const cat of categories) {
            const rooms = Array.isArray(cat?.classrooms) ? cat.classrooms : [];
            const match = rooms.find((c: any) => {
              if (numericPathId && c?.path_id === numericPathId) return true;
              if (c?.course_id === numericCourseId) return true;
              if (c?.course?.id === numericCourseId) return true;
              return false;
            });
            if (match?.id) {
              matchFound = match;
              break;
            }
          }

          if (matchFound?.id) {
            Cookies.set("current_classroom_id", String(matchFound.id), { path: "/" });
            classroomId = String(matchFound.id);
          }
        } catch (err) {
          
        }
      }

      if (classroomId) {
        try {
          const historyRes = await getStudentClassroomsHistoryV3();
          const historyList = historyRes?.data ?? [];
          const found = historyList.find((c: any) => String(c.id) === String(classroomId));
          if (found) {
            setIsClassExpired(found.end_class_status === "expired");
          }
        } catch (err) {
          
        }
      }
    };

    resolveClassroomId();
  }, [courseId, pathIdFromUrl]);

  return (
    <KursusContext.Provider
      value={{
        courseId,
        sections: initialSections,
        courseTitle,
        courseCategory,
        courseProgress,
        completedItems,
        currentArticle,
        setCurrentArticle,
        addCompletedItem,
        isSidebarCollapsed,
        setSidebarCollapsed,
        toggleSidebar,
        isVionaCollapsed,
        setVionaCollapsed,
        toggleViona,
        isClassExpired,
        searchQuery,
        setSearchQuery,
        flattenedLessons,
        completedBabCount,
        totalBabCount,
      }}
    >
      {children}
    </KursusContext.Provider>
  );
}