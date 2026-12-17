"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { listFeedbacks, removeFeedback } from "../services/feedbackService";
import type { FeedbackItem, FeedbackPaginationMeta, RatingFilter } from "../types";

export function useFeedbackList() {
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [pagination, setPagination] = useState<FeedbackPaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackItem | null>(null);
  const [feedbackToDelete, setFeedbackToDelete] = useState<FeedbackItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchFeedbacks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await listFeedbacks(searchTerm, currentPage, 10);
      setFeedbacks(result.items);
      setPagination(result.pagination);
    } catch (err) {
      setError(getApiErrorMessage(err, "Gagal memuat data feedback mahasiswa."));
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, currentPage]);

  useEffect(() => {
    fetchFeedbacks();
  }, [fetchFeedbacks]);

  const filteredFeedbacks = useMemo(() => {
    if (ratingFilter === "5") return feedbacks.filter((f) => f.rating === 5);
    if (ratingFilter === "4") return feedbacks.filter((f) => f.rating === 4);
    if (ratingFilter === "lte3") return feedbacks.filter((f) => f.rating <= 3);
    return feedbacks;
  }, [feedbacks, ratingFilter]);

  const averageRating = useMemo(() => {
    if (!feedbacks.length) return "0.0";
    const sum = feedbacks.reduce((acc, item) => acc + item.rating, 0);
    return (sum / feedbacks.length).toFixed(1);
  }, [feedbacks]);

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
      await fetchFeedbacks();
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, `Gagal menghapus feedback ${feedbackToDelete.studentName}`),
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    feedbacks: filteredFeedbacks,
    averageRating,
    pagination,
    isLoading,
    error,
    searchTerm,
    ratingFilter,
    setRatingFilter,
    currentPage,
    setCurrentPage,
    handleSearchChange,
    refetch: fetchFeedbacks,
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
