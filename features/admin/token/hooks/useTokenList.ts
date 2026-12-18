"use client";

import { useCallback, useEffect, useState } from "react";
import { saveAs } from "file-saver";
import { useAdminList } from "@/features/admin/shared/list/useAdminList";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import {
  exportTokensBlob,
  generateTokens,
  listCategoryOptions,
  listTokens,
  sendTokenByExcel,
  sendTokenByForm,
} from "../services/tokenService";
import type { ClassroomCategoryOption } from "../types";
import type { SendTokenByFormRequest } from "@/app/interface/Tokens";

export function useTokenList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [usedFilter, setUsedFilter] = useState("");
  const [expiredFilter, setExpiredFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [isExporting, setIsExporting] = useState(false);
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSendOpen, setIsSendOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [categories, setCategories] = useState<ClassroomCategoryOption[]>([]);

  const load = useCallback(
    () => listTokens(usedFilter, expiredFilter, currentPage, 10, searchTerm),
    [usedFilter, expiredFilter, currentPage, searchTerm],
  );
  const { data: result, error, isLoading, refetch } = useAdminList(
    load, searchTerm, "Gagal memuat data token.",
  );

  useEffect(() => {
    listCategoryOptions()
      .then(setCategories)
      .catch(() => {});
  }, []);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const blob = await exportTokensBlob(usedFilter, expiredFilter);
      saveAs(blob, `tokens-${new Date().toISOString().slice(0, 10)}.xlsx`);
      toast.success("Berhasil export data token");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal export data token"));
    } finally {
      setIsExporting(false);
    }
  };

  const handleGenerate = async (count: number, startDate: string, endDate: string) => {
    if (count < 1 || !startDate || !endDate) {
      toast.error("Lengkapi jumlah token, tanggal aktif, dan tanggal kedaluwarsa");
      return;
    }
    setIsGenerating(true);
    try {
      const res = await generateTokens(count, startDate, endDate);
      toast.success(getApiSuccessMessage(res, `Berhasil generate ${count} token`));
      setIsGenerateOpen(false);
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal generate token"));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSendForm = async (data: SendTokenByFormRequest) => {
    setIsSending(true);
    try {
      const res = await sendTokenByForm(data);
      toast.success(getApiSuccessMessage(res, "Berhasil mengirimkan token"));
      setIsSendOpen(false);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal mengirimkan token"));
    } finally {
      setIsSending(false);
    }
  };

  const handleSendExcel = async (file: File | null, categoryClassId: number) => {
    if (!file || !categoryClassId) {
      toast.error("Pilih file Excel dan kategori kelas terlebih dahulu");
      return;
    }
    setIsSending(true);
    try {
      const res = await sendTokenByExcel(file, categoryClassId);
      toast.success(getApiSuccessMessage(res, "Berhasil mengirimkan token via Excel"));
      setIsSendOpen(false);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal mengirimkan token via Excel"));
    } finally {
      setIsSending(false);
    }
  };

  return {
    tokens: result?.items ?? [],
    pagination: result?.pagination,
    isLoading,
    error,
    searchTerm,
    setSearchTerm: (value: string) => { setSearchTerm(value); setCurrentPage(1); },
    usedFilter,
    setUsedFilter: (v: string) => {
      setUsedFilter(v);
      setCurrentPage(1);
    },
    expiredFilter,
    setExpiredFilter: (v: string) => {
      setExpiredFilter(v);
      setCurrentPage(1);
    },
    currentPage: result?.pagination?.current_page ?? currentPage,
    setCurrentPage,
    refetch,
    isExporting,
    handleExport,
    isGenerateOpen,
    setIsGenerateOpen,
    isGenerating,
    handleGenerate,
    isSendOpen,
    setIsSendOpen,
    isSending,
    categories,
    handleSendForm,
    handleSendExcel,
  };
}
