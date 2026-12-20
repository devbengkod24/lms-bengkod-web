"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Cookies from "js-cookie";
import { getClassroomRole, listClassrooms } from "../services/classroomService";
import type { Classroom, TeachingRole } from "../types";
import { classroomAccess } from "../utils/classroomList";

export function useClassroomList() {
  const role = Cookies.get("user_role");
  const accessToken = Cookies.get("access_token");
  const [apiRole, setApiRole] = useState("");
  const [kelas, setKelas] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");

  // filter
  const [statusFilter, setStatusFilter] = useState("all");
  const [kategoriFilter, setKategoriFilter] = useState("all");
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState<number>();
  const [isMobile, setIsMobile] = useState<boolean>(false);

  const teachingRole: TeachingRole | undefined = apiRole === "lecture" || apiRole === "assistant" ? apiRole : undefined;
  const mobileList = !teachingRole && isMobile;
  const itemsPerPage = mobileList ? 1000 : pageSize;
  const teachingRequest = useRef(0);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  useEffect(() => {
    getClassroomRole().then(setApiRole).catch(() => {
      setError("Gagal memuat peran pengguna");
      setLoading(false);
    });
  }, []);

  const fetchData = useCallback(async () => {
    if (!apiRole) return;
    const requestId = teachingRole ? ++teachingRequest.current : undefined;
    const stale = () => requestId !== undefined && requestId !== teachingRequest.current;
    try {
      const result = await listClassrooms({
        role: apiRole, searchTerm, currentPage, itemsPerPage, statusFilter, kategoriFilter,
        isMobile: mobileList, allPages: !!teachingRole,
      });
      if (stale()) return;
      setKelas(result.rows);
      setTotalPages(result.totalPages);
      setTotal(result.total);
      setError(null);
      setLoading(false);
    } catch {
      if (stale()) return;
      setError("Gagal mengambil data kelas");
      setLoading(false);
    }
  }, [apiRole, searchTerm, currentPage, itemsPerPage, statusFilter, kategoriFilter, mobileList, teachingRole]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 650);
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData, accessToken]);

  return {
    role, teachingRole, kelas, loading, error, isMobile, itemsPerPage, total,
    access: classroomAccess(role),
    refresh: fetchData,
    filters: { handleSearchChange, statusFilter, setStatusFilter, kategoriFilter, setKategoriFilter, setCurrentPage },
    pagination: { totalPages, currentPage, setCurrentPage, pageSize, setPageSize },
  } as const;
}

export type ClassroomListModel = ReturnType<typeof useClassroomList>;
