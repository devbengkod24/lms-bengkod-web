"use client";
import { getAdminListCourses } from "@/app/api/admin/course";
import { postAdminLearningPath } from "@/app/api/admin/learning-path";
import { postAdminLearningPathItem } from "@/app/api/admin/learning-path-item";
import Button from "@/app/component/general/Button";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import Input from "@/app/component/general/Input";
import SearchableSelect from "@/app/component/general/SearchableSelect";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const DashboardTambahLearningPathItemPage = () => {
  const url = usePathname();
  const segments = url.split("/");
  const learningPathId = Number(
    segments[segments.indexOf("learning-path") + 1]
  );

  const [course, setCourse] = useState([
    {
      id: 0,
      title: "",
    },
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        let allCourses: any[] = [];
        let page = 1;
        let hasMore = true;

        while (hasMore) {
          const response = await getAdminListCourses("", page, 100);
          const courses = response.data;

          if (courses.length === 0) {
            hasMore = false;
          } else {
            allCourses = [...allCourses, ...courses];
            // Cek apakah masih ada halaman berikutnya
            if ((response as any).meta?.pagination?.links?.next) {
              page++;
            } else {
              hasMore = false;
            }
          }
        }

        setCourse(allCourses);
      } catch (error) {
        console.error("Failed to fetch courses:", error);
      }
    };
    fetchData();
  }, []);

  const [courseId, setCourseId] = useState(0);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [errors, setErrors] = useState<{
    title?: string;
    description?: string;
  }>({});

  const validate = (): boolean => {
    const next: typeof errors = {};
    if (!title.trim()) next.title = "Judul wajib diisi";
    if (!description.trim()) next.description = "Deskripsi wajib diisi";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handlePostLearningItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Deskripsi wajib diisi");
      return;
    }
    try {
      const response = await postAdminLearningPathItem(
        learningPathId,
        courseId,
        title,
        description
      );
      toast.success(getApiSuccessMessage(response, "Berhasil tambah learning path"));
      window.location.href = "./";
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Gagal tambah learning path"));
    }
  };

  return (
    <>
      {/* title */}
      <div className="mb-4">
        <p className="font-semibold text-neutral2 text-base">Tambah Data</p>
        <p className="text-neutral3 text-sm">Learning Item</p>
      </div>
      {/* form */}
      <form onSubmit={handlePostLearningItem}>
        <div className="grid grid-cols-2 gap-x-4">
          <Input
            label="Judul"
            type="text"
            name="title"
            onChange={(e) => setTitle(e.target.value)}
            errorMessage={errors.title}
            required
          />
          <div>
            <SearchableSelect
              label="Kursus"
              options={course}
              value={courseId}
              onChange={(id) => setCourseId(id)}
              placeholder="Pilih Kursus"
            />
          </div>
        </div>
        <Input
          label="Description"
          type="text"
          name="description"
          onChange={(e) => setDescription(e.target.value)}
          errorMessage={errors.description}
          required
        />

        <div className="text-end">
          <Button text="Tambah Learning Item" type="submit" />
        </div>
      </form>
      <ToastContainer />
    </>
  );
};

export default DashboardTambahLearningPathItemPage;
