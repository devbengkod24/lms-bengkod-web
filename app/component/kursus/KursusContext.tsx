"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { useSearchParams } from "next/navigation";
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
  prev?: { id: number; name: string; type?: string } | null;
  next?: { id: number; name: string; type?: string } | null;
}

interface KursusContextType {
  courseId: string;
  sections: Section[];
  courseTitle: string;
  courseProgress: number;
  completedItems: string[];
  currentArticle: CurrentArticle | null;
  setCurrentArticle: (article: CurrentArticle | null) => void;
  addCompletedItem: (itemId: number, itemLevel: "section" | "sub_section" | "sub_sub_section") => void;
  isSidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  isClassExpired: boolean;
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
  initialProgress = 0,
  initialCompletedItems = [],
  isClassExpired: initialIsClassExpired = false,

}: {
  children: ReactNode;
  courseId: string;
  initialSections?: Section[];
  initialTitle?: string;
  initialProgress?: number;
  initialCompletedItems?: string[];
  isClassExpired?: boolean;
}) {
  const [courseTitle] = useState(initialTitle);
  const [completedItems, setCompletedItems] = useState<string[]>(initialCompletedItems);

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
  const [currentArticle, setCurrentArticle] = useState<CurrentArticle | null>(null);
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const searchParams = useSearchParams();
  const pathIdFromUrl = searchParams.get("path_id");
  const [isClassExpired, setIsClassExpired] = useState(initialIsClassExpired);

  const addCompletedItem = (itemId: number, itemLevel: "section" | "sub_section" | "sub_sub_section") => {
    const key = `${itemLevel}:${itemId}`;
    setCompletedItems((prev) => (prev.includes(key) ? prev : [...prev, key]));
  };

  const toggleSidebar = () => setSidebarCollapsed((prev) => !prev);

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
    <KursusContext.Provider value={{ courseId, sections: initialSections, courseTitle, courseProgress, completedItems, currentArticle, setCurrentArticle, addCompletedItem, isSidebarCollapsed, setSidebarCollapsed, toggleSidebar, isClassExpired }}>
      {children}
    </KursusContext.Provider>
  );
}