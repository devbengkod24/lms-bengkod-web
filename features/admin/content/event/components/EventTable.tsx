import Link from "next/link";
import {
  RiCalendarEventLine,
  RiDeleteBinLine,
  RiEditLine,
  RiErrorWarningLine,
  RiRefreshLine,
} from "@remixicon/react";
import type { EventItem } from "../types";

interface Props {
  events: EventItem[];
  isLoading: boolean;
  error: string | null;
  offset: number;
  basePath: string;
  onRetry: () => void;
  onDelete: (item: EventItem) => void;
}

const iconBtn =
  "inline-grid size-8 shrink-0 place-items-center rounded-lg border bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700";

function formatEventDate(raw?: string): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function EventTable({
  events,
  isLoading,
  error,
  offset,
  basePath,
  onRetry,
  onDelete,
}: Props) {
  return (
    <div className="overflow-x-auto">
      <table aria-label="Daftar Event" className="w-full min-w-[760px] text-left">
        <thead className="border-y border-line bg-slate-50/60 text-xs font-semibold text-text">
          <tr className="h-10">
            <th scope="col" className="w-12 px-4 text-center font-semibold">No</th>
            <th scope="col" className="w-20 px-4 font-semibold">Poster</th>
            <th scope="col" className="w-[24%] px-4 font-semibold">Judul event</th>
            <th scope="col" className="w-36 px-4 font-semibold">Tanggal event</th>
            <th scope="col" className="px-4 font-semibold">Deskripsi</th>
            <th scope="col" className="w-28 px-4 pr-5 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {isLoading ? (
            <tr>
              <td colSpan={6} className="px-5 py-16 text-center text-sm text-muted-foreground">
                <span role="status">Memuat data event...</span>
              </td>
            </tr>
          ) : error ? (
            <tr>
              <td colSpan={6} className="px-5 py-14 text-center">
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
          ) : events.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-5 py-16 text-center text-sm text-muted-foreground">
                <span role="status">Tidak ada event tersedia.</span>
              </td>
            </tr>
          ) : (
            events.map((item, index) => (
              <tr key={item.id} className="h-[64px] transition-colors hover:bg-slate-50/70">
                <td className="px-4 text-center text-[13px] tabular-nums text-muted-foreground">
                  {offset + index + 1}
                </td>
                <td className="px-4 py-3">
                  <div className="inline-grid size-10 place-items-center overflow-hidden rounded-lg border border-navy100 bg-navy50 text-navy800">
                    {item.posterUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.posterUrl}
                        alt={item.title}
                        className="size-full object-cover"
                      />
                    ) : (
                      <RiCalendarEventLine size={18} aria-hidden />
                    )}
                  </div>
                </td>
                <th
                  scope="row"
                  className="px-4 py-3 text-[13.5px] font-semibold leading-5 text-ink [overflow-wrap:anywhere]"
                >
                  {item.title}
                </th>
                <td className="whitespace-nowrap px-4 py-3 text-[13px] text-ink">
                  {formatEventDate(item.dateEvent)}
                </td>
                <td className="max-w-[360px] px-4 py-3 text-[13px] font-normal text-muted-foreground">
                  <span className="line-clamp-2 !text-[13px] leading-5">
                    {item.description || "—"}
                  </span>
                </td>
                <td className="px-4 py-3 pr-5">
                  <div className="flex justify-end gap-1.5">
                    <Link
                      href={`${basePath}/${item.id}/edit`}
                      aria-label={`Edit event ${item.title}`}
                      className={`${iconBtn} border-line text-muted-foreground hover:border-navy100 hover:bg-navy50 hover:text-navy800`}
                    >
                      <RiEditLine size={16} aria-hidden />
                    </Link>
                    <button
                      type="button"
                      aria-label={`Hapus event ${item.title}`}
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
