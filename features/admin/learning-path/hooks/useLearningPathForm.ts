import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDashboardRouteRole } from "@/app/lib/useDashboardRouteRole";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import type { PathCategoryDropdownItem } from "@/app/interface/PathCategory";
import { loadFormCategoryOptions, loadLearningPathForm, saveLearningPath } from "../services/learningPathService";
import { emptyForm } from "../utils/learningPathForm";
import { canSubmitLoaded } from "../utils/loadError";
import type { ImageField, LearningPathFormValues, LoadErrorKind } from "../types";

export function useLearningPathForm(editing: boolean) {
  const router = useRouter();
  const params = useParams<{ id?: string }>();
  const userRole = useDashboardRouteRole();
  const listUrl = `/dashboard/${userRole}/learning-path`;
  const id = editing ? Number(params?.id) : undefined;

  const [form, setForm] = useState<LearningPathFormValues>(emptyForm);
  const [categoryOptions, setCategoryOptions] = useState<PathCategoryDropdownItem[] | null>();
  const [picker, setPicker] = useState<ImageField | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(editing);
  const [savedName, setSavedName] = useState("");
  const [loadError, setLoadError] = useState<LoadErrorKind | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    loadFormCategoryOptions().then(options => setCategoryOptions(options ?? null));
  }, []);

  useEffect(() => {
    if (id === undefined) return;
    setIsLoading(true);
    loadLearningPathForm(id).then(result => {
      if (result.status === "ready") {
        setSavedName(result.value.name);
        setForm(result.value);
        setLoadError(null);
      } else {
        setLoadError(result.kind);
        if (result.message) toast.error(result.message);
      }
      setIsLoading(false);
    });
  }, [id, reloadKey]);

  const retryLoad = () => setReloadKey(key => key + 1);

  const setField = <K extends keyof LearningPathFormValues>(key: K, value: LearningPathFormValues[K]) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const selectImage = (url: string) => {
    if (picker) setField(picker, url);
    setPicker(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmitLoaded(editing, isLoading, loadError !== null)) return;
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
    loadError, retryLoad, retried: reloadKey > 0, handleSubmit, listUrl,
  };
}
