"use client";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { getStudentClassroomsV2 } from "@/app/api/student/dashboard";
import { getStudentClassroomsHistoryV3 } from "@/app/api/student/course";

export interface SidebarClassroom {
  id: number;
  name: string;
  end_class?: string | null;
  is_history?: boolean;
  is_active?: boolean;
  start_class?: string | null;
  start_date?: string | null;
  day?: number | string | null;
  time_start?: string | null;
  time_end?: string | null;
  room?: string | null;
}

export interface SidebarCategoryClassroom {
  classrooms: SidebarClassroom[];
}

interface ClassroomContextValue {
  classrooms: SidebarCategoryClassroom[];
  historyClassrooms: SidebarCategoryClassroom[];
  isLoading: boolean;
  loadFailed: boolean;
  refresh: () => Promise<void>;
}

const ClassroomContext = createContext<ClassroomContextValue | undefined>(
  undefined
);

const isClassHistory = (cls: any): boolean => {
  if (!cls) return false;
  if (cls.is_history === true) return true;
  if (cls.end_class_status === "expired") return true;
  if (cls.end_class) {
    const end = new Date(cls.end_class);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (!isNaN(end.getTime()) && end < today) return true;
  }
  return false;
};

export const ClassroomProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [classrooms, setClassrooms] = useState<SidebarCategoryClassroom[]>([]);
  const [historyClassrooms, setHistoryClassrooms] = useState<
    SidebarCategoryClassroom[]
  >([]);
  const [loadFailed, setLoadFailed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchClassrooms = useCallback(async () => {
    try {
      // Riwayat digunakan untuk breadcrumb dan menyaring daftar kelas aktif.
      const historyRes = await getStudentClassroomsHistoryV3().catch(
        () => ({ data: [] }) as any
      );
      const historyList: SidebarClassroom[] = ((historyRes as any)?.data ?? [])
        .map((c: any) => ({
          id: Number(c.id),
          name: c.name,
          end_class: c.end_class,
          is_history: true,
        }))
        .filter((c: SidebarClassroom) => Boolean(c.id) && Boolean(c.name));
      const historyIds = new Set(historyList.map((c) => c.id));
      setHistoryClassrooms(
        historyList.length > 0 ? [{ classrooms: historyList }] : []
      );

      const response = await getStudentClassroomsV2();
      const rawData = (response?.data ?? []) as any[];

      const filtered = rawData
        .map((category) => ({
          ...category,
          classrooms: (category.classrooms ?? []).filter(
            (cls: any) =>
              !historyIds.has(Number(cls.id)) && !isClassHistory(cls)
          ),
        }))
        .filter((category) => category.classrooms.length > 0);

      setLoadFailed(false);
      setClassrooms(filtered);
    } catch (error) {
      setLoadFailed(true);
      setClassrooms([]);
      setHistoryClassrooms([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClassrooms();
  }, [fetchClassrooms]);

  return (
    <ClassroomContext.Provider
      value={{
        classrooms,
        historyClassrooms,
        isLoading,
        loadFailed,
        refresh: fetchClassrooms,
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
