import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import Cookies from "js-cookie";
import { cacheBreadcrumbLabels } from "@/features/admin/breadcrumb/label-cache";
import { loadCourses, loadPreviewSubSectionIds } from "../services/courseListService";
import { COURSE_PAGE_SIZE, courseBreadcrumbLabels } from "../utils/courseList";
import type { CourseResponse, PreviewSubSectionIds } from "../types";

export function useCourseList() {
  const accessToken = Cookies.get("access_token");
  const role = Cookies.get("user_role");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [listCourses, setListCourses] = useState<CourseResponse>();
  const [previewSubSectionIds, setPreviewSubSectionIds] = useState<PreviewSubSectionIds>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const latest = useRef(0);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => setSearchTerm(event.target.value);

  useEffect(() => {
    if (searchTerm === query) return;
    const timer = setTimeout(() => {
      setQuery(searchTerm);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, query]);

  const fetchData = useCallback(async () => {
    const request = ++latest.current;
    setRefreshing(true);
    setError("");
    try {
      if (!accessToken) {
        setError("Sesi tidak tersedia. Silakan masuk kembali.");
        return;
      }
      const response = await loadCourses({ search: query, page: currentPage, pageSize: COURSE_PAGE_SIZE }, role);
      if (request !== latest.current) return;
      if (!Array.isArray(response?.data)) throw new Error("Invalid course data");
      setPreviewSubSectionIds({});
      setListCourses(response);
    } catch {
      if (request === latest.current) setError("Daftar kursus gagal dimuat. Periksa koneksi dan coba lagi.");
    } finally {
      if (request === latest.current) {
        setIsLoading(false);
        setRefreshing(false);
      }
    }
  }, [role, query, accessToken, currentPage]);

  useEffect(() => {
    fetchData();
    return () => { latest.current += 1; };
  }, [fetchData]);

  useEffect(() => {
    if (!listCourses?.data) return;
    cacheBreadcrumbLabels(courseBreadcrumbLabels(listCourses.data));
  }, [listCourses]);

  useEffect(() => {
    if (!listCourses?.data) return;
    let cancelled = false;
    loadPreviewSubSectionIds(listCourses.data, (id, subId) => {
      if (!cancelled) setPreviewSubSectionIds(prev => ({ ...prev, [id]: subId }));
    });
    return () => { cancelled = true; };
  }, [listCourses]);

  return {
    isLoading,
    error,
    courses: listCourses?.data ?? [],
    previewSubSectionIds,
    handleSearchChange,
    refresh: fetchData,
    currentPage,
    setCurrentPage,
    totalPages: listCourses?.meta?.pagination?.total_pages ?? 1,
    total: listCourses?.meta?.pagination?.total,
    refreshing,
    searching: Boolean(query.trim()),
  };
}
