import {
  RiErrorWarningLine,
  RiFileCopyLine,
  RiRefreshLine,
  RiSendPlaneLine,
} from "@remixicon/react";
import { toast } from "react-toastify";
import type { TokenItem } from "../types";

interface Props {
  tokens: TokenItem[];
  isLoading: boolean;
  error: string | null;
  selectedIds: number[];
  onToggleSelect: (id: number) => void;
  onToggleSelectAll: () => void;
  onRetry: () => void;
  onSend: () => void;
}

const iconBtn =
  "inline-grid size-8 shrink-0 place-items-center rounded-lg border bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700";

function formatTokenDate(raw?: string): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function TokenTable({
  tokens,
  isLoading,
  error,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onRetry,
  onSend,
}: Props) {
  const allSelected = tokens.length > 0 && selectedIds.length === tokens.length;

  const copyToken = (code: string) => {
    navigator.clipboard?.writeText(code);
    toast.success(`Kode token ${code} disalin`);
  };

  return (
    <div className="overflow-x-auto">
      <table aria-label="Daftar Token" className="w-full min-w-[740px] text-left">
        <thead className="border-y border-line bg-slate-50/60 text-xs font-semibold text-text">
          <tr className="h-10">
            <th scope="col" className="w-12 px-4 text-center">
              <input
                type="checkbox"
                aria-label="Pilih semua token"
                checked={allSelected}
                onChange={onToggleSelectAll}
                className="size-4 rounded border-lineStrong text-navy800 focus:ring-navy700"
              />
            </th>
            <th scope="col" className="px-4 font-semibold">Kode token</th>
            <th scope="col" className="px-4 font-semibold">Tanggal aktif</th>
            <th scope="col" className="px-4 font-semibold">Tanggal kedaluwarsa</th>
            <th scope="col" className="px-4 font-semibold">Status</th>
            <th scope="col" className="w-28 px-4 pr-5 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {isLoading ? (
            <tr>
              <td colSpan={6} className="px-5 py-16 text-center text-sm text-muted-foreground">
                <span role="status">Memuat data token...</span>
              </td>
            </tr>
          ) : error ? (
            <tr>
              <td colSpan={6} className="px-5 py-14 text-center">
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
          ) : tokens.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-5 py-16 text-center text-sm text-muted-foreground">
                <span role="status">Tidak ada data token tersedia.</span>
              </td>
            </tr>
          ) : (
            tokens.map((item) => (
              <tr key={item.id} className="h-[60px] transition-colors hover:bg-slate-50/70">
                <td className="px-4 text-center">
                  <input
                    type="checkbox"
                    aria-label={`Pilih token ${item.token}`}
                    checked={selectedIds.includes(item.id)}
                    onChange={() => onToggleSelect(item.id)}
                    className="size-4 rounded border-lineStrong text-navy800 focus:ring-navy700"
                  />
                </td>
                <td className="px-4 py-3">
                  <span className="inline-block rounded-md border border-line bg-slate-50/70 px-2.5 py-1 font-mono text-xs font-semibold text-ink">
                    {item.token}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-[13px] text-ink">
                  {formatTokenDate(item.started)}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-[13px] text-ink">
                  {formatTokenDate(item.expired)}
                </td>
                <td className="px-4 py-3">
                  {item.isExpired ? (
                    <span className="inline-flex items-center rounded-md border border-navy100 bg-navy50 px-2.5 py-1 text-xs font-semibold text-navy800">
                      Kedaluwarsa
                    </span>
                  ) : item.isUsed ? (
                    <span className="inline-flex items-center rounded-md border border-navy100 bg-navy50 px-2.5 py-1 text-xs font-semibold text-navy800">
                      Digunakan
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-md border border-navy100 bg-navy50 px-2.5 py-1 text-xs font-semibold text-navy800">
                      Belum digunakan
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 pr-5">
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      aria-label={`Kirim token ${item.token}`}
                      onClick={onSend}
                      className={`${iconBtn} border-line text-muted-foreground hover:border-navy100 hover:bg-navy50 hover:text-navy800`}
                    >
                      <RiSendPlaneLine size={16} aria-hidden />
                    </button>
                    <button
                      type="button"
                      aria-label={`Salin token ${item.token}`}
                      onClick={() => copyToken(item.token)}
                      className={`${iconBtn} border-line text-muted-foreground hover:border-navy100 hover:bg-navy50 hover:text-navy800`}
                    >
                      <RiFileCopyLine size={16} aria-hidden />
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
