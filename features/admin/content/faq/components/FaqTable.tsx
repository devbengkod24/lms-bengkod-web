import {
  RiDeleteBinLine,
  RiEditLine,
  RiErrorWarningLine,
  RiRefreshLine,
} from "@remixicon/react";
import type { FaqItem } from "../types";

interface Props {
  faqs: FaqItem[];
  isLoading: boolean;
  error: string | null;
  offset: number;
  onRetry: () => void;
  onEdit: (faq: FaqItem) => void;
  onDelete: (id: number, question: string) => void;
}

const iconBtn =
  "inline-grid size-8 shrink-0 place-items-center rounded-lg border bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700";

export function FaqTable({
  faqs,
  isLoading,
  error,
  offset,
  onRetry,
  onEdit,
  onDelete,
}: Props) {
  return (
    <div className="overflow-x-auto">
      <table aria-label="Daftar Pertanyaan FAQ" className="w-full min-w-[640px] text-left">
        <thead className="border-y border-line bg-slate-50/60 text-xs font-medium text-muted-foreground">
          <tr className="h-10">
            <th scope="col" className="w-14 px-4 text-center font-medium">No</th>
            <th scope="col" className="w-[34%] px-4 font-medium">Pertanyaan</th>
            <th scope="col" className="px-4 font-medium">Jawaban</th>
            <th scope="col" className="w-28 px-4 pr-5 text-right font-medium">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {isLoading ? (
            <tr>
              <td colSpan={4} className="px-5 py-16 text-center text-sm text-muted-foreground">
                <span role="status">Memuat data pertanyaan...</span>
              </td>
            </tr>
          ) : error ? (
            <tr>
              <td colSpan={4} className="px-5 py-14 text-center">
                <div className="mx-auto flex max-w-md flex-col items-center gap-2.5 text-danger">
                  <RiErrorWarningLine size={24} aria-hidden />
                  <p className="text-sm font-medium text-ink">{error}</p>
                  <button
                    type="button"
                    onClick={onRetry}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-lineStrong bg-white px-3.5 text-[13px] font-medium text-ink hover:bg-navy50"
                  >
                    <RiRefreshLine size={15} aria-hidden /> Coba Lagi
                  </button>
                </div>
              </td>
            </tr>
          ) : faqs.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-5 py-16 text-center text-sm text-muted-foreground">
                <span role="status">Tidak ada pertanyaan FAQ tersedia.</span>
              </td>
            </tr>
          ) : (
            faqs.map((faq, index) => (
              <tr key={faq.id} className="h-[60px] transition-colors hover:bg-slate-50/70">
                <td className="px-4 text-center text-[13px] tabular-nums text-muted-foreground">
                  {offset + index + 1}
                </td>
                <th
                  scope="row"
                  className="px-4 py-3.5 text-[13.5px] font-semibold leading-5 text-ink [overflow-wrap:anywhere]"
                >
                  {faq.question}
                </th>
                <td className="px-4 py-3.5 text-[13.5px] font-normal leading-5 text-muted-foreground [overflow-wrap:anywhere]">
                  {faq.answer || "—"}
                </td>
                <td className="px-4 py-3.5 pr-5">
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      aria-label={`Edit FAQ ${faq.question}`}
                      onClick={() => onEdit(faq)}
                      className={`${iconBtn} border-line text-muted-foreground hover:border-navy100 hover:bg-navy50 hover:text-navy800`}
                    >
                      <RiEditLine size={16} aria-hidden />
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus FAQ ${faq.question}`}
                      onClick={() => onDelete(faq.id, faq.question)}
                      className={`${iconBtn} border-line text-danger hover:border-red-200 hover:bg-red-50`}
                    >
                      <RiDeleteBinLine size={16} aria-hidden />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
