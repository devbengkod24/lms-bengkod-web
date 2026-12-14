"use client";

import { RiArrowDownSLine } from "@remixicon/react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import type { ClassroomForm, PremiumClassForm } from "../../types";

export type FormFields<T extends ClassroomForm = PremiumClassForm> = {
  formData: T;
  setFormData: Dispatch<SetStateAction<T>>;
};

export const control = "block h-10 min-w-0 w-full rounded-lg border border-lineStrong bg-white px-3 text-[12.5px] leading-5 text-ink outline-none transition-colors placeholder:text-slate-400 focus:border-navy700 focus:ring-2 focus:ring-navy100";
export const dropdown = "absolute inset-x-0 top-full z-20 mt-1 max-h-52 overflow-y-auto rounded-lg border border-line bg-white p-1 text-[12.5px] shadow-lg";
export const option = "block w-full rounded-md px-3 py-2 text-left text-ink hover:bg-navy50 focus-visible:bg-navy50";
export const columns = "grid gap-4 sm:grid-cols-2";
export const section = "border-t border-slate-100 pt-5";
export const hint = "!text-[11px] leading-4 text-slate-500";

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-3.5 !text-[10.5px] font-bold uppercase leading-4 tracking-[0.055em] text-navy800">{children}</h2>;
}

export function FieldLabel({ id, children, optional = false }: {
  id: string;
  children: ReactNode;
  optional?: boolean;
}) {
  return (
    <label htmlFor={id} className="mb-1.5 block !text-[12.5px] font-normal leading-[18px] text-text">
      {children} {optional ? <span className="text-xs text-slate-500">(Opsional)</span> : <span aria-hidden="true" className="text-red-600">*</span>}
    </label>
  );
}

export function SelectField({ id, label, value, onChange, children }: {
  id: string;
  label: string;
  value?: number;
  onChange: (value: number) => void;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <FieldLabel id={id}>{label}</FieldLabel>
      <div className="relative">
        <select id={id} required value={value || ""} onChange={(e) => onChange(Number(e.target.value))}
          className={`${control} cursor-pointer appearance-none !pr-9 ${value ? "" : "!text-slate-400"}`}>
          {children}
        </select>
        <RiArrowDownSLine size={16} aria-hidden className="pointer-events-none absolute right-3 top-3 text-slate-500" />
      </div>
    </div>
  );
}

export function DateField({ id, label, value, onChange, help }: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  help: string;
}) {
  return (
    <div className="min-w-0">
      <FieldLabel id={id}>{label}</FieldLabel>
      <input id={id} name={id} type="date" value={value} required
        onChange={(e) => onChange(e.target.value)} className={control} />
      <p className={`${hint} mt-1.5`}>{help}</p>
    </div>
  );
}

export function ActivationDates<T extends ClassroomForm>({ formData, setFormData, editing }: FormFields<T> & { editing?: boolean }) {
  return (
    <>
      {editing ? (
        <div className="min-w-0">
          <label htmlFor="start_class" className="mb-1.5 block !text-[12.5px] leading-[18px] text-text">Aktivasi Mulai</label>
          <input id="start_class" type="date" value={formData.start_class} disabled
            className={`${control} cursor-not-allowed !bg-slate-50 !text-slate-500`} />
          <p className={`${hint} mt-1.5`}>Tanggal aktivasi mulai tidak dapat diubah</p>
        </div>
      ) : (
        <DateField id="start_class" label="Aktivasi Mulai" value={formData.start_class}
          onChange={(start_class) => setFormData((prev) => ({ ...prev, start_class }))}
          help={formData.is_free ? "Tanggal kelas terbuka mulai dapat diakses peserta" : "Kelas mulai dibuka & dapat diakses di LMS"} />
      )}
      <DateField id="end_class" label="Aktivasi Selesai" value={formData.end_class}
        onChange={(end_class) => setFormData((prev) => ({ ...prev, end_class }))}
        help="Batas akhir masa aktif kelas di LMS" />
    </>
  );
}

type NumericKey = "quota" | "max_absent" | "total_class_session" | "course_percent" | "assignment_percent"
  | "task_percent" | "uts_percent" | "uas_percent";

export function NumericField({ formData, setFormData, id, label, placeholder, unit = "%", help }: FormFields & {
  id: NumericKey;
  label: string;
  placeholder: string;
  unit?: string;
  help?: string;
}) {
  return (
    <div className="min-w-0">
      <FieldLabel id={id} optional={id === "max_absent"}>{label}</FieldLabel>
      <div className="relative">
        <input id={id} name={id} type="number" value={formData[id] || ""} placeholder={placeholder}
          required={id !== "max_absent" && id !== "total_class_session"}
          onChange={(e) => setFormData((prev) => ({ ...prev, [id]: Number(e.target.value) }))}
          className={`${control} !pr-12 tabular-nums ${unit === "%" ? "font-semibold" : ""}`} />
        <span aria-hidden className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">{unit}</span>
      </div>
      {help && <p className={`${hint} mt-1.5`}>{help}</p>}
    </div>
  );
}
