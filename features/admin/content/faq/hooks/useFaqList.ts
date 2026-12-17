"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { listFaqs, removeFaq, saveFaq } from "../services/faqService";
import type { FaqFormValues, FaqItem, FaqPaginationMeta } from "../types";

const EMPTY_FORM: FaqFormValues = {
  question: "",
  answer: "",
  showOnHomepage: false,
};

export function useFaqList() {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [pagination, setPagination] = useState<FaqPaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formValues, setFormValues] = useState<FaqFormValues>(EMPTY_FORM);

  const [faqToDelete, setFaqToDelete] = useState<{ id: number; question: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchFaqs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await listFaqs(searchTerm, currentPage, 10);
      setFaqs(result.items);
      setPagination(result.pagination);
    } catch (err) {
      setError(getApiErrorMessage(err, "Gagal memuat data pertanyaan (FAQ)."));
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, currentPage]);

  useEffect(() => {
    fetchFaqs();
  }, [fetchFaqs]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const openAddModal = () => {
    setFormValues(EMPTY_FORM);
    setIsFormOpen(true);
  };

  const openEditModal = (faq: FaqItem) => {
    setFormValues({
      id: faq.id,
      question: faq.question ?? "",
      answer: faq.answer ?? "",
      showOnHomepage: faq.status === 3,
    });
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (!isSubmitting) setIsFormOpen(false);
  };

  const handleSave = async (values: FaqFormValues) => {
    if (!values.question.trim() || !values.answer.trim()) {
      toast.error("Pertanyaan dan jawaban wajib diisi");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await saveFaq(values);
      const fallback = values.id
        ? "Berhasil memperbarui pertanyaan FAQ"
        : "Berhasil menambahkan pertanyaan FAQ";
      toast.success(getApiSuccessMessage(res, fallback));
      setIsFormOpen(false);
      await fetchFaqs();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal menyimpan pertanyaan FAQ"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!faqToDelete) return;
    setIsDeleting(true);
    try {
      const res = await removeFaq(faqToDelete.id);
      toast.success(getApiSuccessMessage(res, "Berhasil menghapus FAQ"));
      setFaqToDelete(null);
      await fetchFaqs();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal menghapus FAQ"));
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    faqs,
    pagination,
    isLoading,
    error,
    searchTerm,
    currentPage,
    setCurrentPage,
    handleSearchChange,
    refetch: fetchFaqs,
    isFormOpen,
    isSubmitting,
    formValues,
    openAddModal,
    openEditModal,
    closeFormModal,
    handleSave,
    faqToDelete,
    isDeleting,
    openDeleteModal: (id: number, question: string) => setFaqToDelete({ id, question }),
    closeDeleteModal: () => {
      if (!isDeleting) setFaqToDelete(null);
    },
    confirmDelete,
  };
}
