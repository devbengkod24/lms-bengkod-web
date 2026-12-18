"use client";

import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import Button from "@/features/shared/components/Button";
import ImageSelector from "@/features/shared/components/ImageSelector";
import { useRegisterBreadcrumbLabel } from "@/features/admin/context/BreadcrumbLabelContext";
import { useCourseForm } from "../../hooks/useCourseForm";
import { CourseFormFields } from "./CourseFormFields";
import { CourseImageField } from "./CourseImageField";

function EditBreadcrumbLabel({ id, title, isLoading }: { id: string; title: string; isLoading: boolean }) {
  useRegisterBreadcrumbLabel("course", id, title || undefined, isLoading);
  return null;
}

export function CourseForm({ editing = false }: { editing?: boolean }) {
  const { courseId, form, setField, isLoading, courseTitle, role, lecture, handleSubmit, image } = useCourseForm(editing);

  return (
    <>
      {courseId !== undefined && <EditBreadcrumbLabel id={courseId} title={courseTitle} isLoading={isLoading} />}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-primary1 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 mb-4 items-stretch">
              <CourseFormFields
                form={form}
                setField={setField}
                role={role}
                lecture={lecture}
                descriptionLabel={editing ? "Description" : "Deskripsi"}
              />
              <CourseImageField form={form} image={image} />
            </div>

            <div className="text-end">
              <Button text={editing ? "Simpan Perubahan" : "Tambah Kursus"} type="submit" />
            </div>
          </form>

          {image.isPickerOpen && (
            <ImageSelector
              onClose={image.closePicker}
              onSelect={(img: { title: string; file: string; path_name: string; full_url: string }) => image.pick(img.full_url)}
            />
          )}
          <ToastContainer />
        </>
      )}
    </>
  );
}
