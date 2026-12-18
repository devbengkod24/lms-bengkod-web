import Link from "next/link";
import {
  RiDeleteBinLine,
  RiEditLine,
  RiErrorWarningLine,
  RiEyeLine,
  RiRefreshLine,
} from "@remixicon/react";
import type { TemplateCategory, TemplateItem } from "../types";

interface Props {
  templates: TemplateItem[];
  isLoading: boolean;
  error: string | null;
  offset: number;
  basePath: string;
  onRetry: () => void;
  onDelete: (item: TemplateItem) => void;
}

const iconBtn =
  "inline-grid size-8 shrink-0 place-items-center rounded-lg border bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700";

const CATEGORY_STYLE: Record<TemplateCategory, { label: string; cls: string }> = {
  quiz: {
    label: "Quiz",
    cls: "border-navy100 bg-navy50/60 text-navy800",
  },
  tugas: {
    label: "Tugas",
    cls: "border-navy100 bg-navy50 text-navy800 font-semibold",
  },
  artikel: {
    label: "Artikel",
    cls: "border-line bg-slate-100 text-text",
  },
};

export function TemplateTable({
  templates,
  isLoading,
  error,
  offset,
  basePath,
  onRetry,
  onDelete,
}: Props) {
  return (
    <div className="overflow-x-auto">
      <table aria-label="Daftar Template" className="w-full min-w-[700px] text-left">
        <thead className="border-y border-line bg-slate-50/60 text-xs font-semibold text-text">
          <tr className="h-10">
            <th scope="col" className="w-12 px-4 text-center font-semibold">No</th>
            <th scope="col" className="w-[28%] px-4 font-semibold">Nama template</th>
            <th scope="col" className="px-4 font-semibold">Deskripsi</th>
            <th scope="col" className="w-28 px-4 font-semibold">Kategori</th>
            <th scope="col" className="w-32 px-4 pr-5 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {isLoading ? (
            <tr>
              <td colSpan={5} className="px-5 py-16 text-center text-sm text-muted-foreground">
                <span role="status">Memuat data template...</span>
              </td>
            </tr>
          ) : error ? (
            <tr>
              <td colSpan={5} className="px-5 py-14 text-center">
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
          ) : templates.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-5 py-16 text-center text-sm text-muted-foreground">
                <span role="status">Tidak ada template tersedia.</span>
              </td>
            </tr>
          ) : (
            templates.map((item, index) => {
              const badge = CATEGORY_STYLE[item.category];
              return (
                <tr key={item.id} className="h-[60px] transition-colors hover:bg-slate-50/70">
                  <td className="px-4 text-center text-[13px] tabular-nums text-muted-foreground">
                    {offset + index + 1}
                  </td>
                  <th
                    scope="row"
                    className="px-4 py-3 text-[13.5px] font-semibold leading-5 text-ink [overflow-wrap:anywhere]"
                  >
                    {item.name}
                  </th>
                  <td className="px-4 py-3 text-[13px] font-normal text-muted-foreground [overflow-wrap:anywhere]">
                    {item.description || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex h-6 w-16 items-center justify-center rounded-md border text-xs font-medium ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 pr-5">
                    <div className="flex justify-end gap-1.5">
                      <Link
                        href={`${basePath}/preview/${item.id}`}
                        aria-label={`Preview template ${item.name}`}
                        className={`${iconBtn} border-line text-muted-foreground hover:border-navy100 hover:bg-navy50 hover:text-navy800`}
                      >
                        <RiEyeLine size={16} aria-hidden />
                      </Link>
                      <Link
                        href={`${basePath}/builder/${item.id}`}
                        aria-label={`Edit template ${item.name}`}
                        className={`${iconBtn} border-line text-muted-foreground hover:border-navy100 hover:bg-navy50 hover:text-navy800`}
                      >
                        <RiEditLine size={16} aria-hidden />
                      </Link>
                      <button
                        type="button"
                        aria-label={`Hapus template ${item.name}`}
                        onClick={() => onDelete(item)}
                        className={`${iconBtn} border-line text-danger hover:border-red-200 hover:bg-red-50`}
                      >
                        <RiDeleteBinLine size={16} aria-hidden />
                      </button>
                    </div>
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
