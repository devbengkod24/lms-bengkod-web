"use client";

import type { ChangeEvent } from "react";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import Button from "@/features/shared/components/Button";
import Input from "@/features/shared/components/Input";
import SearchableSelect from "@/features/shared/components/SearchableSelect";
import { useLearningItemForm } from "../../hooks/useLearningItemForm";

export function LearningItemForm({ editing = false }: { editing?: boolean }) {
  const { form, setField, courses, errors, handleSubmit } = useLearningItemForm(editing);

  // Form tambah memakai input tak-terkontrol (perilaku lama), form edit terkontrol.
  const bind = (key: "title" | "description") => ({
    value: editing ? form[key] : undefined,
    onChange: (event: ChangeEvent<HTMLInputElement>) => setField(key, event.target.value),
  });

  return (
    <>
      {/* title */}
      <div className="mb-4">
        <p className="font-semibold text-neutral2 text-base">Tambah Data</p>
        <p className="text-neutral3 text-sm">Learning Item</p>
      </div>
      {/* form */}
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-x-4">
          <Input label="Judul" type="text" name="title" errorMessage={errors.title} required {...bind("title")} />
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
          <Button text={editing ? "Edit Learning Item" : "Tambah Learning Item"} type="submit" />
        </div>
      </form>
      <ToastContainer />
    </>
  );
}
