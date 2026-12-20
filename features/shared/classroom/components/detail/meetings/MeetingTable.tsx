import { useState, type ComponentType, type ReactNode } from "react";
import type { Presence } from "@/app/interface/Kelas";
import { meetingPage, type MeetingRow } from "../../../utils/meetings";
import { MeetingPagination, type PagerProps } from "./MeetingPagination";

const badge = {
  "Hari ini": "bg-navy50 text-navy800",
  Selesai: "bg-emerald-50 text-emerald-800",
  Mendatang: "bg-slate-100 text-slate-600",
  "Belum dijadwalkan": "bg-slate-100 text-slate-600",
};

export interface ManagementTable {
  Table: ComponentType<{ headings: string[]; children: ReactNode }>;
  Pager: ComponentType<PagerProps>;
  rowClass: string;
  formatDate: (date: string) => string;
}

interface Props {
  rows: MeetingRow[];
  total: number;
  management?: ManagementTable;
  renderActions: (meeting: Presence) => ReactNode;
}

export function MeetingTable({ rows, total, management, renderActions }: Props) {
  const [requested, setPage] = useState(1);
  const size = management ? 4 : 5;
  const { page, visible } = meetingPage(rows, requested, size);
  const Table = management?.Table ?? ScheduleTable;
  const headings = management
    ? ["No", "Pertemuan", "Tanggal", "Kehadiran", "Aksi"]
    : ["Pertemuan", "Tanggal", "Status", "Kehadiran", "Aksi"];

  return (
    <>
      {!management && !rows.length ? (
        <p className="py-8 text-center !text-sm text-muted-foreground">Belum ada jadwal pertemuan.</p>
      ) : (
        <Table headings={headings}>
          {visible.map(({ meeting, status, attended }, index) => {
            const date = meeting.presence_date_formatted || (management
              ? management.formatDate(meeting.presence_date)
              : meeting.presence_date || "—");
            const title = `Pertemuan ${meeting.week}`;
            const actions = renderActions(meeting);
            if (management) {
              return (
                <tr key={meeting.id} className={management.rowClass}>
                  <td className="!pl-5 text-muted-foreground">{(page - 1) * size + index + 1}</td>
                  <td className="whitespace-nowrap font-semibold text-ink">{title}</td>
                  <td data-label="Tanggal">{date}</td>
                  <td data-label="Kehadiran" className="whitespace-nowrap font-semibold">{attended ?? "—"} / {total}</td>
                  <td className="sm:!pr-5"><div className="flex justify-end gap-1.5">{actions}</div></td>
                </tr>
              );
            }
            return (
              <tr key={meeting.id} className="grid grid-cols-[1fr_auto] items-center gap-2 py-4 transition-colors hover:bg-navy50/50 md:table-row">
                <th scope="row" className="md:px-3 md:py-3 font-semibold text-ink">{title}</th>
                <td className="md:px-3 md:py-3 col-start-1 row-start-2 text-[13px] text-muted-foreground md:text-sm">
                  {date}
                </td>
                <td className="md:px-3 md:py-3 col-start-2 row-start-1 justify-self-end">
                  <span className={`inline-block rounded-md px-2 py-1 text-xs font-medium ${badge[status]}`}>{status}</span>
                </td>
                <td className="md:px-3 md:py-3 col-start-2 row-start-2 text-right tabular-nums text-ink md:text-left">
                  {attended == null ? <span aria-label="Belum tersedia">—</span> : (
                    <>{attended}/{total}<span className="text-xs text-muted-foreground md:hidden"> hadir</span></>
                  )}
                </td>
                <td className="md:px-3 md:py-3 col-span-2 pt-1">
                  <div className="flex items-center justify-end gap-2">
                    {actions}
                  </div>
                </td>
              </tr>
            );
          })}
        </Table>
      )}
      <MeetingPagination Pager={management?.Pager} total={rows.length} size={size} page={page} change={setPage} label="pertemuan" />
    </>
  );
}

function ScheduleTable({ headings, children }: { headings: string[]; children: ReactNode }) {
  return (
    <table className="block w-full text-left text-sm md:table">
      <caption className="sr-only">Jadwal dan kehadiran mahasiswa per pertemuan</caption>
      <thead className="sr-only bg-canvas text-[13px] text-muted-foreground md:not-sr-only md:table-header-group">
        <tr>
          {headings.map(label => (
            <th key={label} scope="col" className="px-3 py-3 font-medium last:text-right">{label}</th>
          ))}
        </tr>
      </thead>
      <tbody className="block divide-y divide-line md:table-row-group">
        {children}
      </tbody>
    </table>
  );
}
