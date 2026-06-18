"use client";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { getStudentClassroomsV2 } from "@/app/api/student/dashboard";

export interface SidebarClassroom {
  id: number;
  name: string;
}

export interface SidebarCategoryClassroom {
  classrooms: SidebarClassroom[];
}

interface ClassroomContextValue {
  classrooms: SidebarCategoryClassroom[];
  isLoading: boolean;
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
  const [isLoading, setIsLoading] = useState(true);

  const fetchClassrooms = useCallback(async () => {
    try {
      const response = await getStudentClassroomsV2();
      setClassrooms(response?.data ?? []);
    } catch (error) {
      setClassrooms([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClassrooms();
  }, [fetchClassrooms]);

  return (
    <ClassroomContext.Provider
      value={{ classrooms, isLoading, refresh: fetchClassrooms }}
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
