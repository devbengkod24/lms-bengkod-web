import { useCallback, useEffect, useState, type ChangeEvent } from "react";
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
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredStatus, setFilteredStatus] = useState("semua");
  const [currentPage, setCurrentPage] = useState(1);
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

  const fetchData = useCallback(async () => {
    if (!role) return;
    try {
      const result = await loadAbsences(role, searchTerm, currentPage, filteredStatus);
      if (result) {
        setRows(result.rows);
        setPageInfo(result.pagination);
      }
    } catch {
      window.location.reload();
    }
  }, [role, searchTerm, currentPage, filteredStatus]);

  useEffect(() => {
    void fetchData();
  }, [fetchData, token, cookieRole]);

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
    setSearchTerm(event.target.value);
    setCurrentPage(1);
  };

  const handleFilterChange = (status: string) => {
    setFilteredStatus(status);
    setCurrentPage(1);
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
      void fetchData();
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
    filters: { handleSearchChange, handleFilterChange },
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
