import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { useTableQuery } from "@/features/shared/hooks/useTableQuery";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { loadAbsenceRole, loadAbsenceStats, loadAbsences, saveAbsenceReview } from "../services/absenceService";
import type { Absence, AbsencePagination, Review } from "../types";
import { absenceTotals, reviewDecision } from "../utils/absence";

export function useAbsence() {
  const token = Cookies.get("access_token");
  const cookieRole = Cookies.get("user_role");
  const [role, setRole] = useState("");
  const {
    search, searchInput, setSearchInput, isSearching, page: currentPage, setPage: setCurrentPage,
    filters, setFilter, replacePage,
  } = useTableQuery({
    filters: {
      status: ["menunggu", "approved", "rejected"],
      type: value => value.length <= 100 && !/[<>]/.test(value),
    },
  });
  const filteredStatus = filters.status ?? "semua";
  const [revision, setRevision] = useState(0);
  const [pageInfo, setPageInfo] = useState<AbsencePagination>();
  const [filteredData, setRows] = useState<Absence[]>([]);
  const [stats, setStats] = useState(() => absenceTotals());
  const [isMobile, setIsMobile] = useState(false);
  const [review, setReview] = useState<Review | null>(null);
  const [keterangan, setKeterangan] = useState("");

  useEffect(() => {
    loadAbsenceRole().then(setRole).catch(() => {
      // Do not request data until a role is available.
    });
  }, []);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 650);
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!role || isSearching) return;
    let active = true;
    loadAbsences(role, search, currentPage, filteredStatus)
      .then(result => {
        if (!active || !result) return;
        setRows(result.rows);
        setPageInfo(result.pagination);
      })
      .catch(() => {
        if (active) window.location.reload();
      });
    return () => { active = false; };
  }, [role, search, currentPage, filteredStatus, isSearching, revision, token, cookieRole]);

  useEffect(() => {
    if (!pageInfo || pageInfo.current_page !== currentPage || isSearching) return;
    const last = Math.max(1, pageInfo.total_pages);
    if (currentPage > last) replacePage(last);
  }, [pageInfo, currentPage, isSearching, replacePage]);

  const fetchStats = useCallback(async () => {
    if (!role) return;
    try {
      const data = await loadAbsenceStats(role);
      if (data) setStats(absenceTotals(data));
    } catch {
      // Keep the last global totals if statistics are unavailable.
    }
  }, [role]);

  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchInput(event.target.value);
  };

  const handleFilterChange = (status: string) => {
    setFilter("status", status);
  };

  const openModalForApproval = (presenceId: number, absenceId: number) =>
    setReview({ presenceId, absenceId, action: "approve" });

  const openModalForRejection = (presenceId: number, absenceId: number) =>
    setReview({ presenceId, absenceId, action: "reject" });

  const submitReview = async (request: Review, note: string) => {
    if (request.presenceId == null || request.absenceId == null || !role) return false;
    const decision = reviewDecision(request.action);
    try {
      const message = await saveAbsenceReview(role, request, note, decision);
      toast.success(message);
      setRevision(value => value + 1);
      void fetchStats();
      return true;
    } catch (error) {
      toast.error(getApiErrorMessage(error, decision.message));
      return false;
    }
  };

  const handleSaveKeterangan = async () => {
    if (review && await submitReview(review, keterangan)) setReview(null);
  };

  return {
    submitReview, stats, isMobile, pageInfo,
    filters: {
      searchInput, filteredStatus, handleSearchChange, handleFilterChange,
      // Keterangan hanya menyaring baris yang sudah dimuat di halaman aktif.
      type: filters.type ?? "",
      setType: (value: string) => setFilter("type", value, { keepPage: true }),
    },
    list: { filteredData, filteredStatus, openModalForApproval, openModalForRejection },
    pagination: { totalPages: pageInfo?.total_pages ?? 0, currentPage, setCurrentPage },
    dialog: {
      isOpen: review !== null,
      onClose: () => setReview(null),
      setKeterangan,
      onSave: handleSaveKeterangan,
    },
  };
}
