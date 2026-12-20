"use client";

import type { DraggableProvidedDragHandleProps } from "@hello-pangea/dnd";
import { RiDeleteBinLine, RiDraggable, RiUpload2Line } from "@remixicon/react";
import { fileSettings, isFile, toggleLock, type Block, type FileSettings } from "./tugasModel";

interface Props {
  block: Block;
  number: number;
  handle: DraggableProvidedDragHandleProps | null;
  onChange: (block: Block) => void;
  onDelete: () => void;
  onUpload: (file: File) => void;
  uploading: boolean;
}

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700 focus-visible:ring-offset-1";
const field = "mt-2 block w-full rounded-lg border border-lineStrong bg-white px-3 py-2 text-[13px] text-ink placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100";

function FileBlock({ block, number, onChange, onUpload, uploading }: Omit<Props, "handle" | "onDelete">) {
  const file = fileSettings(block.content);
  const update = (changes: Partial<FileSettings>) => onChange({ ...block, content: JSON.stringify({ ...file, ...changes }) });
  return (
    <>
      <label className={`relative flex min-h-[76px] items-center justify-center gap-2 rounded-lg border border-line bg-white p-3 text-xs text-muted-foreground hover:border-navy700 focus-within:ring-2 focus-within:ring-navy700 ${uploading ? "cursor-wait" : "cursor-pointer"}`}
        onDragOver={event => {
          if (event.dataTransfer.types.includes("Files")) event.preventDefault();
        }}
        onDrop={event => {
          if (!event.dataTransfer.files.length) return;
          event.preventDefault();
          event.stopPropagation();
          if (!uploading) onUpload(event.dataTransfer.files[0]);
        }}>
        <RiUpload2Line size={16} aria-hidden className="shrink-0" />
        <span className="min-w-0 break-words">
          {block.is_locked && "File ketentuan: "}
          {uploading ? "Mengunggah file..." : file.uploadedFileName ? `${file.uploadedFileName} (ganti file)` : "Klik upload atau drag & drop file"}
        </span>
        <input type="file" disabled={uploading} className="absolute inset-0 w-full cursor-pointer opacity-0"
          aria-label={`Unggah file blok ${number}`}
          onChange={event => {
            const selected = event.target.files?.[0];
            if (selected) onUpload(selected);
            event.target.value = "";
          }} />
      </label>
      <details className="mt-1 text-xs text-muted-foreground [&_label]:text-xs">
        <summary className={`cursor-pointer rounded py-2 hover:text-navy800 ${focus}`}>Label dan tipe file</summary>
        <div className="grid gap-3 sm:grid-cols-2">
          <label>Label file
            <input className={field} value={file.label ?? ""} onChange={event => update({ label: event.target.value })} />
          </label>
          <label>Tipe file
            <input className={field} placeholder="PDF, ZIP" value={file.allowedTypes ?? ""}
              onChange={event => update({ allowedTypes: event.target.value })} />
          </label>
        </div>
      </details>
    </>
  );
}

export function BlockCard(props: Props) {
  const { block, number, handle, onChange, onDelete, uploading } = props;
  const locked = !!block.is_locked;
  const file = isFile(block.type);
  return (
    <article aria-label={`Blok ${number}`}
      className={`rounded-[10px] border border-l-[3px] border-line bg-slate-50 px-3 py-3 md:px-4 ${locked ? "border-l-navy800" : "border-l-slate-400"}`}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1">
          <span {...handle} aria-label={`Seret blok ${number}`}
            className={`-ml-2 grid size-11 cursor-grab place-items-center rounded text-muted-foreground hover:bg-navy100 md:size-7 ${focus}`}>
            <RiDraggable size={16} aria-hidden />
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
            {file ? "File Upload" : block.type === "longtext" ? "Long Text" : block.type.replace("_", " ")}
          </span>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
          <label className="flex h-11 items-center gap-2 rounded-lg border border-lineStrong bg-white px-2 !text-[11px] focus-within:ring-2 focus-within:ring-navy700 md:h-7">
            Poin
            <input type="number" min={0} max={100} disabled={locked} value={locked ? 0 : block.points}
              onChange={event => onChange({ ...block, points: parseInt(event.target.value) || 0 })}
              className="w-8 border-l border-line text-right text-xs font-bold text-navy800 outline-none disabled:cursor-not-allowed disabled:text-muted-foreground [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
          </label>
          <button type="button" role="switch" aria-checked={locked} onClick={() => onChange(toggleLock(block))}
            className={`flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-line bg-white px-2 hover:border-navy700 md:h-7 ${focus}`}>
            Kunci Komponen
            <span aria-hidden className={`w-7 rounded-full p-0.5 ${locked ? "bg-navy800" : "bg-slate-400"}`}>
              <span className={`block size-3 rounded-full bg-white ${locked ? "translate-x-3" : ""}`} />
            </span>
          </button>
          <button type="button" onClick={onDelete} disabled={uploading} aria-label={`Hapus blok ${number}`}
            className={`grid size-11 cursor-pointer place-items-center rounded-lg border border-red-200 bg-white text-danger hover:bg-red-50 disabled:cursor-not-allowed md:size-7 ${focus}`}>
            <RiDeleteBinLine size={14} aria-hidden />
          </button>
        </div>
      </div>
      {file ? <FileBlock {...props} /> : (
        <label className="block text-xs text-muted-foreground">
          Instruksi / Tugas
          <textarea className={`${field} min-h-[72px] resize-y`} rows={2} value={block.content}
            placeholder="Tulis instruksi untuk mahasiswa" onChange={event => onChange({ ...block, content: event.target.value })} />
        </label>
      )}
    </article>
  );
}
