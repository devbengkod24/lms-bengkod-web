"use client";
import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { useSearchParams, usePathname } from "next/navigation";
import Cookies from "js-cookie";
import { resolveClassroomId, withCourseClassroom, type ResolvedClassroom } from "@/app/lib/classroom";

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
  isClassExpired: boolean;
  courseClassroom: ResolvedClassroom | null;
  activeClassroomId: number | null;
  courseHref: (href: string) => string;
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
  const [searchQuery, setSearchQuery] = useState("");
  const searchParams = useSearchParams();
  const pathIdFromUrl = searchParams.get("path_id");
  const classroomIdFromUrl = searchParams.get("classroom_id");
  const classroomKey = JSON.stringify([courseId, pathIdFromUrl, classroomIdFromUrl]);
  const [resolvedClassroom, setResolvedClassroom] = useState<{ key: string; room: ResolvedClassroom } | null>(null);
  const courseClassroom = resolvedClassroom?.key === classroomKey ? resolvedClassroom.room : null;
  const isClassExpired = courseClassroom?.expired ?? initialIsClassExpired;
  const courseHref = useCallback(
    (href: string) => withCourseClassroom(href, { pathId: pathIdFromUrl, classroomId: classroomIdFromUrl }),
    [pathIdFromUrl, classroomIdFromUrl],
  );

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
    let babCounter = 0;
    sortedSections.forEach((section) => {
      const isQuiz = section.type?.toUpperCase() === "QUIZ";
      const isAssignment = section.type?.toUpperCase() === "ASSIGNMENT";
      const currentBabIdx = !isQuiz && !isAssignment ? babCounter++ : -1;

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
          sectionIndex: -1,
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
          sectionIndex: currentBabIdx,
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
            sectionIndex: currentBabIdx,
            sectionName: section.name,
            completed: isSsCompleted,
            active: Boolean(isSsActive),
          });
        });
      });
    });
    return list;
  })();

  // Only count regular content sections (not quiz/assignment) as "Bab"
  const contentSections = initialSections.filter((sec) => {
    const t = sec.type?.toUpperCase();
    return t !== "QUIZ" && t !== "ASSIGNMENT";
  });
  const totalBabCount = Math.max(contentSections.length, 1);
  const completedBabCount = (() => {
    if (contentSections.length === 0) return 0;
    const completed = contentSections.filter((sec) => {
      if (completedItems.includes(`section:${sec.id}`)) return true;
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
    return Math.min(completed, totalBabCount);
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

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedSidebar = localStorage.getItem("sidebarCollapsed");
      if (storedSidebar === "true") setSidebarCollapsed(true);
    }
  }, []);

  useEffect(() => {
    setCompletedItems((prev) => {
      const merged = Array.from(new Set([...prev, ...initialCompletedItems]));
      return merged;
    });
  }, [initialCompletedItems]);

  useEffect(() => {
    if (Cookies.get("user_role") !== "student") return;
    let ignore = false;
    resolveClassroomId(
      Number(courseId),
      pathIdFromUrl === null ? null : Number(pathIdFromUrl),
      classroomIdFromUrl === null ? null : Number(classroomIdFromUrl),
    ).then((room) => {
      if (!ignore) setResolvedClassroom({ key: classroomKey, room });
    });
    return () => {
      ignore = true;
    };
  }, [courseId, pathIdFromUrl, classroomIdFromUrl, classroomKey]);

  return (
    <KursusContext.Provider
      key={classroomKey}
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
        isClassExpired,
        courseClassroom,
        activeClassroomId: courseClassroom?.expired ? null : courseClassroom?.id ?? null,
        courseHref,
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