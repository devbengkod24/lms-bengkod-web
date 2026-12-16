import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { loadPathCategory, savePathCategory } from "../services/pathCategoryService";
import { toPathCategoryForm } from "../utils/pathCategoryForm";

export function usePathCategoryForm(editing: boolean) {
  const router = useRouter();
  const params = useParams<{ user?: string; "id-kategori"?: string }>();
  const userRole = params?.user || "admin";
  const listUrl = `/dashboard/${userRole}/kategori-learning-path`;
  const id = editing ? Number(params["id-kategori"]) : undefined;

  const [form, setForm] = useState(() => toPathCategoryForm());
  const [isLoading, setIsLoading] = useState(editing);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    loadPathCategory(id)
      .then(category => {
        if (category) setForm(toPathCategoryForm(category));
      })
      .catch(error => toast.error(getApiErrorMessage(error, "Gagal mendapatkan data kategori learning path")))
      .finally(() => setIsLoading(false));
  }, [id]);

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
    if (!form.name.trim()) {
      toast.error("Nama kategori wajib diisi");
      return;
    }

    try {
      setIsSubmitting(true);
      toast.success(await savePathCategory(form, id));
      setTimeout(() => router.push(listUrl), 1000);
    } catch (error) {
      const fallback = editing ? "Gagal simpan kategori learning path" : "Gagal tambah kategori learning path";
      toast.error(getApiErrorMessage(error, fallback));
      setIsSubmitting(false);
    }
  };

  return { form, isLoading, isSubmitting, handleNameChange, handleDescriptionChange, handleSubmit, listUrl };
}
