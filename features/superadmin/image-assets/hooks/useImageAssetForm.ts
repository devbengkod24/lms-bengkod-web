"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { findImageAsset, saveImageAsset } from "../services/imageAssetService";

const MAX_FILE_BYTES = 10 * 1024 * 1024;

export function useImageAssetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("idImage");
  const statusParam = searchParams.get("status");
  const isEditing = Boolean(editId && statusParam);

  const listUrl = "/dashboard/superadmin/aset-gambar";

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [existingUrl, setExistingUrl] = useState("");
  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLock = useRef(false);

  useEffect(() => {
    if (!isEditing || !editId) return;
    let cancelled = false;
    setIsLoading(true);
    findImageAsset(editId)
      .then((item) => {
        if (!cancelled) {
          setTitle(item.title);
          setDescription(item.description);
          setExistingUrl(item.fullUrl);
        }
      })
      .catch((err) => {
        toast.error(getApiErrorMessage(err, "Gagal memuat data gambar"));
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isEditing, editId]);

  const selectFile = (selected: File | null) => {
    if (!selected) return;
    if (selected.size > MAX_FILE_BYTES) {
      toast.error("Ukuran file melebihi batas maksimal (10 MB)");
      return;
    }
    setFile(selected);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLock.current) return;

    if (!title.trim()) {
      toast.error("Judul gambar wajib diisi");
      return;
    }

    if (!isEditing && !file) {
      toast.error("Berkas gambar wajib dipilih");
      return;
    }

    submitLock.current = true;
    setIsSubmitting(true);
    try {
      const res = await saveImageAsset(title, description, file, isEditing ? editId : null);
      const fallback = isEditing
        ? "Berhasil memperbarui aset gambar"
        : "Berhasil mengunggah aset gambar";
      toast.success(getApiSuccessMessage(res, fallback));
      router.push(listUrl);
    } catch (err) {
      const fallback = isEditing
        ? "Gagal memperbarui aset gambar"
        : "Gagal mengunggah aset gambar";
      toast.error(getApiErrorMessage(err, fallback));
    } finally {
      submitLock.current = false;
      setIsSubmitting(false);
    }
  };

  return {
    isEditing,
    isLoading,
    isSubmitting,
    title,
    setTitle,
    description,
    setDescription,
    file,
    existingUrl,
    selectFile,
    handleSubmit,
    listUrl,
  };
}
