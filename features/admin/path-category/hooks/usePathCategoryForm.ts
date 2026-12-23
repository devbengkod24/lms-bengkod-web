import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { readTableQuery, tableQueryString } from "@/features/shared/hooks/tableQuery";
import { useDashboardRouteRole } from "@/app/lib/useDashboardRouteRole";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { loadPathCategoryForm, savePathCategory } from "../services/pathCategoryService";
import { canSubmitPathCategory, toPathCategoryForm } from "../utils/pathCategoryForm";
import type { LoadErrorKind } from "../types";
import { usePathCategoryImage } from "./usePathCategoryImage";

export function usePathCategoryForm(editing: boolean) {
  const router = useRouter();
  const params = useParams<{ "id-kategori"?: string }>();
  const userRole = useDashboardRouteRole();
  const { search, page } = readTableQuery(useSearchParams());
  const listUrl = `/dashboard/${userRole}/kategori-learning-path` + tableQueryString(search, page);
  const id = editing ? Number(params["id-kategori"]) : undefined;

  const [form, setForm] = useState(() => toPathCategoryForm());
  const [isLoading, setIsLoading] = useState(editing);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<LoadErrorKind | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [savedImageUrl, setSavedImageUrl] = useState<string | null>(null);
  const image = usePathCategoryImage(savedImageUrl);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    loadPathCategoryForm(id).then(result => {
      if (result.status === "ready") {
        setForm(result.form);
        setSavedImageUrl(result.imageUrl);
        setLoadError(null);
      } else {
        setLoadError(result.kind);
        if (result.message) toast.error(result.message);
      }
      setIsLoading(false);
    });
  }, [id, reloadKey]);

  const retryLoad = () => setReloadKey(key => key + 1);

  const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    const name = event.target.value;
    setForm(prev => ({ ...prev, name }));
  };

  const handleDescriptionChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const description = event.target.value;
    setForm(prev => ({ ...prev, description }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmitPathCategory(editing, isLoading, loadError !== null)) return;
    if (!form.name.trim()) {
      toast.error("Nama kategori wajib diisi");
      return;
    }

    try {
      setIsSubmitting(true);
      toast.success(await savePathCategory(form, id, image.change));
      setTimeout(() => router.push(listUrl), 1000);
    } catch (error) {
      const fallback = editing ? "Gagal simpan kategori learning path" : "Gagal tambah kategori learning path";
      toast.error(getApiErrorMessage(error, fallback));
      setIsSubmitting(false);
    }
  };

  return {
    form, image, isLoading, isSubmitting, loadError, retryLoad, retried: reloadKey > 0,
    handleNameChange, handleDescriptionChange, handleSubmit, listUrl,
  };
}
