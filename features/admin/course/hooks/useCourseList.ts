import { useCallback, useEffect, useState, type ChangeEvent } from "react";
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
  const [totalPages, setTotalPages] = useState(0);
  const [pageSize, setPageSize] = useState<number>(COURSE_PAGE_SIZE);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setCurrentPage(1);
  };

  // Perilaku lama: tanpa token melempar di luar try (skeleton terus), galat lain ditelan.
  const fetchData = useCallback(async () => {
    if (!accessToken) {
      throw new Error("Access token not found");
    }
    try {
      const response = await loadCourses({ search: searchTerm, page: currentPage, pageSize }, role);
      if (response) {
        setListCourses(response);
        setTotalPages(response.meta.pagination.total_pages);
        setIsLoading(false);
      }
    } catch {
      //
    }
  }, [role, searchTerm, accessToken, currentPage, pageSize]);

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
    totalPages,
    pageSize,
    setPageSize,
  };
}
