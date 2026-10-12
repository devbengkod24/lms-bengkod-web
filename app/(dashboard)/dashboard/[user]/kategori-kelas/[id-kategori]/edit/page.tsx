"use client";

import React, { useEffect, useState } from "react";
import Input from "@/features/shared/components/Input";
import Button from "@/features/shared/components/Button";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import TextArea from "@/features/shared/components/TextArea";
import { useParams, useRouter } from "next/navigation";
import { ClassroomCategoryRequest } from "@/app/interface/ClasroomCategory";
import {
  getClassroomCategory,
  updateClassroomCategory,
} from "@/app/api/clasroomCategory";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import Link from "next/link";

const DashboardEditClasroomCategoryPage = () => {
  const router = useRouter();
  const params = useParams();
  const userRole = (params?.user as string) || "admin";
  const idClassroomCategory = Number(params["id-kategori"]);

  const [form, setForm] = useState<ClassroomCategoryRequest>({
    name: "",
    description: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, name: e.target.value }));
  };

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, description: e.target.value }));
  };

  const handlePostCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Nama kategori wajib diisi");
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await updateClassroomCategory(idClassroomCategory, form);
      toast.success(getApiSuccessMessage(response, "Berhasil simpan kategori kelas"));
      setTimeout(() => {
        router.push(`/dashboard/${userRole}/kategori-kelas`);
      }, 1000);
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Gagal simpan kategori kelas"));
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const fetchGetClasroomCategory = async () => {
      try {
        setIsLoading(true);
        const response = await getClassroomCategory(idClassroomCategory);
        if (response && response.data) {
          setForm({
            name: response.data.name || "",
            description: response.data.description || "",
          });
        }
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Gagal mendapatkan data kategori kelas"));
      } finally {
        setIsLoading(false);
      }
    };
    fetchGetClasroomCategory();
  }, [idClassroomCategory]);

  return (
    <>
      <div className="mb-4">
        <p className="font-semibold text-neutral2 text-base">Edit Data</p>
        <p className="text-neutral3 text-sm">Kategori Kelas</p>
      </div>

      <form onSubmit={handlePostCategory} className="w-full bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        {isLoading ? (
          <div className="py-8 text-center text-gray-500">
            Memuat data kategori kelas...
          </div>
        ) : (
          <>
            <div className="mb-4">
              <Input
                name="name"
                label="Nama Kategori Kelas"
                type="text"
                value={form.name}
                onChange={handleTitleChange}
                required
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Deskripsi (Opsional)
              </label>
              <TextArea
                name="description"
                value={form.description || ""}
                onChange={handleDescriptionChange}
                className="block w-full px-3 py-2 border rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
              <Link
                href={`/dashboard/${userRole}/kategori-kelas`}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                Batal
              </Link>
              <Button
                text={isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
                type="submit"
                disabled={isSubmitting}
              />
            </div>
          </>
        )}
      </form>
      <ToastContainer />
    </>
  );
};

export default DashboardEditClasroomCategoryPage;
