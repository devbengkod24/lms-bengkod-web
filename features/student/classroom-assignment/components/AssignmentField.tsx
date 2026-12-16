import { RiFileLine, RiUploadCloud2Line } from "@remixicon/react";
import { parseFileValue } from "@/app/lib/formatFile";
import type { AssignmentField as Field, SubmittedAnswer } from "../types";

function FileRow({ name, url }: { name: string; url?: string }) {
  const safeUrl = url && /^(https?:\/\/|\/(?!\/))/i.test(url) ? url : undefined;
  return (
    <div className="flex items-center gap-2 rounded-lg border border-line bg-canvas px-3 py-2 text-sm">
      <RiFileLine aria-hidden="true" className="size-4 shrink-0 text-navy800" />
      <span className="min-w-0 flex-1 break-all">{name}</span>
      {safeUrl && <a className="font-medium text-navy800 underline" href={safeUrl} target="_blank" rel="noopener noreferrer">Lihat</a>}
    </div>
  );
}

export function AssignmentField({ field, answer, editing, graded, text, file, onText, onFile }: {
  field: Field;
  answer?: SubmittedAnswer;
  editing: boolean;
  graded: boolean;
  text: string;
  file?: File;
  onText: (value: string) => void;
  onFile: (value?: File) => void;
}) {
  const isFile = field.type === "file" || field.type === "file_upload";
  if (!isFile && field.type !== "longtext") return null;

  const label = field.is_locked ? (isFile ? "Lampiran" : "Penugasan") : editing ? (isFile ? "Unggah Jawaban" : "Jawaban") : "Jawaban Terkumpul";
  const inputId = `assignment-field-${field.id}`;
  const parsed = parseFileValue(field.is_locked ? field.content : answer?.value_text);

  return (
    <section className="space-y-3 rounded-xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-ink">{label}</h2>
        {!field.is_locked && field.points != null && (
          <span className="rounded-md bg-navy50 px-2 py-1 text-xs font-medium text-navy800">
            {graded && !editing ? `${Number(answer?.score ?? 0)} / ` : ""}{field.points} poin
          </span>
        )}
      </div>
      {isFile ? (
        !field.is_locked && editing ? (
          <>
            <label htmlFor={inputId} className="flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-lineStrong bg-canvas px-3 text-center text-sm text-text hover:bg-navy50"
              onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); onFile(event.dataTransfer.files[0]); }}>
              <RiUploadCloud2Line aria-hidden="true" className="mb-1 size-6 text-navy800" />
              Seret berkas ke sini atau klik untuk memilih
              <input id={inputId} className="sr-only" type="file" onChange={(event) => onFile(event.target.files?.[0])} />
            </label>
            {file && <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="break-all">{file.name}</span>
              <button type="button" onClick={() => onFile()} className="text-danger hover:underline">Hapus berkas</button>
            </div>}
          </>
        ) : <FileRow name={(field.is_locked ? field.file_name : undefined) || parsed.fileName || (field.is_locked ? "Belum ada lampiran." : "Tidak ada berkas yang dikumpulkan.")}
          url={(field.is_locked ? field.file_url : undefined) ?? parsed.fileUrl} />
      ) : !field.is_locked && editing ? (
        <textarea aria-label="Jawaban tugas" rows={4} value={text} onChange={(event) => onText(event.target.value)}
          placeholder="Tulis jawaban di sini…" className="w-full resize-y rounded-lg border border-lineStrong bg-canvas p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700" />
      ) : <p className="whitespace-pre-wrap break-words text-sm text-text">{field.is_locked ? field.content || "Belum ada instruksi." : answer?.value_text || "Tidak ada jawaban."}</p>}
    </section>
  );
}
