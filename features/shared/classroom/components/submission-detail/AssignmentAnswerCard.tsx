import type { AnswerProps } from "../../types/submissionDetail";
import { parseFileValue } from "@/app/lib/formatFile";
import { ScoreInput } from "./ScoreInput";

export function AssignmentAnswerCard(props: AnswerProps) {
  const { q, answer, scores } = props;
  const isLocked = q.is_locked ?? true;

  // LOCKED = instruksi/soal
  if (isLocked) {
    // locked file = lampiran ketentuan soal
    if (q.type === "file" || q.type === "file_upload") {
      const parsed = parseFileValue(q.file_url || q.content);
      const fileName = q.file_name || parsed.fileName;
      const fileUrl = q.file_url || parsed.fileUrl;
      return (
        <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
          <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase mb-2.5 flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
            </svg>
            Lampiran
          </p>
          {fileUrl ? (
            <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
              <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
              </div>
              <span className="flex-1 text-[13px] font-medium text-gray-800 truncate">{fileName || "File lampiran"}</span>
              <a href={fileUrl} target="_blank" rel="noopener noreferrer"
                className="text-[13px] text-blue-600 font-medium flex items-center gap-1 hover:underline flex-shrink-0">
                Lihat
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
              <span className="text-[13px] text-gray-400">Belum ada file ketentuan</span>
            </div>
          )}
        </div>
      );
    }

    // locked longtext / default = penugasan / instruksi
    return (
      <div className="border-l-4 border-blue-500 bg-white pl-4 pr-4 py-3 rounded-r-lg">
        <p className="text-[11px] font-semibold tracking-widest text-blue-500 uppercase mb-1.5 m-0">
          Penugasan
        </p>
        <p className="text-[14px] text-gray-800 leading-relaxed m-0 whitespace-pre-wrap">
          {q.content || "Tidak ada instruksi"}
        </p>
      </div>
    );
  }

  // UNLOCKED longtext = jawaban essay siswa → tampil + input nilai
  if (q.type === "longtext") {
    return (
      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
        <div className="flex items-center mb-3">
          <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Jawaban
          </p>
          <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
            {scores[q.id] ?? 0} / {q.points || 0} poin
          </span>
        </div>
        <div className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[14px] text-gray-800 bg-gray-50 min-h-[96px] whitespace-pre-wrap mb-3">
          {answer?.value_text || <span className="text-gray-400 italic">Tidak ada jawaban</span>}
        </div>
        <ScoreInput {...props} />
      </div>
    );
  }

  // UNLOCKED file = upload jawaban siswa → tampil file + input nilai
  if (q.type === "file" || q.type === "file_upload") {
    const parsed = parseFileValue(answer?.value_text);
    const fileUrl = parsed.fileUrl;
    const fileName = parsed.fileName;
    return (
      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
        <div className="flex items-center mb-3">
          <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            Upload Jawaban
          </p>
          <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
            {scores[q.id] ?? 0} / {q.points || 0} poin
          </span>
        </div>
        {fileUrl ? (
          <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2 mb-3">
            <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
            <span className="flex-1 text-[13px] font-medium text-gray-800 truncate">{fileName || "File jawaban"}</span>
            <a href={fileUrl} target="_blank" rel="noopener noreferrer"
              className="text-[13px] text-blue-600 font-medium flex items-center gap-1 hover:underline flex-shrink-0">
              Lihat
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </a>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2 mb-3">
            <span className="text-[13px] text-gray-400 italic">Tidak ada file jawaban</span>
          </div>
        )}
        <ScoreInput {...props} />
      </div>
    );
  }

  return null;
}
