"use client";

import React from "react";
import { RiAddLine, RiDeleteBinLine, RiEqualizerLine } from "@remixicon/react";
import type { BuilderComponent } from "../../types/builder";

interface TemplateInspectorProps {
  component: BuilderComponent | null;
  onUpdate: (id: string, patch: Partial<BuilderComponent>) => void;
}

export function TemplateInspector({ component, onUpdate }: TemplateInspectorProps) {
  const hasOptions =
    component?.type === "single_choice" || component?.type === "multiple_choice";

  const handleOptionChange = (index: number, value: string) => {
    if (!component) return;
    const next = [...(component.options ?? [])];
    next[index] = value;
    onUpdate(component.id, { options: next });
  };

  const handleAddOption = () => {
    if (!component) return;
    const next = [...(component.options ?? [])];
    next.push(`Opsi ${String.fromCharCode(65 + next.length)}`);
    onUpdate(component.id, { options: next });
  };

  const handleRemoveOption = (index: number) => {
    if (!component) return;
    const next = (component.options ?? []).filter((_, i) => i !== index);
    onUpdate(component.id, { options: next });
  };

  return (
    <aside className="rounded-xl border border-line bg-white p-4 flex flex-col">
      <h3 className="!text-[14px] !font-semibold text-ink">Komponen</h3>

      {!component ? (
        <div className="mt-3 flex-1 rounded-xl bg-[#F9FAFB] p-6 flex flex-col items-center justify-center text-center min-h-[340px]">
          <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-muted-foreground">
            <RiEqualizerLine size={16} />
          </div>
          <span className="!text-[13px] !font-semibold text-ink">Belum dipilih</span>
          <span className="mt-1 !text-[12px] !font-normal leading-relaxed text-muted-foreground">
            Klik komponen di canvas untuk mengedit propertinya
          </span>
        </div>
      ) : (
        <div className="mt-3.5 space-y-4">
          <div>
            <label className="block !text-[12px] !font-medium text-ink mb-1.5">
              Label / Pertanyaan
            </label>
            <input
              type="text"
              value={component.label}
              onChange={(e) => onUpdate(component.id, { label: e.target.value })}
              placeholder="Masukkan label komponen.."
              className="h-9 w-full rounded-lg border border-line px-3 !text-[13px] text-ink placeholder:text-[#9CA3AF] focus:border-navy800 focus:outline-none"
            />
          </div>

          <div>
            <label className="block !text-[12px] !font-medium text-ink mb-1.5">
              Petunjuk (Hint)
            </label>
            <input
              type="text"
              value={component.hint}
              onChange={(e) => onUpdate(component.id, { hint: e.target.value })}
              placeholder="Opsional, teks bantuan.."
              className="h-9 w-full rounded-lg border border-line px-3 !text-[13px] text-ink placeholder:text-[#9CA3AF] focus:border-navy800 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-line bg-[#F9FAFB] px-3 py-2.5">
            <span className="!text-[13px] !font-medium text-ink">Wajib diisi</span>
            <button
              type="button"
              role="switch"
              aria-checked={component.required}
              onClick={() => onUpdate(component.id, { required: !component.required })}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors ${
                component.required ? "bg-navy900" : "bg-[#D1D5DB]"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                  component.required ? "translate-x-4.5 ml-0.5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          {hasOptions && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="!text-[12px] !font-medium text-ink">
                  Pilihan Jawaban
                </label>
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="inline-flex items-center gap-1 !text-[12px] !font-medium text-navy800 hover:text-navy950"
                >
                  <RiAddLine size={14} />
                  Tambah Opsi
                </button>
              </div>
              <div className="space-y-2">
                {(component.options ?? []).map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      className="h-8 flex-1 rounded-lg border border-line px-2.5 !text-[12px] text-ink focus:border-navy800 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(idx)}
                      disabled={(component.options?.length ?? 0) <= 1}
                      className="rounded p-1.5 text-danger/80 hover:bg-[#FEF2F2] hover:text-danger disabled:opacity-30"
                      title="Hapus opsi"
                    >
                      <RiDeleteBinLine size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
