import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { loadAllCourses, loadLearningItemEdit, saveLearningItem } from "../services/learningItemService";
import { INVALID_ITEM_MESSAGE, validateLearningItem } from "../utils/learningItem";
import { canSubmitLoaded } from "../utils/loadError";
import type { CourseOption, LearningItemErrors, LearningItemFormValues, LoadErrorKind } from "../types";

export function useLearningItemForm(editing: boolean) {
  const params = useParams<{ user?: string; id?: string; learningItemId?: string }>();
  const pathId = Number(params?.id);
  const itemId = editing ? Number(params?.learningItemId) : undefined;
  const pathUrl = `/dashboard/${params?.user || "admin"}/learning-path/${params?.id}`;

  const [form, setForm] = useState<LearningItemFormValues>({ title: "", description: "", course_id: 0 });
  const [courses, setCourses] = useState<CourseOption[]>([{ id: 0, title: "" }]);
  const [errors, setErrors] = useState<LearningItemErrors>({});
  const [isLoading, setIsLoading] = useState(editing);
  const [loadError, setLoadError] = useState<LoadErrorKind | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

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
      try {
        setCourses(await loadAllCourses());
      } catch {
        // perilaku lama: galat memuat kursus ditelan
      }
    };
    fetchAdd();
  }, [pathId, itemId, reloadKey]);

  const retryLoad = () => setReloadKey(key => key + 1);

  const setField = <K extends keyof LearningItemFormValues>(key: K, value: LearningItemFormValues[K]) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmitLoaded(editing, isLoading, loadError !== null)) return;
    if (!editing) {
      const next = validateLearningItem(form);
      setErrors(next);
      if (Object.keys(next).length > 0) {
        toast.error(INVALID_ITEM_MESSAGE);
        return;
      }
    }
    try {
      toast.success(await saveLearningItem(pathId, form, itemId));
      window.location.href = editing ? "./../" : "./";
    } catch (error) {
      toast.error(getApiErrorMessage(error, editing ? "Gagal edit learning path" : "Gagal tambah learning path"));
    }
  };

  return { form, setField, courses, errors, handleSubmit, isLoading, loadError, retryLoad, retried: reloadKey > 0, pathUrl };
}
