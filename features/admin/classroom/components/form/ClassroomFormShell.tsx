"use client";

import type { FormEventHandler, ReactNode } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import type { ClassroomForm } from "../../types";

interface Props {
  formData: ClassroomForm;
  children: ReactNode;
  editing?: boolean;
  isLoading: boolean;
  handleSubmit: FormEventHandler<HTMLFormElement>;
  cancel: () => void;
}

export function ClassroomFormShell({ formData, children, editing, isLoading, handleSubmit, cancel }: Props) {
  const description = formData.is_free
    ? editing
      ? "Perbarui informasi dan masa aktif kelas pembelajaran mandiri"
      : "Kelas terbuka tanpa jadwal pertemuan tetap untuk pembelajaran mandiri"
    : editing
      ? "Perbarui informasi kelas, jadwal, presensi, dan bobot penilaian"
      : "Kelas reguler dengan jadwal, presensi, kuota, dan konfigurasi bobot penilaian";

  return (
    <div className="w-full min-w-0 text-ink">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="!text-2xl font-bold leading-8">{editing ? "Edit" : "Tambah"} Kelas {formData.is_free ? "Free" : "Premium"}</h1>
          <p className="mt-1 !text-sm leading-5 text-slate-500">
            {description}
          </p>
        </div>
        <span className="text-[13px] text-slate-500"><span className="text-red-600">*</span> Wajib diisi</span>
      </header>
      <form onSubmit={handleSubmit} className="rounded-xl border border-line bg-white">
        <div className="space-y-5 p-4 sm:p-6">{children}</div>
        <footer className="flex flex-wrap items-center justify-between gap-3 rounded-b-xl border-t border-line bg-slate-50 px-4 py-3 sm:px-6">
          <p className="!text-[13px] leading-5 text-slate-500">
            {formData.is_free
              ? "Kelas Free dapat diikuti peserta secara mandiri tanpa batas kuota & presensi."
              : "Pastikan masing-masing grup bobot penilaian berjumlah tepat 100%."}
          </p>
          <div className="ml-auto flex flex-wrap justify-end gap-2.5 text-[13px]">
            <button type="button" onClick={cancel}
              className="h-[38px] rounded-lg border border-lineStrong bg-white px-4 text-text hover:bg-navy50">
              Batal
            </button>
            <button type="submit" disabled={isLoading}
              className="h-[38px] rounded-lg bg-navy800 px-5 font-semibold text-white hover:bg-navy900 disabled:cursor-not-allowed disabled:opacity-60">
              {isLoading ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Simpan Kelas"}
            </button>
          </div>
        </footer>
      </form>
      <ToastContainer />
    </div>
  );
}
