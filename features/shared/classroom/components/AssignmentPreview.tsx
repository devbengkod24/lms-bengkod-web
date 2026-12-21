"use client";

import { MaterialPreviewLayout, TugasPreview } from "@/features/shared/kursus/preview";
import { useAssignmentPreview } from "../hooks/useAssignmentPreview";

export function AssignmentPreview() {
  const draft = useAssignmentPreview();
  return (
    <MaterialPreviewLayout category="tugas" loading={draft === undefined}>
      {draft === "error" ? (
        <p role="alert" className="rounded-lg bg-dangerBg p-4 text-sm text-danger">
          Pratinjau tidak dapat dimuat. Buka kembali editor tugas.
        </p>
      ) : (
        <>
          {draft && <TugasPreview title={draft.title} startTime={draft.startTime} deadline={draft.deadline} blocks={draft.blocks} />}
          {!draft?.blocks.length && <p className="py-8 text-center text-sm text-muted-foreground">Belum ada komponen tugas</p>}
        </>
      )}
    </MaterialPreviewLayout>
  );
}
