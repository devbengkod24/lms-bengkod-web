"use client";

import React, { useState } from "react";
import Input from "@/features/shared/components/Input";
import Button from "@/features/shared/components/Button";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import TextArea from "@/features/shared/components/TextArea";
import { ClassroomCategoryRequest } from "@/app/interface/ClasroomCategory";
import { createClassroomCategory } from "@/app/api/clasroomCategory";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

const DashboardCreateClasroomCategoryPage = () => {
  const router = useRouter();
  const params = useParams();
  const userRole = (params?.user as string) || "admin";

  const [form, setForm] = useState<ClassroomCategoryRequest>({
    name: "",
    description: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, name: e.target.value }));
  };

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, description: e.target.value }));
  };

  const handlePostClasroomCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Nama kategori wajib diisi");
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await createClassroomCategory(form);
      toast.success(getApiSuccessMessage(response, "Berhasil tambah kategori kelas"));
      setTimeout(() => {
        router.push(`/dashboard/${userRole}/kategori-kelas`);
      }, 1000);
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Gagal tambah kategori kelas"));
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="mb-4">
        <p className="font-semibold text-neutral2 text-base">Tambah Data</p>
        <p className="text-neutral3 text-sm">Kategori Kelas</p>
      </div>

      <form onSubmit={handlePostClasroomCategory} className="w-full bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div className="mb-4">
          <Input
            name="name"
            label="Nama Kategori Kelas"
            type="text"
            value={form.name}
            onChange={handleNameChange}
            placeholder="Contoh: Pemrograman Web, Mobile App, UI/UX"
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
            placeholder="Deskripsi singkat seputar kategori kelas ini..."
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
            text={isSubmitting ? "Menyimpan..." : "Tambah Kategori"}
            type="submit"
            disabled={isSubmitting}
          />
        </div>
      </form>
      <ToastContainer />
    </>
  );
};

export default DashboardCreateClasroomCategoryPage;
