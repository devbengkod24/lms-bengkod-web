"use client";

import type { ReactNode } from "react";
import type { SelectPath } from "@/app/interface/SelectData";
import type { ClassroomForm } from "../../types";
import { columns, control, FieldLabel, SectionTitle, SelectField, type FormFields } from "./FormFields";

export function ClassroomInformation<T extends ClassroomForm>({
  formData, setFormData, paths, children,
}: FormFields<T> & { paths: SelectPath[]; children?: ReactNode }) {
  return (
    <section>
      <SectionTitle>Informasi Kelas</SectionTitle>
      <div className={columns}>
        <div>
          <FieldLabel id="name">Nama Kelas</FieldLabel>
          <input id="name" type="text" name="name" value={formData.name} required className={control}
            placeholder={formData.is_free ? "Contoh: Kelas Workshop Web" : "Contoh: Pemrograman Web Lanjut"}
            onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))} />
        </div>
        <SelectField id="path_id" label="Learning Path" value={formData.path_id}
          onChange={(path_id) => setFormData((prev) => ({ ...prev, path_id }))}>
          <option value="">Pilih Path Kursus</option>
          {paths.map((path) => <option key={path.id} value={path.id}>{path.name}</option>)}
        </SelectField>
        {children}
        <div className="sm:col-span-2">
          <div className="flex flex-wrap justify-between gap-x-3">
            <FieldLabel id="description">Deskripsi Kelas</FieldLabel>
            <span className="text-[11px] text-slate-500">{formData.description.length} karakter</span>
          </div>
          <textarea id="description" value={formData.description} required rows={5}
            onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
            className={`${control} resize-y py-2.5 ${formData.is_free ? "!h-[108px]" : "!h-[88px]"}`}
            placeholder="Jelaskan secara singkat tentang kelas ini, materi yang akan dipelajari, target peserta, atau informasi penting lainnya..." />
        </div>
      </div>
    </section>
  );
}
