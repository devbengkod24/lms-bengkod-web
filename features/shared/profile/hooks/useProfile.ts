"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import {
  fetchUserProfile,
  updateAssistantPhone,
  updateUserPassword,
} from "../services/profileService";
import type { UserProfile } from "../types";

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [retypePassword, setRetypePassword] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const [phoneInput, setPhoneInput] = useState("");
  const [isSavingPhone, setIsSavingPhone] = useState(false);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchUserProfile();
      setProfile(data);
      setPhoneInput(data.phone ?? "");
    } catch (err) {
      setError(getApiErrorMessage(err, "Gagal memuat data profil."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const resetPasswordForm = () => {
    setOldPassword("");
    setNewPassword("");
    setRetypePassword("");
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingPassword) return;

    if (!oldPassword || !newPassword || !retypePassword) {
      toast.error("Semua kolom password harus diisi!");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password baru harus terdiri dari minimal 8 karakter!");
      return;
    }
    if (newPassword !== retypePassword) {
      toast.error("Konfirmasi password tidak sesuai!");
      return;
    }

    setIsSavingPassword(true);
    try {
      const res = await updateUserPassword(oldPassword, newPassword, retypePassword);
      toast.success(getApiSuccessMessage(res, "Berhasil memperbarui password"));
      resetPasswordForm();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal memperbarui password"));
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleSavePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingPhone) return;

    const trimmed = phoneInput.trim();
    const cleaned = trimmed.replace(/[\s-]/g, "");
    if (cleaned !== "") {
      const normalized = cleaned.startsWith("+62")
        ? `0${cleaned.slice(3)}`
        : cleaned.startsWith("62")
          ? `0${cleaned.slice(2)}`
          : cleaned;
      if (!/^08\d{8,13}$/.test(normalized)) {
        toast.error(
          "Nomor telepon harus berupa nomor HP/WhatsApp Indonesia yang valid (08... / +628..., 10-15 digit).",
        );
        return;
      }
    }

    setIsSavingPhone(true);
    try {
      const res = await updateAssistantPhone(cleaned === "" ? null : trimmed);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const updatedPhone: string | null = (res as any)?.data?.phone ?? null;
      setProfile((prev) => (prev ? { ...prev, phone: updatedPhone } : prev));
      setPhoneInput(updatedPhone ?? "");
      toast.success(getApiSuccessMessage(res, "Berhasil memperbarui nomor telepon"));
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gagal memperbarui nomor telepon"));
    } finally {
      setIsSavingPhone(false);
    }
  };

  return {
    profile,
    isLoading,
    error,
    reload: loadProfile,
    oldPassword,
    setOldPassword,
    newPassword,
    setNewPassword,
    retypePassword,
    setRetypePassword,
    isSavingPassword,
    resetPasswordForm,
    handleSavePassword,
    phoneInput,
    setPhoneInput,
    isSavingPhone,
    handleSavePhone,
  };
}
