"use client";

import { useState } from "react";
import { RiUpload2Line } from "@remixicon/react";

interface ImageUploadDropzoneProps {
  isEditing: boolean;
  previewUrl: string | null;
  file: File | null;
  onSelectFile: (file: File | null) => void;
}

export function ImageUploadDropzone({
  isEditing,
  previewUrl,
  file,
  onSelectFile,
}: ImageUploadDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="border-b border-line px-5 py-4 sm:px-6">
        <h2 className="!text-base !font-bold !leading-6 text-ink">Berkas gambar</h2>
      </div>

      <div className="space-y-3 p-5 sm:p-6">
        <div>
          <p className="!text-xs font-semibold text-ink">
            Gambar {!isEditing && <span className="text-danger">*</span>}
          </p>
          <p className="mt-0.5 !text-xs text-muted-foreground">
            Tersimpan otomatis pada CDN Bengkel Koding
          </p>
        </div>

        <label
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            onSelectFile(e.dataTransfer.files?.[0] ?? null);
          }}
          className={`flex min-h-[210px] cursor-pointer flex-col items-center justify-center gap-2.5 overflow-hidden rounded-xl border border-dashed p-4 text-center transition-colors ${
            isDragging
              ? "border-navy800 bg-navy50"
              : "border-lineStrong bg-slate-50/70 hover:border-navy700 hover:bg-navy50/40"
          }`}
        >
          {previewUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Preview gambar"
                className="max-h-[170px] w-full rounded-lg object-contain"
              />
              <span className="text-xs font-medium text-navy800">
                {file ? file.name : "Klik atau seret gambar baru untuk mengganti"}
              </span>
            </>
          ) : (
            <>
              <span className="inline-grid size-10 place-items-center rounded-lg border border-line bg-white text-navy800">
                <RiUpload2Line size={18} aria-hidden />
              </span>
              <div>
                <p className="!text-[13px] font-semibold text-ink">
                  Klik atau seret gambar ke sini
                </p>
                <p className="mt-0.5 !text-xs text-muted-foreground">
                  PNG, JPG, SVG, atau WEBP, maks. 10 MB
                </p>
              </div>
            </>
          )}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onSelectFile(e.target.files?.[0] ?? null)}
          />
        </label>
      </div>
    </div>
  );
}
