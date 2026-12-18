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

  // Perilaku lama: tanpa token melempar di luar try (skeleton terus), galat lain ditelan.
  const fetchData = useCallback(async () => {
    if (!accessToken) {
      throw new Error("Access token not found");
    }
    const request = ++latest.current;
    setRefreshing(true);
    try {
      const response = await loadCourses({ search: query, page: currentPage, pageSize: COURSE_PAGE_SIZE }, role);
      if (response && request === latest.current) {
        setListCourses(response);
        setIsLoading(false);
      }
    } catch {
      // B3 tetap mengikuti perilaku lama.
    } finally {
      if (request === latest.current) setRefreshing(false);
    }
  }, [role, query, accessToken, currentPage]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!listCourses?.data) return;
    cacheBreadcrumbLabels(courseBreadcrumbLabels(listCourses.data));
  }, [listCourses]);

  useEffect(() => {
    if (!listCourses?.data) return;
    loadPreviewSubSectionIds(listCourses.data).then(setPreviewSubSectionIds);
  }, [listCourses]);

  return {
    isLoading,
    courses: listCourses?.data ?? [],
    previewSubSectionIds,
    handleSearchChange,
    refresh: fetchData,
    currentPage,
    setCurrentPage,
    totalPages: listCourses?.meta.pagination.total_pages ?? 1,
    total: listCourses?.meta.pagination.total,
    refreshing,
    searching: Boolean(query.trim()),
  };
}
