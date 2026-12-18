"use client";

import type { ChangeEvent } from "react";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import Button from "@/features/shared/components/Button";
import Input from "@/features/shared/components/Input";
import SearchableSelect from "@/features/shared/components/SearchableSelect";
import { useLearningItemForm } from "../../hooks/useLearningItemForm";
import type { LoadErrorKind } from "../../types";
import { LoadErrorNotice } from "../LoadErrorNotice";

const LOAD_ERROR_COPY: Record<LoadErrorKind, { title: string; description: string }> = {
  connection: {
    title: "Koneksi terputus",
    description:
      "Server tidak bisa dihubungi, jadi data learning item belum termuat. Formulir disembunyikan supaya data yang tersimpan tidak tertimpa. Periksa koneksi internet, lalu coba lagi.",
  },
  other: {
    title: "Data learning item tidak berhasil dimuat",
    description:
      "Learning item ini mungkin sudah dihapus, atau server sedang bermasalah. Formulir disembunyikan supaya data yang tersimpan tidak tertimpa. Coba lagi, atau kembali ke learning path.",
  },
};

export function LearningItemForm({ editing = false }: { editing?: boolean }) {
  const { form, setField, courses, errors, handleSubmit, isSubmitting, isLoading, loadError, retryLoad, retried, pathUrl } =
    useLearningItemForm(editing);

  // Form tambah memakai input tak-terkontrol (perilaku lama), form edit terkontrol.
  const bind = (key: "title" | "description") => ({
    value: editing ? form[key] : undefined,
    onChange: (event: ChangeEvent<HTMLInputElement>) => setField(key, event.target.value),
  });

  return (
    <>
      {/* title */}
      <div className="mb-4">
        <p className="font-semibold text-neutral2 text-base">{editing ? "Edit Data" : "Tambah Data"}</p>
        <p className="text-neutral3 text-sm">Learning Item</p>
      </div>
      {/* form */}
      {loadError || isLoading ? (
        <div className="w-full bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          {loadError ? (
            <LoadErrorNotice
              kind={loadError}
              {...LOAD_ERROR_COPY[loadError]}
              busy={isLoading}
              onRetry={retryLoad}
              backHref={pathUrl}
              backLabel="Kembali ke learning path"
            />
          ) : (
            <div className="py-8 text-center text-gray-500">Memuat data learning item...</div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-x-4">
            <Input
              label="Judul"
              type="text"
              name="title"
              errorMessage={errors.title}
              required
              autoFocus={retried}
              {...bind("title")}
            />
            <div>
              {editing ? (
                <>
                  <label htmlFor="courseId" className="block text-neutral2">
                    Kursus
                  </label>
                  <select
                    name="courseId"
                    id="courseId"
                    className="mt-0.5 block bg-white w-full px-3 py-2 border rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm border-neutral4"
                    value={form.course_id}
                    onChange={(event) => setField("course_id", Number(event.target.value))}
                    required
                  >
                    <option value="" disabled selected>
                      Pilih Kursus
                    </option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <SearchableSelect
                  label="Kursus"
                  options={courses}
                  value={form.course_id}
                  onChange={(id) => setField("course_id", id)}
                  placeholder="Pilih Kursus"
                />
              )}
            </div>
          </div>
          <Input
            label="Description"
            type="text"
            name="description"
            errorMessage={errors.description}
            required={!editing}
            {...bind("description")}
          />

          <div className="text-end">
            <Button text={editing ? "Edit Learning Item" : "Tambah Learning Item"} type="submit" disabled={isSubmitting} />
          </div>
        </form>
      )}
      <ToastContainer />
    </>
  );
}
