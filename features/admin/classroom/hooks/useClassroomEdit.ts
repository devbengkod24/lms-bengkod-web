"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDashboardRouteRole } from "@/app/lib/useDashboardRouteRole";
import { toast } from "react-toastify";
import type { SelectPath } from "@/app/interface/SelectData";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import type { ClassroomForm } from "../types";
import type { ClassroomDetail } from "../types/classroomEdit";
import { loadPaths } from "../services/classroomService";
import { loadAssistantItems, loadClassroomDetail, updateClassroom } from "../services/classroomEditService";
import { initialFreeForm } from "../utils/classroomForm";
import { freeEditForm, premiumEditForm } from "../utils/classroomEdit";
import { usePremiumClassroom } from "./useClassroomForm";
import { useAssistantSearch } from "./useAssistantSearch";
import { useLectureSearch } from "./useLectureSearch";

function useClassroomEdit(
  formData: ClassroomForm,
  populate: (data: ClassroomDetail) => void | Promise<void>,
) {
  const params = useParams();
  const router = useRouter();
  const userRole = useDashboardRouteRole();
  const classroomId = String(params.detail);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const isFree = formData.is_free;

  useEffect(() => {
    if (!classroomId) return;
    async function fetchDetail() {
      try {
        const detail = await loadClassroomDetail(classroomId, !isFree);
        await populate(detail);
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Gagal memuat data kelas. Silakan coba lagi."), { autoClose: 6000 });
        router.back();
      } finally {
        setIsFetching(false);
      }
    }
    fetchDetail();
  }, [classroomId, isFree, populate, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    try {
      const response = await updateClassroom(classroomId, formData);
      const kind = isFree ? "free" : "premium";
      toast.success(getApiSuccessMessage(response, `Berhasil update kelas ${kind}`));
      router.push(`/dashboard/${userRole}/kelas`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal update kelas. Silakan coba lagi."));
    } finally {
      setIsLoading(false);
    }
  }

  return { router, isLoading, isFetching, handleSubmit };
}

export function useFreeClassroomEdit() {
  const classroomId = String(useParams().detail);
  const [formData, setFormData] = useState(initialFreeForm);
  const [selectPathApi, setSelectPathApi] = useState<SelectPath[]>([]);

  useEffect(() => {
    loadPaths().then(setSelectPathApi).catch(() => {
      // Keep the current options when the lookup fails.
    });
  }, [classroomId]);

  const populate = useCallback((data: ClassroomDetail) => setFormData(freeEditForm(data)), []);
  const edit = useClassroomEdit(formData, populate);
  return { ...edit, formData, setFormData, selectPathApi };
}

export function usePremiumClassroomEdit() {
  const { options, formData, setFormData } = usePremiumClassroom();
  const lecture = useLectureSearch(options.lectures);
  const assistants = useAssistantSearch(setFormData);
  const { setLectureSearch } = lecture;
  const { setSelectedAssistantItems } = assistants;

  const populate = useCallback(async (data: ClassroomDetail) => {
    const form = premiumEditForm(data);
    setFormData(form);
    if (data.lecture?.name) setLectureSearch(data.lecture.name);
    setSelectedAssistantItems(await loadAssistantItems(data.assistants, form.assistants));
  }, [setFormData, setLectureSearch, setSelectedAssistantItems]);

  const edit = useClassroomEdit(formData, populate);
  return { ...edit, formData, setFormData, options, lecture, assistants };
}
