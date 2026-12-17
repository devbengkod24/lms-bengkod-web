import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import type { PathCategoryDropdownItem } from "@/app/interface/PathCategory";
import { loadFormCategoryOptions, loadLearningPathForm, saveLearningPath } from "../services/learningPathService";
import { emptyForm } from "../utils/learningPathForm";
import type { ImageField, LearningPathFormValues } from "../types";

export function useLearningPathForm(editing: boolean) {
  const router = useRouter();
  const params = useParams<{ user?: string; id?: string }>();
  const userRole = params?.user || "admin";
  const listUrl = `/dashboard/${userRole}/learning-path`;
  const id = editing ? Number(params?.id) : undefined;

  const [form, setForm] = useState<LearningPathFormValues>(emptyForm);
  const [categoryOptions, setCategoryOptions] = useState<PathCategoryDropdownItem[]>([]);
  const [picker, setPicker] = useState<ImageField | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(editing);
  const [savedName, setSavedName] = useState("");

  useEffect(() => {
    loadFormCategoryOptions().then(options => {
      if (options) setCategoryOptions(options);
    });
  }, []);

  useEffect(() => {
    if (id === undefined) return;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const values = await loadLearningPathForm(id);
        setSavedName(values.name);
        setForm(values);
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Gagal memuat detail learning path"));
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const setField = <K extends keyof LearningPathFormValues>(key: K, value: LearningPathFormValues[K]) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const selectImage = (url: string) => {
    if (picker) setField(picker, url);
    setPicker(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      setIsSubmitting(true);
      toast.success(await saveLearningPath(form, id));
      setTimeout(() => router.push(editing ? `${listUrl}/` : listUrl), 1000);
    } catch (error) {
      toast.error(getApiErrorMessage(error, editing ? "Gagal edit learning path" : "Gagal tambah learning path"));
      setIsSubmitting(false);
    }
  };

  return {
    id, form, setField, categoryOptions, picker, setPicker, selectImage, isLoading, isSubmitting, savedName,
    handleSubmit, listUrl,
  };
}
