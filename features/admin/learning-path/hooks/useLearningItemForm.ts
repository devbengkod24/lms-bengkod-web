import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import {
  loadAllCourses,
  loadFirstPageCourses,
  loadLearningItemForm,
  saveLearningItem,
} from "../services/learningItemService";
import { INVALID_ITEM_MESSAGE, validateLearningItem } from "../utils/learningItem";
import type { CourseOption, LearningItemErrors, LearningItemFormValues } from "../types";

export function useLearningItemForm(editing: boolean) {
  const params = useParams<{ id?: string; learningItemId?: string }>();
  const pathId = Number(params?.id);
  const itemId = editing ? Number(params?.learningItemId) : undefined;

  const [form, setForm] = useState<LearningItemFormValues>({ title: "", description: "", course_id: 0 });
  const [courses, setCourses] = useState<CourseOption[]>([{ id: 0, title: "" }]);
  const [errors, setErrors] = useState<LearningItemErrors>({});

  useEffect(() => {
    if (itemId !== undefined) {
      // perilaku lama: tanpa try/catch, galat memuat tidak ditangani (fix/ terpisah)
      const fetchEdit = async () => {
        setForm(await loadLearningItemForm(pathId, itemId));
        setCourses(await loadFirstPageCourses());
      };
      fetchEdit();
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
  }, [pathId, itemId]);

  const setField = <K extends keyof LearningItemFormValues>(key: K, value: LearningItemFormValues[K]) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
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

  return { form, setField, courses, errors, handleSubmit };
}
