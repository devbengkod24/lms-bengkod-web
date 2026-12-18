import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from "react";
import Cookies from "js-cookie";
import { loadCategoryOptions, loadLearningPaths } from "../services/learningPathService";
import { DEFAULT_PAGE_SIZE, toCategoryPills } from "../utils/learningPathList";
import { createLatestGate, runLatest } from "../utils/latestRequest";
import { loadErrorKind } from "../utils/loadError";
import type { CategoryOption, LearningPathList, LearningPathTab, LoadErrorKind } from "../types";

export function useLearningPathList() {
  const accessToken = Cookies.get("access_token");
  const role = Cookies.get("user_role");

  const [loadedTab, setLoadedTab] = useState<LearningPathTab>();
  const [list, setList] = useState<LearningPathList>();
  const [categoryOptions, setCategoryOptions] = useState<CategoryOption[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [tab, setTab] = useState<LearningPathTab>("active");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<LoadErrorKind | null>(null);
  const [gate] = useState(createLatestGate);

  useEffect(() => {
    loadCategoryOptions().then(options => {
      if (options) setCategoryOptions(options);
    });
  }, []);

  const pills = useMemo(() => toCategoryPills(categoryOptions), [categoryOptions]);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    await runLatest(
      gate,
      async () => {
        if (!accessToken) {
          throw new Error("Access token not found");
        }
        return loadLearningPaths({ search: searchTerm, page: currentPage, pageSize: DEFAULT_PAGE_SIZE, tab, categoryId }, role);
      },
      {
        onData: response => {
          if (response) {
            setList(response);
            setLoadedTab(tab);
            setTotalPages(response.meta?.pagination?.total_pages ?? 1);
          }
          setLoadError(response ? null : "other");
        },
        onError: error => setLoadError(loadErrorKind(error)),
        onSettled: () => setIsLoading(false),
      }
    );
  }, [gate, role, searchTerm, accessToken, currentPage, tab, categoryId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchInput);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => setSearchInput(event.target.value);

  const changeCategory = (id: number | null) => {
    setCategoryId(id);
    setCurrentPage(1);
  };

  const changeTab = (next: LearningPathTab) => {
    setTab(next);
    setCurrentPage(1);
  };

  return {
    list: loadedTab === tab ? list : undefined, searching: Boolean(searchTerm.trim()), isLoading, loadError, pills, tab, changeTab, categoryId, changeCategory, handleSearchChange, refresh: fetchData,
    currentPage, setCurrentPage, totalPages, pageSize: DEFAULT_PAGE_SIZE, isSuperadmin: role === "superadmin",
  };
}
