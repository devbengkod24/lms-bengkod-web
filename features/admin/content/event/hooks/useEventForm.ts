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
  const isEditing = Boolean(eventId);
  const role = pathname.split("/")[2] || "admin";
  const listUrl = `/dashboard/${role}/event`;

  const [form, setForm] = useState<EventFormValues>(EMPTY_FORM);
  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLock = useRef(false);

  useEffect(() => {
    if (!eventId) return;
    let cancelled = false;
    setIsLoading(true);
    findEvent(eventId)
      .then((data) => {
        if (!cancelled) setForm(data);
      })
      .catch((err) => {
        toast.error(getApiErrorMessage(err, "Gagal memuat data event"));
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [eventId]);

  const updateField = <K extends keyof EventFormValues>(
    key: K,
    value: EventFormValues[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLock.current) return;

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
    isSubmitting,
    form,
    updateField,
    handleSubmit,
    listUrl,
  };
}
