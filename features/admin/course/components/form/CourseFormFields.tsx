"use client";

import { RiArrowDownSLine } from "@remixicon/react";
import dynamic from "next/dynamic";
import { field, heading, label } from "../styles";
import type { useLectureSearch } from "../../hooks/useLectureSearch";
import { COURSE_LEVELS } from "../../utils/courseForm";
import type { CourseFormValues } from "../../types";
import { LectureSearchField } from "./LectureSearchField";

const MarkdownEditor = dynamic(() => import("@uiw/react-markdown-editor"), { ssr: false });

interface CourseFormFieldsProps {
  form: CourseFormValues;
  setField: <K extends keyof CourseFormValues>(key: K, value: CourseFormValues[K]) => void;
  role?: string;
  lecture: ReturnType<typeof useLectureSearch>;
}

export function CourseFormFields({ form, setField, role, lecture }: CourseFormFieldsProps) {
  return (
    <div className="min-w-0 rounded-t-xl border border-line bg-white">
      <h2 className={heading}>Informasi dasar</h2>
      <div className="space-y-5 p-5">
        <div>
          <label htmlFor="title" className={label}>Judul kursus *</label>
          <input id="title" name="title" required className={field} placeholder="Contoh: Dasar HTML & CSS"
            value={form.title} onChange={event => setField("title", event.target.value)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          {role !== "lecture" && <LectureSearchField lecture={lecture} />}
          <div>
            <label htmlFor="level" className={label}>Level *</label>
            <div className="relative">
              <select id="level" className={`${field} appearance-none pr-10`} required value={form.level}
                onChange={event => setField("level", event.target.value)}>
                {COURSE_LEVELS.map(level => <option key={level}>{level}</option>)}
              </select>
              <RiArrowDownSLine size={18} aria-hidden className="pointer-events-none absolute right-3 top-3 text-muted-foreground" />
            </div>
          </div>
        </div>
        <div>
          <label htmlFor="tools" className={label}>Alat dan teknologi *</label>
          <input id="tools" name="tools" className={field} placeholder="Pisahkan dengan koma, misalnya HTML, CSS"
            value={form.tools} onChange={event => setField("tools", event.target.value)} />
        </div>
        <div data-color-mode="light">
          <span id="description-label" className={label}>Deskripsi *</span>
          <MarkdownEditor value={form.description} height="172px"
            onCreateEditor={view => view.contentDOM.setAttribute("aria-labelledby", "description-label")}
            onChange={value => setField("description", value)}
            className="min-w-0 !rounded-lg !border-lineStrong focus-within:ring-2 focus-within:ring-navy100" />
        </div>
      </div>
    </div>
  );
}
