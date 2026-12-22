"use client";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { getStudentClassroomsV2 } from "@/app/api/student/dashboard";
import { getHistoryPage } from "../classroom-history/services/classroom-history";
import { loadHistory } from "../classroom-history/utils/history";
import type { HistoryClassroom } from "../classroom-history/types/classroomHistory";
import { createDashboardClassroomRequests } from "../dashboard/services/dashboard";
import type { ActiveClassroom } from "../dashboard/utils/activeClassrooms";
import { isPastClassroom } from "../classroom/utils/activeClassroomList";

export interface SidebarClassroom extends ActiveClassroom {
  start_class?: string | null;
  start_date?: string | null;
}

export interface SidebarCategoryClassroom {
  classrooms: SidebarClassroom[];
}

interface ClassroomContextValue {
  classrooms: SidebarCategoryClassroom[];
  enrolledClassrooms: SidebarClassroom[];
  historyClassrooms: SidebarCategoryClassroom[];
  history: HistoryClassroom[];
  historyFailed: boolean;
  classroomRequests: ReturnType<typeof createDashboardClassroomRequests>;
  isLoading: boolean;
  loadFailed: boolean;
  refresh: () => Promise<void>;
}

const ClassroomContext = createContext<ClassroomContextValue | undefined>(
  undefined
);

export const ClassroomProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [classrooms, setClassrooms] = useState<SidebarCategoryClassroom[]>([]);
  const [enrolledClassrooms, setEnrolledClassrooms] = useState<SidebarClassroom[]>([]);
  const [history, setHistory] = useState<HistoryClassroom[]>([]);
  const [historyFailed, setHistoryFailed] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [classroomRequests, setClassroomRequests] = useState(createDashboardClassroomRequests);
  const version = useRef(0);

  const fetchClassrooms = useCallback(async () => {
    const current = ++version.current;
    setIsLoading(true);
    const [historyResult, enrolled] = await Promise.allSettled([
      loadHistory(getHistoryPage),
      getStudentClassroomsV2({ handleMaintenanceLocally: true }),
    ]);
    if (current !== version.current) return;

    const archived = historyResult.status === "fulfilled" ? historyResult.value : [];
    const historyIds = new Set(archived.map(item => Number(item.id)));
    const categories = enrolled.status === "fulfilled" && Array.isArray(enrolled.value.data)
      ? enrolled.value.data as SidebarCategoryClassroom[]
      : null;

    setEnrolledClassrooms((categories ?? []).flatMap(category => category.classrooms ?? []));
    setHistory(archived);
    setHistoryFailed(historyResult.status === "rejected");
    setClassrooms((categories ?? []).map(category => ({
      ...category,
      classrooms: (category.classrooms ?? []).filter(item =>
        !historyIds.has(Number(item.id)) && !isPastClassroom(item),
      ),
    })).filter(category => category.classrooms.length > 0));
    setLoadFailed(categories === null);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (version.current === 0) void fetchClassrooms();
  }, [fetchClassrooms]);

  const refresh = useCallback(() => {
    setClassroomRequests(createDashboardClassroomRequests());
    return fetchClassrooms();
  }, [fetchClassrooms]);
  const historyClassrooms = history.length ? [{ classrooms: history }] : [];

  return (
    <ClassroomContext.Provider
      value={{
        classrooms,
        enrolledClassrooms,
        historyClassrooms,
        history,
        historyFailed,
        classroomRequests,
        isLoading,
        loadFailed,
        refresh,
      }}
    >
      {children}
    </ClassroomContext.Provider>
  );
};

export const useClassroom = (): ClassroomContextValue => {
  const ctx = useContext(ClassroomContext);
  if (!ctx) {
    throw new Error("useClassroom must be used within ClassroomProvider");
  }
  return ctx;
};
