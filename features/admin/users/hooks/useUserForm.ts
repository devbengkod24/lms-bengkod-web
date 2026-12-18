"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { findUser, saveUser } from "../services/userService";
import { USER_ROLE_CONFIG } from "../utils/userConfig";
import type { UserFormValues, UserRoleKind } from "../types";

const EMPTY_FORM: UserFormValues = {
  identityCode: "",
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  signature: null,
  isActive: true,
};

export function useUserForm(kind: UserRoleKind) {
  const config = USER_ROLE_CONFIG[kind];
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const editIdRaw = searchParams.get(config.editIdParam);
  const statusParam = searchParams.get("status");
  const isEditing = statusParam !== null || editIdRaw !== null;
  const editId = editIdRaw ? Number(editIdRaw) : undefined;

  const listUrl = pathname.replace(/\/tambah$/, "") || `/dashboard/admin/pengguna/${kind}`;

  const [form, setForm] = useState<UserFormValues>(EMPTY_FORM);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const requestKey = kind + ":" + editIdRaw + ":" + attempt;
  const [loadedKey, setLoadedKey] = useState("");
  const isLoading = isEditing && loadedKey !== requestKey;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLock = useRef(false);

  useEffect(() => {
    setLoadError(false);
    setForm(EMPTY_FORM);
    if (!isEditing) return;
    if (!editId || !Number.isSafeInteger(editId) || editId < 1 || !editIdRaw) {
      setLoadError(true);
      return;
    }
    let cancelled = false;
    setLoadedKey("");
    findUser(kind, editIdRaw)
      .then((data) => {
        if (cancelled) return;
        setForm(data);
        setLoadedKey(requestKey);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(true);
        toast.error(getApiErrorMessage(err, `Gagal memuat data ${config.label.toLowerCase()}`));
      });
    return () => {
      cancelled = true;
    };
  }, [kind, editIdRaw, editId, isEditing, config.label, requestKey]);

  const updateField = <K extends keyof UserFormValues>(key: K, value: UserFormValues[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLock.current || loadError || isLoading) return;

    if (!form.identityCode.trim() || !form.name.trim() || !form.email.trim()) {
      toast.error("Mohon lengkapi seluruh kolom wajib");
      return;
    }

    if (!isEditing && form.password.length < 8) {
      toast.error("Password harus minimal 8 karakter");
      return;
    }

    if (isEditing && form.password && form.password.length < 8) {
      toast.error("Password baru harus minimal 8 karakter");
      return;
    }

    if ((form.password || form.confirmPassword) && form.password !== form.confirmPassword) {
      toast.error("Konfirmasi password tidak sesuai");
      return;
    }

    submitLock.current = true;
    setIsSubmitting(true);
    try {
      const res = await saveUser(kind, form, editId);
      const fallback = isEditing
        ? `Berhasil memperbarui ${config.label}`
        : `Berhasil menambahkan ${config.label}`;
      toast.success(getApiSuccessMessage(res, fallback));
      router.push(listUrl);
    } catch (err) {
      const fallback = isEditing
        ? `Gagal memperbarui ${config.label}`
        : `Gagal menambahkan ${config.label}`;
      toast.error(getApiErrorMessage(err, fallback));
    } finally {
      submitLock.current = false;
      setIsSubmitting(false);
    }
  };

  return {
    config,
    isEditing,
    isLoading,
    loadError,
    retryLoad: () => setAttempt((value) => value + 1),
    isSubmitting,
    form,
    updateField,
    handleSubmit,
    listUrl,
  };
}
