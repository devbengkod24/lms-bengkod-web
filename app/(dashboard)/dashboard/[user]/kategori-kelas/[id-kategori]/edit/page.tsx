"use client";
import React, { useEffect, useState } from "react";
import Input from "@/app/component/general/Input";
import Button from "@/app/component/general/Button";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import TextArea from "@/app/component/general/TextArea";
import { useParams } from "next/navigation";
import { ClassroomCategoryRequest } from "@/app/interface/ClasroomCategory";
import {
  getClassroomCategory,
  updateClassroomCategory,
} from "@/app/api/clasroomCategory";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

const DashboardEditEventPage = () => {
  const params = useParams();
  const idClassroomCategory = Number(params["id-kategori"]);

  const [form, setForm] = useState<ClassroomCategoryRequest>({
    name: "",
    description: "",
  });

  const handleTitleChange = (e) => {
    setForm((prev) => ({ ...prev, name: e.target.value }));
  };

  const handleDescriptionChange = (e) => {
    setForm((prev) => ({ ...prev, description: e.target.value }));
  };

  const handlePostEvent = async (e) => {
    e.preventDefault();

    try {
      const response = await updateClassroomCategory(idClassroomCategory, form);
      toast.success(getApiSuccessMessage(response, "Berhasil simpan kategori kelas"));
      window.location.href = "./../";
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal simpan kategori kelas"));
    }
  };

  useEffect(() => {
    const fetchGetClasroomCategory = async () => {
      try {
        const response = await getClassroomCategory(idClassroomCategory);
        setForm({
          name: response.data.name,
          description: response.data.description,
        });
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Gagal mendapatkan data kategori kelas"));
      }
    };
    fetchGetClasroomCategory();
  }, [idClassroomCategory]);

  return (
    <>
      <form onSubmit={handlePostEvent} className="max-w-7xl">
        <div className="gap-x-4">
          <Input
            name="name"
            label="Nama Kategori Kelas"
            type="text"
            value={form.name}
            onChange={handleTitleChange}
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
          <Button text="Simpan Kategori" type="submit" />
        </div>
      </form>
      <ToastContainer />
    </>
  );
};

export default DashboardEditEventPage;
