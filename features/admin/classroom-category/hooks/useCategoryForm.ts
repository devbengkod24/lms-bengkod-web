import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { readTableQuery, tableQueryString } from "@/features/shared/hooks/tableQuery";
import { useDashboardRouteRole } from "@/app/lib/useDashboardRouteRole";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { loadCategory, saveCategory } from "../services/classroomCategoryService";
import { toCategoryForm } from "../utils/categoryForm";

export function useCategoryForm(editing: boolean) {
  const router = useRouter();
  const params = useParams<{ "id-kategori"?: string }>();
  const userRole = useDashboardRouteRole();
  const { search, page } = readTableQuery(useSearchParams());
  const listUrl = `/dashboard/${userRole}/kategori-kelas` + tableQueryString(search, page);
  const id = editing ? Number(params["id-kategori"]) : undefined;
  const [form, setForm] = useState(() => toCategoryForm());
  const [isLoading, setIsLoading] = useState(editing);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (id === undefined) return;
    setIsLoading(true);
    loadCategory(id)
      .then(category => {
        if (category) setForm(toCategoryForm(category));
      })
      .catch(error => toast.error(getApiErrorMessage(error, "Gagal mendapatkan data kategori kelas")))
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
      const message = await saveCategory(form, id);
      toast.success(message);
      setTimeout(() => router.push(listUrl), 1000);
    } catch (error) {
      const fallback = editing ? "Gagal simpan kategori kelas" : "Gagal tambah kategori kelas";
      toast.error(getApiErrorMessage(error, fallback));
      setIsSubmitting(false);
    }
  };

  return { form, isLoading, isSubmitting, handleNameChange, handleDescriptionChange, handleSubmit, listUrl };
}
