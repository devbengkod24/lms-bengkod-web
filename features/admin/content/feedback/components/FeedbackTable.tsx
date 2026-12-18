import {
  RiDeleteBinLine,
  RiErrorWarningLine,
  RiEyeLine,
  RiRefreshLine,
} from "@remixicon/react";
import type { FeedbackItem } from "../types";
import { FeedbackStars } from "./FeedbackStars";

interface Props {
  feedbacks: FeedbackItem[];
  isLoading: boolean;
  error: string | null;
  offset: number;
  onRetry: () => void;
  onView: (item: FeedbackItem) => void;
  onDelete: (item: FeedbackItem) => void;
}

const iconBtn =
  "inline-grid size-8 shrink-0 place-items-center rounded-lg border bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700";

function formatShortDate(raw?: string): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function FeedbackTable({
  feedbacks,
  isLoading,
  error,
  offset,
  onRetry,
  onView,
  onDelete,
}: Props) {
  return (
    <div className="overflow-x-auto">
      <table aria-label="Daftar Feedback Mahasiswa" className="w-full min-w-[820px] text-left">
        <thead className="border-y border-line bg-slate-50/60 text-xs font-semibold text-text">
          <tr className="h-10">
            <th scope="col" className="w-12 px-4 text-center font-semibold">No</th>
            <th scope="col" className="px-4 font-semibold">Mahasiswa</th>
            <th scope="col" className="px-4 font-semibold">Kursus</th>
            <th scope="col" className="w-32 px-4 font-semibold">Rating</th>
            <th scope="col" className="px-4 font-semibold">Komentar</th>
            <th scope="col" className="w-32 px-4 font-semibold">Dikirim</th>
            <th scope="col" className="w-24 px-4 pr-5 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {isLoading ? (
            <tr>
              <td colSpan={7} className="px-5 py-16 text-center text-sm text-muted-foreground">
                <span role="status">Memuat data feedback mahasiswa...</span>
              </td>
            </tr>
          ) : error ? (
            <tr>
              <td colSpan={7} className="px-5 py-14 text-center">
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
          ) : feedbacks.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-5 py-16 text-center text-sm text-muted-foreground">
                <span role="status">Tidak ada feedback mahasiswa tersedia.</span>
              </td>
            </tr>
          ) : (
            feedbacks.map((item, index) => (
              <tr key={item.id} className="h-[64px] transition-colors hover:bg-slate-50/70">
                <td className="px-4 text-center text-[13px] tabular-nums text-muted-foreground">
                  {offset + index + 1}
                </td>
                <th scope="row" className="px-4 py-3 font-normal">
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-semibold leading-5 text-ink [overflow-wrap:anywhere]">
                      {item.studentName}
                    </div>
                    {item.studentNim && (
                      <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                        {item.studentNim}
                      </div>
                    )}
                  </div>
                </th>
                <td className="px-4 py-3 text-[13px] font-normal text-ink [overflow-wrap:anywhere]">
                  {item.courseTitle}
                </td>
                <td className="px-4 py-3">
                  <FeedbackStars rating={item.rating} />
                </td>
                <td className="max-w-[320px] px-4 py-3 text-[13px] font-normal text-ink">
                  <span className="line-clamp-2 !text-[13px] leading-5">{item.comment || "—"}</span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-[13px] text-muted-foreground">
                  {formatShortDate(item.createdAt)}
                </td>
                <td className="px-4 py-3 pr-5">
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      aria-label={`Lihat feedback ${item.studentName}`}
                      onClick={() => onView(item)}
                      className={`${iconBtn} border-line text-muted-foreground hover:border-navy100 hover:bg-navy50 hover:text-navy800`}
                    >
                      <RiEyeLine size={16} aria-hidden />
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus feedback ${item.studentName}`}
                      onClick={() => onDelete(item)}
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
