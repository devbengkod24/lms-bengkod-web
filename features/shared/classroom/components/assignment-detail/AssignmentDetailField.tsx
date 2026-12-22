"use client";

import { RiExternalLinkLine, RiFileLine, RiUploadCloud2Line } from "@remixicon/react";
import { useRef } from "react";
import { parseFileValue } from "@/app/lib/formatFile";
import type { AssignmentField as Field, SubmittedAnswer } from "../../types/assignmentDetail";

function readable(name: string) {
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}

function FileRow({ name, url }: { name: string; url?: string }) {
  const safeUrl = url && /^(https?:\/\/|\/(?!\/))/i.test(url) ? url : undefined;
  return (
    <div className="flex items-center gap-2 rounded-lg border border-line bg-canvas px-3 py-2 text-sm">
      <RiFileLine aria-hidden="true" className="size-4 shrink-0 text-navy800" />
      <span className="min-w-0 flex-1 break-all">{readable(name)}</span>
      {safeUrl && <a className="inline-flex items-center gap-1 font-medium text-navy800 hover:underline" href={safeUrl} target="_blank" rel="noopener noreferrer">Lihat <RiExternalLinkLine aria-hidden="true" className="size-4" /></a>}
    </div>
  );
}

export function AssignmentDetailField({ field, answer, editing, graded, text, file, onText, onFile }: {
  field: Field;
  answer?: SubmittedAnswer;
  editing: boolean;
  graded: boolean;
  text: string;
  file?: File;
  onText: (value: string) => void;
  onFile: (value?: File) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const isFile = field.type === "file" || field.type === "file_upload";
  if (!isFile && field.type !== "longtext") return null;

  const label = isFile ? "Berkas Jawaban" : "Jawaban Teks";
  const inputId = `assignment-field-${field.id}`;
  const parsed = parseFileValue(field.is_locked ? field.content : answer?.value_text);

  return (
    <div className={field.is_locked ? "pb-4 first-of-type:pt-4" : "space-y-3 border-b border-slate-100 py-5 last:border-0"}>
      {!field.is_locked && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id={inputId + "-title"} className="!text-sm font-semibold text-ink">{label}</h3>
          {field.points != null && (
            <span className="rounded-md bg-navy50 px-2 py-1 text-xs font-medium text-navy800">
              {graded && !editing ? `${Number(answer?.score ?? 0)} / ` : ""}{field.points} poin
            </span>
          )}
        </div>
      )}
      {isFile ? (
        !field.is_locked && editing ? (
          <>
            <label htmlFor={inputId} className="flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-navy100 bg-slate-50 px-3 text-center text-sm text-text hover:bg-navy50 focus-within:ring-2 focus-within:ring-navy700"
              onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); onFile(event.dataTransfer.files[0]); }}>
              <RiUploadCloud2Line aria-hidden="true" className="mb-2 size-9 rounded-lg bg-navy50 p-1.5 text-navy800" />
              Seret dan lepas berkas di sini
              <span className="mt-1 text-xs text-muted-foreground">atau <span className="font-semibold text-navy800 underline underline-offset-2">Pilih Berkas</span></span>
              <input ref={input} id={inputId} aria-labelledby={inputId + "-title"} className="sr-only" type="file" onChange={(event) => onFile(event.target.files?.[0])} />
            </label>
            {file && (
              <div className="flex items-center gap-2 rounded-lg border border-line p-3 text-sm">
                <RiFileLine aria-hidden="true" className="size-5 shrink-0 text-navy800" />
                <span className="min-w-0 flex-1 break-all">{file.name}</span>
                <button type="button" onClick={() => {
                  if (input.current) input.current.value = "";
                  onFile();
                }} className="shrink-0 text-xs font-medium text-danger hover:underline">Hapus berkas</button>
              </div>
            )}
            {!file && parsed.fileName && <FileRow name={parsed.fileName} url={parsed.fileUrl} />}
          </>
        ) : <FileRow name={(field.is_locked ? field.file_name : undefined) || parsed.fileName || (field.is_locked ? "Belum ada lampiran." : "Tidak ada berkas yang dikumpulkan.")}
          url={(field.is_locked ? field.file_url : undefined) ?? parsed.fileUrl} />
      ) : !field.is_locked && editing ? (
        <textarea aria-labelledby={inputId + "-title"} rows={5} value={text} onChange={(event) => onText(event.target.value)}
          placeholder="Tulis jawaban di sini…" className="min-h-36 w-full scroll-mb-24 resize-y rounded-xl border border-lineStrong bg-white p-3 text-sm leading-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700" />
      ) : <p className="whitespace-pre-wrap break-words !text-sm leading-6 text-text">{field.is_locked ? field.content || "Belum ada instruksi." : answer?.value_text || "Tidak ada jawaban."}</p>}
    </div>
  );
}
