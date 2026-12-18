"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { outline, primary } from "../StatePanel";

interface ConfirmationProps {
  title: string;
  action: string;
  children: ReactNode;
  danger?: boolean;
  error?: string;
  onClose: () => void;
  onConfirm: () => void;
}

export function Confirmation({ title, action, children, danger, error, onClose, onConfirm }: ConfirmationProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} aria-labelledby={id} onCancel={onClose}
      onClick={event => { if (event.target === ref.current) onClose(); }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-0 text-ink backdrop:bg-slate-950/40">
      <div className="space-y-4 p-6">
        <h2 id={id} className="!text-lg font-semibold">{title}</h2>
        <div className="break-words text-sm leading-6 text-text">{children}</div>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <button className={outline} onClick={onClose}>Batal</button>
          <button className={danger ? `${primary} !bg-danger hover:!bg-red-800` : primary} onClick={onConfirm}>{action}</button>
        </div>
      </div>
    </dialog>
  );
}

export function ArchiveLearningPathModal({ name, ...props }: Pick<ConfirmationProps, "onClose" | "onConfirm" | "error"> & { name: string }) {
  return (
    <Confirmation {...props} title="Arsipkan Learning Path" action="Arsipkan">
      Arsipkan <strong>{name}</strong>? Mahasiswa yang sudah terdaftar tetap bisa belajar. Pendaftar baru tidak akan melihatnya di katalog.
    </Confirmation>
  );
}
