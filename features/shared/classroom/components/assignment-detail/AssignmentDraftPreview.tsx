"use client";

import { useState } from "react";
import { Button } from "@/features/shared/ui";
import type { PreviewBlock } from "../../../kursus/preview";
import { draftAssignment, groupFields } from "../../utils/assignmentDetail";
import { AssignmentDetailHeader } from "./AssignmentDetailHeader";
import { AssignmentDetailSections } from "./AssignmentDetailSections";

interface Props {
  draft: { title: string; startTime: string; deadline: string; blocks: PreviewBlock[] } | null;
}

const empty = <p className="rounded-2xl border border-line bg-white py-8 text-center text-sm text-muted-foreground">Belum ada komponen tugas</p>;

// Jawaban dan berkas hanya disimpan di state halaman ini, tidak dikirim ke server.
export function AssignmentDraftPreview({ draft }: Props) {
  const [text, setText] = useState<Record<number, string>>({});
  const [files, setFiles] = useState<Record<number, File>>({});
  if (!draft) return empty;
  const assignment = draftAssignment(draft);
  const fields = assignment.builder_fields ?? [];

  return (
    <div className="space-y-4">
      <AssignmentDetailHeader assignment={assignment} heading="h2" />
      {groupFields(fields).length ? (
        <AssignmentDetailSections fields={fields} editing graded={false} files={files}
          textFor={(field) => text[field.id] ?? ""}
          onText={(id, value) => setText((previous) => ({ ...previous, [id]: value }))}
          onFile={(id, value) => setFiles((previous) => ({ ...previous, [id]: value }))}
          footer={(
            <>
              <p className="mr-auto !text-xs text-muted-foreground">Pengumpulan tidak aktif di pratinjau.</p>
              <Button disabled className="h-11 rounded-lg bg-navy800 px-5 text-white shadow-none">Kumpulkan Tugas</Button>
            </>
          )} />
      ) : empty}
    </div>
  );
}
