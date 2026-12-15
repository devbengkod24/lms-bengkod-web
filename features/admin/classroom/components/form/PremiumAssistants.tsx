"use client";

import { RiArrowDownSLine, RiCloseLine, RiSearchLine } from "@remixicon/react";
import type { useAssistantSearch } from "../../hooks/useAssistantSearch";
import { control, FieldLabel, hint, option, type FormFields } from "./FormFields";

export function PremiumAssistants({ formData, setFormData, assistants }: FormFields & {
  assistants: ReturnType<typeof useAssistantSearch>;
}) {
  const {
    assistantSearch, setAssistantSearch, assistantResults, assistantLoading, toggleAssistant, getAssistantName,
  } = assistants;
  const selected = formData.assistants;
  const matches = assistantResults.filter((item) => !selected.includes(item.id));

  return (
    <div className="min-w-0 sm:col-span-2">
      <div className="flex flex-wrap justify-between gap-x-3">
        <FieldLabel id="assistant_search" optional>Asisten Pengampu</FieldLabel>
        <span className="text-xs text-navy800" aria-live="polite">{selected.length} asisten dipilih</span>
      </div>
      <div className="relative">
        <RiSearchLine size={16} aria-hidden className="pointer-events-none absolute left-3 top-3 text-slate-400" />
        <input id="assistant_search" type="text" value={assistantSearch} aria-label="Cari asisten"
          onChange={(e) => setAssistantSearch(e.target.value)}
          placeholder="Cari nama atau NIM..."
          className={`${control} !px-9`} />
        <RiArrowDownSLine size={16} aria-hidden className="pointer-events-none absolute right-3 top-3 text-slate-500" />
      </div>
      {assistantSearch.trim().length >= 2 && (
        <div className="mt-1 max-h-52 overflow-y-auto rounded-lg border border-line bg-white p-1 text-sm text-slate-500">
          {assistantLoading ? <div className="p-2">Mencari...</div> : matches.length === 0
            ? <div className="p-2">Asisten tidak ditemukan.</div>
            : matches.map((item) => (
              <button type="button" key={item.id} className={option} onClick={() => {
                toggleAssistant(item);
                setAssistantSearch("");
              }}>
                {item.name} {item.nim && <span className="ml-1 text-slate-500">{item.nim}</span>}
              </button>
            ))}
        </div>
      )}
      {selected.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {selected.map((id) => {
            const item = getAssistantName(id);
            if (!item) return null;
            return (
              <span key={id} className="inline-flex max-w-full items-center gap-2 rounded-lg border border-navy100 bg-navy50 py-1 pl-3 pr-1.5 text-[13px] text-navy900">
                <span className="break-words font-semibold">{item.name}</span>
                {item.nim && <span className="text-xs text-slate-500">{item.nim}</span>}
                <button type="button" onClick={() => toggleAssistant(item)} aria-label={`Hapus ${item.name}`}
                  className="rounded p-1 text-slate-500 hover:bg-navy100 hover:text-navy900">
                  <RiCloseLine size={14} aria-hidden />
                </button>
              </span>
            );
          })}
          <button type="button" className="text-[13px] text-navy800 hover:underline"
            onClick={() => setFormData((prev) => ({ ...prev, assistants: [] }))}>Hapus semua</button>
        </div>
      )}
      <p className={`${hint} mt-2`}>Ketik minimal 2 karakter untuk mencari asisten. Pilih satu atau lebih asisten dari hasil pencarian.</p>
    </div>
  );
}
