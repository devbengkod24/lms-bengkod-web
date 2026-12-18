"use client";

import { useCallback, useState } from "react";
import { useAdminList } from "@/features/admin/shared/list/useAdminList";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { listFaqs, removeFaq, saveFaq } from "../services/faqService";
import type { FaqFormValues, FaqItem } from "../types";

const EMPTY_FORM: FaqFormValues = {
  question: "",
  answer: "",
  status: 1,
};

export function useFaqList() {
  const [status, setStatus] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formValues, setFormValues] = useState<FaqFormValues>(EMPTY_FORM);

  const [faqToDelete, setFaqToDelete] = useState<{ id: number; question: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(
    () => listFaqs(searchTerm, currentPage, 10, status),
    [searchTerm, currentPage, status],
  );
  const { data, isLoading, error, refetch } = useAdminList(
    load, searchTerm, "Gagal memuat data pertanyaan (FAQ).",
  );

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
      status: faq.status || 1,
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
      refetch();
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
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal menghapus FAQ"));
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    faqs: data?.items ?? [],
    pagination: data?.pagination,
    status,
    changeStatus: (value: number) => { setStatus(value); setCurrentPage(1); },
    isLoading,
    error,
    searchTerm,
    currentPage,
    setCurrentPage,
    handleSearchChange,
    refetch,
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
