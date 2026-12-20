import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDashboardRouteRole } from "@/app/lib/useDashboardRouteRole";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { loadAllCourses, loadLearningItemEdit, saveLearningItem } from "../services/learningItemService";
import { validateLearningItem } from "../utils/learningItem";
import { canSubmitLoaded, loadErrorKind } from "../utils/loadError";
import type { CourseOption, LearningItemErrors, LearningItemFormValues, LoadErrorKind } from "../types";

export function useLearningItemForm(editing: boolean) {
  const params = useParams<{ id?: string; learningItemId?: string }>();
  const router = useRouter();
  const pathId = Number(params?.id);
  const itemId = editing ? Number(params?.learningItemId) : undefined;
  const pathUrl = `/dashboard/${useDashboardRouteRole()}/learning-path/${params?.id}`;

  const [form, setForm] = useState<LearningItemFormValues>({ title: "", description: "", course_id: 0 });
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [errors, setErrors] = useState<LearningItemErrors>({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<LoadErrorKind | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (itemId !== undefined) {
      setIsLoading(true);
      loadLearningItemEdit(pathId, itemId).then(result => {
        if (result.status === "ready") {
          setForm(result.value.form);
          setCourses(result.value.courses);
          setLoadError(null);
        } else {
          setLoadError(result.kind);
          if (result.message) toast.error(result.message);
        }
        setIsLoading(false);
      });
      return;
    }
    const fetchAdd = async () => {
      setIsLoading(true);
      try {
        const all = await loadAllCourses();
        if (all) setCourses(all);
        setLoadError(all ? null : "other");
      } catch (error) {
        setLoadError(loadErrorKind(error));
      } finally {
        setIsLoading(false);
      }
    };
    fetchAdd();
  }, [pathId, itemId, reloadKey]);

  const retryLoad = () => setReloadKey(key => key + 1);

  const setField = <K extends keyof LearningItemFormValues>(key: K, value: LearningItemFormValues[K]) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting || !canSubmitLoaded(editing, isLoading, loadError !== null)) return;
    if (!editing) {
      const next = validateLearningItem(form);
      setErrors(next);
      const firstError = next.title ?? next.description;
      if (firstError) {
        toast.error(firstError);
        return;
      }
    }
    try {
      setIsSubmitting(true);
      toast.success(await saveLearningItem(pathId, form, itemId));
      setTimeout(() => router.push(pathUrl), 1000);
    } catch (error) {
      toast.error(getApiErrorMessage(error, editing ? "Gagal edit learning item" : "Gagal tambah learning item"));
      setIsSubmitting(false);
    }
  };

  return { form, setField, courses, errors, handleSubmit, isSubmitting, isLoading, loadError, retryLoad, retried: reloadKey > 0, pathUrl };
}
