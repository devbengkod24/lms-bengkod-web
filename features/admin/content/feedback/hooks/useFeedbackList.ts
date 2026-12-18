"use client";

import { useCallback, useMemo, useState } from "react";
import { useAdminList } from "@/features/admin/shared/list/useAdminList";
import { collectPages, pageOf } from "@/features/admin/shared/list/pagination";
import { summarizeFeedback } from "../utils/summarizeFeedback";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { listFeedbacks, removeFeedback } from "../services/feedbackService";
import type { FeedbackItem, RatingFilter } from "../types";

export function useFeedbackList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackItem | null>(null);
  const [feedbackToDelete, setFeedbackToDelete] = useState<FeedbackItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback((signal: AbortSignal) =>
    collectPages((page) => listFeedbacks(searchTerm, page, 100), signal), [searchTerm]);
  const { data, error, isLoading, refetch } = useAdminList(
    load, searchTerm, "Gagal memuat data feedback mahasiswa.",
  );
  const { filtered, averageRating } = useMemo(
    () => summarizeFeedback(data ?? [], ratingFilter), [data, ratingFilter],
  );
  const { items, pagination } = pageOf(filtered, currentPage);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const confirmDelete = async () => {
    if (!feedbackToDelete) return;
    setIsDeleting(true);
    try {
      const res = await removeFeedback(feedbackToDelete.id);
      toast.success(
        getApiSuccessMessage(res, `Berhasil menghapus feedback ${feedbackToDelete.studentName}`),
      );
      setFeedbackToDelete(null);
      refetch();
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, `Gagal menghapus feedback ${feedbackToDelete.studentName}`),
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    feedbacks: items,
    averageRating,
    pagination,
    isLoading,
    error,
    searchTerm,
    ratingFilter,
    setRatingFilter: (value: RatingFilter) => { setRatingFilter(value); setCurrentPage(1); },
    currentPage: pagination.current_page,
    setCurrentPage,
    handleSearchChange,
    refetch,
    selectedFeedback,
    setSelectedFeedback,
    feedbackToDelete,
    isDeleting,
    openDeleteModal: setFeedbackToDelete,
    closeDeleteModal: () => {
      if (!isDeleting) setFeedbackToDelete(null);
    },
    confirmDelete,
  };
}
