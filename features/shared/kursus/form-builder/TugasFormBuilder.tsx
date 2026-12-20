"use client";

import { useState, type ReactNode } from "react";
import { RiCheckLine, RiEyeLine } from "@remixicon/react";
import { toast } from "react-toastify";
import ToolboxSidebar, { type BlockType } from "./ToolboxSidebar";
import { LockGuide } from "./tugas/LockGuide";
import { TugasCanvas } from "./tugas/TugasCanvas";
import { TugasSettingsCard } from "./tugas/TugasSettingsCard";
import { fileSettings, isFile, sanitizeBlocks, totalPoints, type FileUploadConfig, type TugasDraft } from "./tugas/tugasModel";
import { useTugasBuilder, type BuilderOptions } from "./tugas/useTugasBuilder";

export type { Block, FileUploadConfig } from "./tugas/tugasModel";

interface Props extends BuilderOptions {
  category?: "task";
  isAdmin?: boolean;
  showHeaderButtons?: boolean;
  showTypeSelector?: boolean;
  header?: ReactNode;
  onSave: (data: TugasDraft & { config: FileUploadConfig }) => void;
  onPreview?: (draft: TugasDraft) => void;
  onCancel?: () => void;
}

const button = "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-[13px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 md:h-[38px]";
const outline = `${button} border border-lineStrong bg-white text-text hover:bg-navy50`;

export default function TugasFormBuilder(props: Props) {
  const builder = useTugasBuilder(props);
  const { state, loadState, draft, change, retry } = builder;
  const [saving, setSaving] = useState(false);
  const disabled = saving || loadState !== "ready";

  async function save() {
    if (disabled) return;
    const points = totalPoints(draft.blocks);
    if (points !== 100) return toast.error(`Total poin harus 100. Saat ini ${points} poin.`);
    const blocks = sanitizeBlocks(draft.blocks);
    const config = fileSettings(blocks.find(block => isFile(block.type))?.content ?? "");
    setSaving(true);
    try {
      await props.onSave({ ...draft, blocks, config });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="min-w-0 space-y-4 text-ink" onSubmit={event => { event.preventDefault(); void save(); }}>
      {props.showHeaderButtons && (
        <header className="flex flex-wrap items-center justify-between gap-3">
          {props.header}
          <div className="ml-auto flex flex-wrap gap-2.5">
            <button type="button" className={outline} disabled={saving} onClick={props.onCancel}>Batal</button>
            <button type="button" className={outline} disabled={disabled} onClick={() => props.onPreview?.(draft)}>
              <RiEyeLine size={16} aria-hidden /> Preview Tugas
            </button>
            <button type="submit" disabled={disabled} className={`${button} bg-navy800 text-white hover:bg-navy900`}>
              <RiCheckLine size={16} aria-hidden /> {saving ? "Menyimpan..." : "Simpan Tugas"}
            </button>
          </div>
        </header>
      )}
      {state === "loading" ? <p role="status">Memuat tugas...</p> : state === "error" ? (
        <div role="alert" className="space-y-3 rounded-xl border border-line bg-white p-5">
          <p>Data tugas tidak bisa dibaca. Periksa koneksi dan penyimpanan browser.</p>
          <button className={outline} type="button" onClick={retry}>Coba Lagi</button>
        </div>
      ) : (
        <>
          <TugasSettingsCard draft={draft} classroom={!!props.showConfigPanel}
            readOnlyType={props.showTypeSelector === false} onChange={change} />
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
            <div className="w-full shrink-0 space-y-4 lg:sticky lg:top-4 lg:w-[268px]">
              <ToolboxSidebar fill={false} category="task" isAdmin={props.isAdmin}
                onAddComponent={type => builder.append(type as BlockType)}
                onApplyTemplate={builder.applyTemplate} />
              <LockGuide />
            </div>
            <TugasCanvas builder={builder} />
          </div>
        </>
      )}
    </form>
  );
}
