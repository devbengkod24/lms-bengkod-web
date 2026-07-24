"use client";
import React, { useState } from "react";
import Input from "@/app/component/general/Input";
import Button from "@/app/component/general/Button";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Image from "next/image";
import TextArea from "@/app/component/general/TextArea";
import { ClassroomCategoryRequest } from "@/app/interface/ClasroomCategory";
import { createClassroomCategory } from "@/app/api/clasroomCategory";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

const DashboardCreateClasroomCategoryPage = () => {
  const [form, setForm] = useState<ClassroomCategoryRequest>({
    name: "",
    description: "",
  });

  const handleNameChange = (e) => {
    setForm((prev) => ({ ...prev, name: e.target.value }));
  };

  const handleDescriptionChange = (e) => {
    setForm((prev) => ({ ...prev, description: e.target.value }));
  };

  const handlePostClasroomCategory = async (e) => {
    e.preventDefault();

    try {
      const response = await createClassroomCategory(form);
      toast.success(getApiSuccessMessage(response, "Berhasil tambah kategori kelas"));
      window.location.href = "./";
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal tambah kategori kelas"));
    }
  };

  return (
    <>
      <form onSubmit={handlePostClasroomCategory} className="max-w-7xl">
        <div className="gap-x-4">
          <Input
            name="name"
            label="Nama Kategori Kelas"
            type="text"
            value={form.name}
            onChange={handleNameChange}
            required
          />
        </div>

        <div className="mb-4">
          <span className="text-gray-700">Deskripsi</span>
          <TextArea
            name="description"
            value={form.description}
            onChange={handleDescriptionChange}
            className={`block w-full px-3 py-2 border rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm`}
          />
        </div>

        <div className="text-end">
          <Button text="Tambah Kategori Kelas" type="submit" />
        </div>
      </form>
      <ToastContainer />
    </>
  );
};

export default DashboardCreateClasroomCategoryPage;
