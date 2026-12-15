"use client";

import { RiArrowDownSLine, RiCheckLine, RiCloseLine } from "@remixicon/react";
import type { usePremiumClassroom } from "../../hooks/useClassroomForm";
import type { useLectureSearch } from "../../hooks/useLectureSearch";
import { control, dropdown, FieldLabel, option, SelectField } from "./FormFields";

export function PremiumInstructors({ formData, setFormData, options, lecture, editing }: ReturnType<typeof usePremiumClassroom> & {
  lecture: ReturnType<typeof useLectureSearch>;
  editing?: boolean;
}) {
  const {
    lectureSearch, setLectureSearch, showLectureDropdown, setShowLectureDropdown, lectureRef, filteredLectures,
  } = lecture;
  const invalid = !editing && Boolean(lectureSearch && !formData.lecture_id);

  return (
    <>
      <SelectField id="class_category_id" label="Kategori Kelas" value={formData.class_category_id}
        onChange={(class_category_id) => setFormData((prev) => ({ ...prev, class_category_id }))}>
        <option value="">Pilih Kategori Kelas</option>
        {options.categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
      </SelectField>
      <div className="min-w-0" ref={lectureRef}>
        <FieldLabel id="lecture_search">Dosen Pengampu</FieldLabel>
        <div className="relative">
          <input id="lecture_search" type="text" value={lectureSearch} placeholder="Cari dosen..."
            aria-required="true" aria-invalid={invalid}
            onChange={(e) => {
              setLectureSearch(e.target.value);
              // Editing keeps the assigned lecturer until another option is selected.
              if (!editing) setFormData((prev) => ({ ...prev, lecture_id: undefined }));
              setShowLectureDropdown(true);
            }}
            onFocus={() => setShowLectureDropdown(true)}
            className={`${control} !pr-10 ${invalid ? "!border-red-400" : formData.lecture_id ? "!border-emerald-400" : ""}`} />
          <span aria-hidden className="pointer-events-none absolute right-3 top-3 text-slate-500">
            {invalid ? <RiCloseLine size={16} className="text-red-500" /> : formData.lecture_id
              ? <RiCheckLine size={16} className="text-emerald-600" /> : <RiArrowDownSLine size={16} />}
          </span>
          {showLectureDropdown && lectureSearch && filteredLectures.length > 0 && (
            <div className={dropdown}>
              {filteredLectures.map((lecture) => (
                <button key={lecture.id} type="button" className={option} onClick={() => {
                  setFormData((prev) => ({ ...prev, lecture_id: lecture.id }));
                  setLectureSearch(lecture.name);
                  setShowLectureDropdown(false);
                }}>
                  {lecture.name}
                </button>
              ))}
            </div>
          )}
        </div>
        {invalid && <p className="mt-1 !text-[13px] text-red-600">Pilih dosen dari dropdown ↑</p>}
      </div>
    </>
  );
}
