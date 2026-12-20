import { RiArrowRightUpLine } from "@remixicon/react";
import { parseFileValue } from "@/app/lib/formatFile";
import { secondary } from "../detail/DetailControls";
import type { SubmissionField } from "../../types/submissionDetail";

interface AttachmentProps {
  q: SubmissionField;
  answer?: { value_text?: string | null };
  locked: boolean;
}

export function AnswerAttachment({ q, answer, locked }: AttachmentProps) {
  const parsed = parseFileValue(locked ? q.file_url || q.content : answer?.value_text);
  const url = locked ? q.file_url || parsed.fileUrl : parsed.fileUrl;
  const name = locked ? q.file_name || parsed.fileName : parsed.fileName;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-slate-50 p-3 text-sm">
      {url ? (
        <>
          <span className="min-w-0 font-medium text-ink [overflow-wrap:anywhere]">{name || "Berkas"}</span>
          <a className={secondary} href={url} target="_blank" rel="noopener noreferrer">
            Buka Berkas <RiArrowRightUpLine size={16} aria-hidden />
          </a>
        </>
      ) : locked ? "Belum ada lampiran" : "Tidak ada berkas jawaban"}
    </div>
  );
}
