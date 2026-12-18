"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { findEvent, saveEvent } from "../services/eventService";
import type { EventFormValues } from "../types";

const EMPTY_FORM: EventFormValues = {
  title: "",
  description: "",
  dateEvent: "",
  posterUrl: "",
};

export function useEventForm(eventId?: number) {
  const router = useRouter();
  const pathname = usePathname();
  const isEditing = eventId !== undefined;
  const role = pathname.split("/")[2] || "admin";
  const listUrl = `/dashboard/${role}/event`;

  const [form, setForm] = useState<EventFormValues>(EMPTY_FORM);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const requestKey = String(eventId) + ":" + attempt;
  const [loadedKey, setLoadedKey] = useState("");
  const isLoading = isEditing && loadedKey !== requestKey;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLock = useRef(false);

  useEffect(() => {
    setLoadError(false);
    setForm(EMPTY_FORM);
    if (!isEditing) return;
    if (!eventId || !Number.isSafeInteger(eventId) || eventId < 1) {
      setLoadError(true);
      return;
    }
    let cancelled = false;
    setLoadedKey("");
    findEvent(eventId)
      .then((data) => {
        if (cancelled) return;
        setForm(data);
        setLoadedKey(requestKey);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(true);
        toast.error(getApiErrorMessage(err, "Gagal memuat data event"));
      });
    return () => {
      cancelled = true;
    };
  }, [eventId, isEditing, requestKey]);

  const updateField = <K extends keyof EventFormValues>(
    key: K,
    value: EventFormValues[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLock.current || loadError || isLoading) return;

    if (!form.title.trim() || !form.dateEvent || !form.description.trim()) {
      toast.error("Judul, tanggal, dan deskripsi event wajib diisi");
      return;
    }

    if (!form.posterUrl.trim()) {
      toast.error("Poster event wajib dipilih");
      return;
    }

    submitLock.current = true;
    setIsSubmitting(true);
    try {
      const res = await saveEvent(form, eventId);
      const fallback = isEditing ? "Berhasil memperbarui event" : "Berhasil menambahkan event";
      toast.success(getApiSuccessMessage(res, fallback));
      router.push(listUrl);
    } catch (err) {
      const fallback = isEditing ? "Gagal memperbarui event" : "Gagal menambahkan event";
      toast.error(getApiErrorMessage(err, fallback));
    } finally {
      submitLock.current = false;
      setIsSubmitting(false);
    }
  };

  return {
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
