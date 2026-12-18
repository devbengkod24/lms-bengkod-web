"use client";

import { useState } from "react";
import { RiCloseLine, RiFileExcel2Line, RiUploadCloud2Line } from "@remixicon/react";
import Modal from "@/features/shared/components/Modal";

interface Props {
  isOpen: boolean;
  isImporting: boolean;
  onClose: () => void;
  onSubmit: (file: File | null) => void;
}

export function ImportStudentModal({ isOpen, isImporting, onClose, onSubmit }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleClose = () => {
    if (isImporting) return;
    setFile(null);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Import Data Mahasiswa">
      <div className="space-y-4 pt-4">
        <p className="text-sm leading-5 text-muted-foreground">
          Unggah berkas Excel (<code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-ink">.xlsx</code>) berisi daftar mahasiswa untuk ditambahkan secara massal.
        </p>

        {!file ? (
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const dropped = e.dataTransfer.files?.[0] ?? null;
              if (dropped) setFile(dropped);
            }}
            className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-7 text-center transition-colors ${
              isDragging
                ? "border-navy800 bg-navy50"
                : "border-lineStrong bg-slate-50/60 hover:border-navy700 hover:bg-navy50/40"
            }`}
          >
            <span className="inline-grid size-10 place-items-center rounded-lg border border-line bg-white text-navy800">
              <RiUploadCloud2Line size={20} aria-hidden />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">
                Tarik & lepas file Excel di sini, atau klik untuk memilih
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Format yang didukung: .xlsx atau .xls (maks. 1 file)
              </p>
            </div>
            <input
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
        ) : (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-navy100 bg-navy50/60 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-grid size-9 shrink-0 place-items-center rounded-lg bg-white text-success border border-line">
                <RiFileExcel2Line size={18} aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFile(null)}
              disabled={isImporting}
              aria-label="Hapus file terpilih"
              className="inline-grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-white text-muted-foreground hover:bg-red-50 hover:text-danger disabled:opacity-50"
            >
              <RiCloseLine size={16} aria-hidden />
            </button>
          </div>
        )}

        <div className="flex justify-end gap-2.5 border-t border-line pt-4 text-[13px]">
          <button
            type="button"
            onClick={handleClose}
            disabled={isImporting}
            className="h-[38px] rounded-lg border border-lineStrong bg-white px-4 font-medium text-ink hover:bg-navy50 disabled:opacity-50"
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
