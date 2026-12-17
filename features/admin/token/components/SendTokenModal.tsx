"use client";

import { useState } from "react";
import { RiUploadCloud2Line } from "@remixicon/react";
import Modal from "@/features/shared/components/Modal";
import type { SendTokenByFormRequest } from "@/app/interface/Tokens";
import type { ClassroomCategoryOption } from "../types";

interface Props {
  isOpen: boolean;
  isSending: boolean;
  categories: ClassroomCategoryOption[];
  onClose: () => void;
  onSubmitForm: (data: SendTokenByFormRequest) => void;
  onSubmitExcel: (file: File | null, categoryClassId: number) => void;
}

const field =
  "block h-[40px] w-full rounded-lg border border-lineStrong bg-white px-3 text-sm text-ink focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100";

export function SendTokenModal({
  isOpen,
  isSending,
  categories,
  onClose,
  onSubmitForm,
  onSubmitExcel,
}: Props) {
  const [tab, setTab] = useState<"form" | "excel">("form");
  const [formData, setFormData] = useState<SendTokenByFormRequest>({
    identityCode: "",
    name: "",
    email: "",
    password: "",
    categoryClassId: 0,
  });
  const [file, setFile] = useState<File | null>(null);
  const [excelCategoryId, setExcelCategoryId] = useState(0);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Send Token ke Mahasiswa">
      <div className="pt-4">
        <div className="mb-4 flex gap-2 border-b border-line pb-3">
          <button
            type="button"
            onClick={() => setTab("form")}
            className={`h-8 rounded-lg px-3 text-xs font-semibold transition-colors ${
              tab === "form"
                ? "bg-navy50 text-navy800 border border-navy100"
                : "text-muted-foreground hover:bg-slate-50"
            }`}
          >
            Kirim Satuan (Form)
          </button>
          <button
            type="button"
            onClick={() => setTab("excel")}
            className={`h-8 rounded-lg px-3 text-xs font-semibold transition-colors ${
              tab === "excel"
                ? "bg-navy50 text-navy800 border border-navy100"
                : "text-muted-foreground hover:bg-slate-50"
            }`}
          >
            Kirim Massal (Excel)
          </button>
        </div>

        {tab === "form" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitForm(formData);
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">NIM *</label>
                <input
                  type="text"
                  required
                  value={formData.identityCode}
                  onChange={(e) => setFormData((p) => ({ ...p, identityCode: e.target.value }))}
                  placeholder="A11.2022.14001"
                  className={`${field} font-mono`}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Nama mahasiswa"
                  className={field}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Email *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                  placeholder="email@mhs.dinus.ac.id"
                  className={field}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Password *</label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Minimal 8 karakter"
                  className={field}
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Kategori Kelas *</label>
              <select
                required
                value={formData.categoryClassId}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, categoryClassId: Number(e.target.value) }))
                }
                className={field}
              >
                <option value={0}>Pilih kategori kelas...</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2.5 border-t border-line pt-4 text-[13px]">
              <button
                type="button"
                onClick={onClose}
                disabled={isSending}
                className="h-[38px] rounded-lg border border-lineStrong bg-white px-4 font-medium text-ink hover:bg-navy50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSending}
                className="h-[38px] rounded-lg bg-navy800 px-4 font-semibold text-white hover:bg-navy700 disabled:opacity-50"
              >
                {isSending ? "Mengirim..." : "Kirim Token"}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Kategori Kelas *</label>
              <select
                value={excelCategoryId}
                onChange={(e) => setExcelCategoryId(Number(e.target.value))}
                className={field}
              >
                <option value={0}>Pilih kategori kelas...</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-lineStrong bg-slate-50/70 px-4 py-6 text-center hover:border-navy700">
              <RiUploadCloud2Line size={20} className="text-navy800" aria-hidden />
              <span className="text-xs font-semibold text-ink">
                {file ? file.name : "Pilih file Excel (.xlsx / .xls)"}
              </span>
              <input
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </label>
            <div className="flex justify-end gap-2.5 border-t border-line pt-4 text-[13px]">
              <button
                type="button"
                onClick={onClose}
                disabled={isSending}
                className="h-[38px] rounded-lg border border-lineStrong bg-white px-4 font-medium text-ink hover:bg-navy50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isSending}
                onClick={() => onSubmitExcel(file, excelCategoryId)}
                className="h-[38px] rounded-lg bg-navy800 px-4 font-semibold text-white hover:bg-navy700 disabled:opacity-50"
              >
                {isSending ? "Mengirim..." : "Import & Kirim"}
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
