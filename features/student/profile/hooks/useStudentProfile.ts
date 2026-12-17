"use client";

import { getProfile, putProfile } from "../services/profile";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import type { Profile } from "../types/profile";

export function useStudentProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);

  useEffect(() => {
    let active = true;
    getProfile().then(({ data }) => {
      if (!active) return;
      if (data) setProfile(data);
      else setLoadError(true);
    }).catch(() => { if (active) setLoadError(true); });
    return () => { active = false; };
  }, [attempt]);

  async function changePassword() {
    if (submitting.current || !oldPassword || newPassword.length < 8 || newPassword !== confirmation) return;
    submitting.current = true;
    setPending(true);
    try {
      const response = await putProfile(oldPassword, newPassword, confirmation);
      toast.success(getApiSuccessMessage(response, "Kata sandi berhasil diperbarui."));
      setOldPassword("");
      setNewPassword("");
      setConfirmation("");
      setConfirmOpen(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal memperbarui kata sandi."));
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  function retry() {
    setLoadError(false);
    setAttempt((value) => value + 1);
  }

  return { profile, loadError, retry, oldPassword, setOldPassword, newPassword, setNewPassword, confirmation, setConfirmation, confirmOpen, setConfirmOpen, pending, submitting, changePassword };
}
