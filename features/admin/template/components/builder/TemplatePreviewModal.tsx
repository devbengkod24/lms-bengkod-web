"use client";

import React from "react";
import { RiCloseLine, RiImageLine, RiUpload2Line, RiVideoLine } from "@remixicon/react";
import type { TemplateCategory } from "../../types";
import type { BuilderComponent } from "../../types/builder";
import { BUILDER_CATEGORY_META } from "../../types/builder";

interface TemplatePreviewModalProps {
  open: boolean;
  onClose: () => void;
  category: TemplateCategory;
  title: string;
  description: string;
  components: BuilderComponent[];
}

export function TemplatePreviewModal({
  open,
  onClose,
  category,
  title,
  description,
  components,
}: TemplatePreviewModalProps) {
  if (!open) return null;
  const meta = BUILDER_CATEGORY_META[category];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl border border-line overflow-hidden flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div className="flex items-center gap-2.5">
            <h3 className="!text-[16px] !font-semibold text-ink">Preview Template</h3>
            <span className="rounded-md border border-navy100 bg-navy50 px-2 py-0.5 !text-[11px] !font-medium text-navy800">
              {meta.badge}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-canvas hover:text-ink"
            aria-label="Tutup preview"
          >
            <RiCloseLine size={18} />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-5">
          <div className="rounded-xl border border-line bg-[#F9FAFB] p-4">
            <div className="!text-[16px] !font-semibold text-ink">
              {title.trim() || "Nama Template Belum Diisi"}
            </div>
            <div className="mt-1 !text-[13px] text-muted-foreground">
              {description.trim() || "Tidak ada keterangan tambahan."}
            </div>
          </div>

          {components.length === 0 ? (
            <div className="rounded-xl border border-dashed border-lineStrong p-8 text-center !text-[13px] text-muted-foreground">
              Belum ada komponen di canvas. Tambahkan komponen dari Toolbox untuk melihat preview.
            </div>
          ) : (
            <div className="space-y-4">
              {components.map((comp, idx) => (
                <div key={comp.id} className="rounded-xl border border-line bg-white p-4 space-y-2.5">
                  <div className="!text-[13px] !font-medium text-ink">
                    {idx + 1}. {comp.label || "Tanpa label"}
                    {comp.required && <span className="ml-1 text-danger">*</span>}
                  </div>
                  {comp.hint && (
                    <div className="!text-[12px] text-muted-foreground">{comp.hint}</div>
                  )}

                  {(comp.type === "single_choice" || comp.type === "multiple_choice") && (
                    <div className="space-y-1.5 pt-1">
                      {(comp.options ?? []).map((opt, optIdx) => (
                        <label
                          key={optIdx}
                          className="flex items-center gap-2 !text-[13px] !font-normal text-ink"
                        >
                          <input
                            type={comp.type === "single_choice" ? "radio" : "checkbox"}
                            disabled
                            className="h-4 w-4 accent-navy900"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {(comp.type === "long_text" || comp.type === "rich_text") && (
                    <textarea
                      rows={3}
                      disabled
                      placeholder="Area jawaban teks panjang..."
                      className="w-full rounded-lg border border-line bg-[#F9FAFB] px-3 py-2 !text-[13px] text-muted-foreground"
                    />
                  )}

                  {comp.type === "short_text" && (
                    <input
                      type="text"
                      disabled
                      placeholder="Jawaban singkat..."
                      className="h-9 w-full rounded-lg border border-line bg-[#F9FAFB] px-3 !text-[13px] text-muted-foreground"
                    />
                  )}

                  {comp.type === "file_upload" && (
                    <div className="flex items-center gap-2 rounded-lg border border-dashed border-lineStrong bg-[#F9FAFB] px-3 py-3 !text-[12px] text-muted-foreground">
                      <RiUpload2Line size={16} />
                      <span>Area unggah file jawaban mahasiswa</span>
                    </div>
                  )}

                  {comp.type === "image" && (
                    <div className="flex items-center gap-2 rounded-lg border border-dashed border-lineStrong bg-[#F9FAFB] px-3 py-4 !text-[12px] text-muted-foreground">
                      <RiImageLine size={16} />
                      <span>Pratinjau blok gambar</span>
                    </div>
                  )}

                  {comp.type === "video_embed" && (
                    <div className="flex items-center gap-2 rounded-lg border border-dashed border-lineStrong bg-[#F9FAFB] px-3 py-4 !text-[12px] text-muted-foreground">
                      <RiVideoLine size={16} />
                      <span>Pratinjau video embedded</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-line px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-lineStrong bg-white px-4 py-2 !text-[13px] !font-medium text-ink hover:bg-canvas"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
