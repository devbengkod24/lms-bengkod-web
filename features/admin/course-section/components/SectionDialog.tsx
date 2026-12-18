import { RiCheckLine } from "@remixicon/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { CategoryType } from "../types";
import { danger, primary, secondary } from "./SectionIcons";

interface DialogProps {
  title: string;
  close: () => void;
  submit: () => Promise<void>;
  children?: ReactNode;
  value?: string;
  onChange?: (value: string) => void;
  category?: CategoryType;
  select?: (category: CategoryType) => void;
  chapter?: boolean;
  hasFinalQuiz?: boolean;
  destructive?: boolean;
}

export function SectionDialog({
  title, close, submit, children, value, onChange, category, select, chapter, hasFinalQuiz, destructive,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog ref={ref} aria-labelledby="section-dialog-title" onCancel={event => {
      event.preventDefault();
      if (!busy) close();
    }} className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-6 text-sm text-ink shadow-lg backdrop:bg-navy950/40">
      <form className="space-y-5" onSubmit={async event => {
        event.preventDefault();
        if (busy) return;
        setBusy(true);
        try { await submit(); } finally { setBusy(false); }
      }}>
        <h2 id="section-dialog-title" className="!text-lg font-bold">{title}</h2>
        {children}
        {onChange && (
          <label htmlFor="section-title" className="block font-medium">
            Judul
            <input id="section-title" required value={value} disabled={busy} onChange={event => onChange(event.target.value)}
              className="mt-2 block h-11 w-full rounded-lg border border-lineStrong px-3 font-normal focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100" />
          </label>
        )}
        {select && (
          <fieldset disabled={busy}>
            <legend className="mb-2 font-medium">Jenis</legend>
            <div className="grid grid-cols-3 gap-2">
              {(["article", "tugas", "quiz"] as const).map(type => (
                <button key={type} type="button" aria-pressed={category === type} disabled={type === "quiz" && hasFinalQuiz}
                  className={`${secondary} !px-1 aria-pressed:border-navy800 aria-pressed:bg-navy50 aria-pressed:text-navy800`}
                  onClick={() => select(type)}>
                  {type === "article" ? (chapter ? "Bab" : "Artikel") : type === "quiz" ? (chapter ? "Kuis akhir" : "Kuis") : "Tugas"}
                </button>
              ))}
            </div>
            {hasFinalQuiz && <p className="mt-2 !text-xs text-muted-foreground">Kursus ini sudah punya kuis akhir.</p>}
          </fieldset>
        )}
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <button type="button" className={secondary} disabled={busy} onClick={close}>Batal</button>
          <button type="submit" className={destructive ? danger : primary} disabled={busy || value?.trim() === ""}>
            {!destructive && <RiCheckLine size={16} aria-hidden />}
            {destructive ? "Hapus" : "Simpan"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
