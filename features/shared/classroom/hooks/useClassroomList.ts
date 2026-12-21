"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTableQuery } from "@/features/shared/hooks/useTableQuery";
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
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState<number>();
  const [isMobile, setIsMobile] = useState<boolean>(false);

  const teachingRole: TeachingRole | undefined = apiRole === "lecture" || apiRole === "assistant" ? apiRole : undefined;
  const table = useTableQuery({
    filters: teachingRole
      ? { status: ["active", "inactive"] }
      : { status: ["active", "inactive"], category: ["free", "premium"], per_page: ["25", "50"] },
  });
  // Pengajar memfilter koleksi lengkap di browser. Perubahan URL tidak memuat ulang koleksi.
  const mobileList = !teachingRole && isMobile;
  const pageSize = teachingRole ? 10 : Number(table.filters.per_page ?? 10);
  const itemsPerPage = mobileList ? 1000 : pageSize;
  const currentPage = teachingRole || mobileList ? 1 : table.page;
  const statusFilter = teachingRole ? "all" : table.filters.status ?? "all";
  const kategoriFilter = teachingRole ? "all" : table.filters.category ?? "all";
  const searchTerm = teachingRole ? "" : table.search;
  const pending = !teachingRole && table.isSearching;
  const correctPage = teachingRole || mobileList ? undefined : table.replacePage;
  const latestRequest = useRef(0);

  useEffect(() => {
    getClassroomRole().then(setApiRole).catch(() => {
      setError("Gagal memuat peran pengguna");
      setLoading(false);
    });
  }, []);

  const fetchData = useCallback(async () => {
    const requestId = ++latestRequest.current;
    if (!apiRole || pending) return;
    const stale = () => requestId !== latestRequest.current;
    try {
      const result = await listClassrooms({
        role: apiRole, searchTerm, currentPage, itemsPerPage, statusFilter, kategoriFilter,
        isMobile: mobileList, allPages: !!teachingRole,
      });
      if (stale()) return;
      if (correctPage && currentPage > Math.max(1, result.totalPages)) {
        correctPage(Math.max(1, result.totalPages));
        return;
      }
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
  }, [apiRole, searchTerm, currentPage, itemsPerPage, statusFilter, kategoriFilter, mobileList, teachingRole, pending, correctPage]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 650);
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    void fetchData();
    return () => { latestRequest.current++; };
  }, [fetchData, accessToken]);

  return {
    role, teachingRole, kelas, loading, error, isMobile, itemsPerPage, total,
    access: classroomAccess(role),
    refresh: fetchData,
    table,
    filters: {
      searchInput: table.searchInput,
      handleSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => table.setSearchInput(event.target.value),
      statusFilter, setStatusFilter: (value: string) => table.setFilter("status", value),
      kategoriFilter, setKategoriFilter: (value: string) => table.setFilter("category", value),
    },
    pagination: {
      totalPages, currentPage, setCurrentPage: table.setPage, pageSize,
      setPageSize: (size: number) => table.setFilter("per_page", String(size)),
    },
  } as const;
}

export type ClassroomListModel = ReturnType<typeof useClassroomList>;
