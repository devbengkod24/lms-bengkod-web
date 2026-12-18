"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { listImageAssets, removeImageAsset } from "../services/imageAssetService";
import type { ImageAssetItem, ImageFormatFilter, ImagePaginationMeta } from "../types";

export function useImageAssetList() {
  const [images, setImages] = useState<ImageAssetItem[]>([]);
  const [pagination, setPagination] = useState<ImagePaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formatFilter, setFormatFilter] = useState<ImageFormatFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [previewItem, setPreviewItem] = useState<ImageAssetItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<ImageAssetItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchImages = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await listImageAssets(searchTerm, currentPage, 10);
      setImages(result.items);
      setPagination(result.pagination);
    } catch (err) {
      setError(getApiErrorMessage(err, "Gagal memuat data aset gambar."));
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, currentPage]);

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  const filteredImages = useMemo(() => {
    if (formatFilter === "all") return images;
    return images.filter((img) => {
      const target = (img.file || img.fullUrl).toLowerCase();
      if (formatFilter === "jpg") {
        return target.endsWith(".jpg") || target.endsWith(".jpeg");
      }
      return target.endsWith(`.${formatFilter}`);
    });
  }, [images, formatFilter]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      const res = await removeImageAsset(itemToDelete.id);
      toast.success(
        getApiSuccessMessage(res, `Berhasil menghapus gambar ${itemToDelete.title}`),
      );
      setItemToDelete(null);
      await fetchImages();
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, `Gagal menghapus gambar ${itemToDelete.title}`),
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    images: filteredImages,
    pagination,
    isLoading,
    error,
    searchTerm,
    formatFilter,
    setFormatFilter,
    currentPage,
    setCurrentPage,
    handleSearchChange,
    refetch: fetchImages,
    previewItem,
    setPreviewItem,
    itemToDelete,
    isDeleting,
    openDeleteModal: setItemToDelete,
    closeDeleteModal: () => {
      if (!isDeleting) setItemToDelete(null);
    },
    confirmDelete,
  };
}
