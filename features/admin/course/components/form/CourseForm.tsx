"use client";

import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import { RiCheckLine } from "@remixicon/react";
import Link from "next/link";
import { primary, secondary } from "../styles";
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
    <section className="min-w-0 text-ink">
      {courseId !== undefined && <EditBreadcrumbLabel id={courseId} title={courseTitle} isLoading={isLoading} />}
      <header className="mb-6">
        <h1 className="!text-2xl font-bold leading-8">{editing ? "Edit" : "Tambah"} Kursus</h1>
        <p className="mt-1 !text-sm leading-5 text-slate-500">
          {editing ? "Perbarui informasi dan gambar kursus." : "Buat kursus baru. Atur silabus setelah kursus tersimpan."}
        </p>
      </header>
      {isLoading ? (
        <p role="status" className="rounded-xl border border-line bg-white py-12 text-center !text-sm text-muted-foreground">
          Memuat data kursus...
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-x-5 lg:grid-cols-[minmax(0,1.86fr)_minmax(280px,1fr)] lg:grid-rows-[auto_1fr]">
          <CourseFormFields form={form} setField={setField} role={role} lecture={lecture} />
          <CourseImageField form={form} image={image} />
          <footer className="flex flex-wrap justify-end gap-2 self-start rounded-b-xl border-x border-b border-line bg-slate-50 px-5 py-4">
            <Link className={secondary} href={editing ? "../" : "./"}>Batal</Link>
            <button type="submit" className={primary}>
              <RiCheckLine size={16} aria-hidden />{editing ? "Simpan Perubahan" : "Simpan Kursus"}
            </button>
          </footer>
        </form>
      )}
      {image.isPickerOpen && (
        <div onKeyDown={event => { if (event.key === "Escape") image.closePicker(); }}>
          <ImageSelector onClose={image.closePicker} onSelect={img => image.pick(img.full_url)} />
        </div>
      )}
      <ToastContainer />
    </section>
  );
}
