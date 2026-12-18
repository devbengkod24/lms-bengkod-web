import {
  RiDeleteBinLine,
  RiErrorWarningLine,
  RiRefreshLine,
} from "@remixicon/react";
import type { ActivityLogItem } from "../types";
import { formatLogTime, getActionMeta } from "../utils/formatters";

interface Props {
  logs: ActivityLogItem[];
  isLoading: boolean;
  error: string | null;
  selectedIds: number[];
  onToggleSelect: (id: number) => void;
  onToggleSelectAll: () => void;
  onRetry: () => void;
  onDelete: (item: ActivityLogItem) => void;
}

export function ActivityLogTable({
  logs,
  isLoading,
  error,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onRetry,
  onDelete,
}: Props) {
  const allSelected = logs.length > 0 && selectedIds.length === logs.length;

  return (
    <div className="overflow-x-auto">
      <table aria-label="Daftar Log Aktivitas" className="w-full min-w-[780px] text-left">
        <thead className="border-b border-line bg-slate-50/70 text-xs font-semibold text-ink">
          <tr className="h-11">
            <th scope="col" className="w-12 px-4 text-center">
              <input
                type="checkbox"
                aria-label="Pilih semua log"
                checked={allSelected}
                onChange={onToggleSelectAll}
                className="size-4 rounded border-lineStrong text-navy800 focus:ring-navy700"
              />
            </th>
            <th scope="col" className="px-4 font-semibold">Nama Pengguna</th>
            <th scope="col" className="px-4 font-semibold">Aksi</th>
            <th scope="col" className="px-4 font-semibold">IP Address</th>
            <th scope="col" className="px-4 font-semibold">Device</th>
            <th scope="col" className="px-4 font-semibold">Waktu</th>
            <th scope="col" className="w-24 px-4 pr-5 text-center font-semibold">Hapus</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {isLoading ? (
            <tr>
              <td colSpan={7} className="px-5 py-16 text-center text-sm text-muted-foreground">
                <span role="status">Memuat data log aktivitas...</span>
              </td>
            </tr>
          ) : error ? (
            <tr>
              <td colSpan={7} className="px-5 py-14 text-center">
                <div className="mx-auto flex max-w-md flex-col items-center gap-2.5 text-danger">
                  <RiErrorWarningLine size={24} aria-hidden />
                  <p className="!text-sm font-medium text-ink">{error}</p>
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
          ) : logs.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-5 py-16 text-center text-sm text-muted-foreground">
                <span role="status">Tidak ada log aktivitas tersedia.</span>
              </td>
            </tr>
          ) : (
            logs.map((item) => {
              const { label, badgeClass } = getActionMeta(item.action);
              return (
                <tr key={item.id} className="h-[58px] transition-colors hover:bg-slate-50/70">
                  <td className="px-4 text-center">
                    <input
                      type="checkbox"
                      aria-label={`Pilih log ${item.name}`}
                      checked={selectedIds.includes(item.id)}
                      onChange={() => onToggleSelect(item.id)}
                      className="size-4 rounded border-lineStrong text-navy800 focus:ring-navy700"
                    />
                  </td>
                  <th
                    scope="row"
                    className="px-4 py-3 text-[13px] font-bold text-navy800 [overflow-wrap:anywhere]"
                  >
                    {item.name}
                  </th>
                  <td className="px-4 py-3">
                    <span
                      title={item.action}
                      className={`inline-flex h-6 w-20 items-center justify-center rounded-md text-xs font-semibold ${badgeClass}`}
                    >
                      {label}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-[13px] font-normal tabular-nums text-text">
                    {item.ipAddress}
                  </td>
                  <td className="px-4 py-3 text-[13px] font-normal text-text [overflow-wrap:anywhere]">
                    {item.device}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-[13px] font-normal text-text">
                    {formatLogTime(item.createdAt)}
                  </td>
                  <td className="px-4 py-3 pr-5 text-center">
                    <button
                      type="button"
                      aria-label={`Hapus log ${item.name}`}
                      onClick={() => onDelete(item)}
                      className="inline-grid size-8 place-items-center rounded-md bg-red-500 text-white transition-colors hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                      <RiDeleteBinLine size={16} aria-hidden />
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
