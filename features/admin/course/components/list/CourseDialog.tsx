"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function CourseDialog({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} onCancel={onClose} aria-label={title}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-6 text-ink backdrop:bg-slate-950/40">
      <h2 className="mb-4 !text-lg font-semibold">{title}</h2>
      {children}
    </dialog>
  );
}
