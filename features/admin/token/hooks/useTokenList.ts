"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { saveAs } from "file-saver";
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
import type { ClassroomCategoryOption, TokenItem, TokenPaginationMeta } from "../types";
import type { SendTokenByFormRequest } from "@/app/interface/Tokens";

export function useTokenList() {
  const [tokens, setTokens] = useState<TokenItem[]>([]);
  const [pagination, setPagination] = useState<TokenPaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [usedFilter, setUsedFilter] = useState("");
  const [expiredFilter, setExpiredFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const [isExporting, setIsExporting] = useState(false);
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSendOpen, setIsSendOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [categories, setCategories] = useState<ClassroomCategoryOption[]>([]);

  const fetchTokens = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await listTokens(usedFilter, expiredFilter, currentPage, 10);
      setTokens(result.items);
      setPagination(result.pagination);
      setSelectedIds([]);
    } catch (err) {
      setError(getApiErrorMessage(err, "Gagal memuat data token."));
    } finally {
      setIsLoading(false);
    }
  }, [usedFilter, expiredFilter, currentPage]);

  useEffect(() => {
    fetchTokens();
  }, [fetchTokens]);

  useEffect(() => {
    listCategoryOptions()
      .then(setCategories)
      .catch(() => {});
  }, []);

  const filteredTokens = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return tokens;
    return tokens.filter((t) => t.token.toLowerCase().includes(q));
  }, [tokens, searchTerm]);

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredTokens.length && filteredTokens.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredTokens.map((t) => t.id));
    }
  };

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
      await fetchTokens();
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
    tokens: filteredTokens,
    pagination,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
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
    currentPage,
    setCurrentPage,
    selectedIds,
    toggleSelect,
    toggleSelectAll,
    refetch: fetchTokens,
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
