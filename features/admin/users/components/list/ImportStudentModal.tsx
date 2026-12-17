"use client";

import { useState } from "react";
import { RiUploadCloud2Line } from "@remixicon/react";
import Modal from "@/features/shared/components/Modal";

interface Props {
  isOpen: boolean;
  isImporting: boolean;
  onClose: () => void;
  onSubmit: (file: File | null) => void;
}

export function ImportStudentModal({ isOpen, isImporting, onClose, onSubmit }: Props) {
  const [file, setFile] = useState<File | null>(null);

  const handleClose = () => {
    if (isImporting) return;
    setFile(null);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Import Data Mahasiswa">
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Unggah berkas Excel (<code className="font-mono text-xs text-ink">.xlsx</code>) berisi daftar
          mahasiswa untuk ditambahkan secara massal.
        </p>
        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-lineStrong bg-slate-50 px-4 py-6 text-center transition-colors hover:border-navy700 hover:bg-navy50/40">
          <RiUploadCloud2Line size={24} className="text-navy800" aria-hidden />
          <span className="text-sm font-medium text-ink">
            {file ? file.name : "Pilih file Excel (.xlsx)"}
          </span>
          <span className="text-xs text-muted-foreground">Maksimal 1 berkas spreadsheet</span>
          <input
            type="file"
            accept=".xlsx,.xls"
            className="sr-only"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
        <div className="flex justify-end gap-2 pt-2 text-[13px]">
          <button
            type="button"
            onClick={handleClose}
            disabled={isImporting}
            className="h-[38px] rounded-lg border border-lineStrong bg-white px-4 text-text hover:bg-navy50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => onSubmit(file)}
            disabled={isImporting || !file}
            className="h-[38px] rounded-lg bg-navy800 px-4 font-semibold text-white hover:bg-navy700 disabled:opacity-50"
          >
            {isImporting ? "Mengimpor..." : "Import Data"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
