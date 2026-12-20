"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useDashboardRouteRole } from "@/app/lib/useDashboardRouteRole";
import { toast } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import type { SelectPath } from "@/app/interface/SelectData";
import type { ClassroomForm, PremiumOptions } from "../types";
import { createClassroom, loadPaths, loadPremiumOptions } from "../services/classroomService";
import { initialFreeForm, initialPremiumForm } from "../utils/classroomForm";

export function useFreeClassroom() {
  const [formData, setFormData] = useState(initialFreeForm);
  const [selectPathApi, setSelectPathApi] = useState<SelectPath[]>([]);

  useEffect(() => {
    loadPaths().then(setSelectPathApi).catch(() => setSelectPathApi([]));
  }, []);

  return { formData, setFormData, selectPathApi };
}

export function usePremiumClassroom() {
  const [formData, setFormData] = useState(initialPremiumForm);
  const [options, setOptions] = useState<PremiumOptions>({ paths: [], categories: [], lectures: [] });

  useEffect(() => {
    loadPremiumOptions().then(setOptions).catch(() => {
      // Keep the initial empty dropdowns if any of the three requests fails.
    });
  }, []);

  return { formData, setFormData, options };
}

export function useClassroomSubmit(formData: ClassroomForm) {
  const userRole = useDashboardRouteRole();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    try {
      const response = await createClassroom(formData);
      const kind = formData.is_free ? "free" : "premium";
      toast.success(getApiSuccessMessage(response, `Berhasil tambah kelas ${kind}`));
      router.push(`/dashboard/${userRole}/kelas`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menambah kelas. Silakan coba lagi."));
    } finally {
      setIsLoading(false);
    }
  }

  return { isLoading, handleSubmit, cancel: () => router.back() };
}
