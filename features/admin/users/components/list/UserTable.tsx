import Link from "next/link";
import {
  RiDeleteBinLine,
  RiEditLine,
  RiErrorWarningLine,
  RiRefreshLine,
} from "@remixicon/react";
import type { UserRecord } from "../../types";
import { formatShortDate, type UserRoleConfig } from "../../utils/userConfig";

interface Props {
  config: UserRoleConfig;
  users: UserRecord[];
  isLoading: boolean;
  error: string | null;
  offset: number;
  editBasePath: string;
  onRetry: () => void;
  onDelete: (id: number, name: string) => void;
}

const iconBtn =
  "inline-grid size-8 shrink-0 place-items-center rounded-lg border bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700";

export function UserTable({
  config,
  users,
  isLoading,
  error,
  offset,
  editBasePath,
  onRetry,
  onDelete,
}: Props) {
  const colCount =
    5 + (config.hasCreatedAt ? 1 : 0) + (config.hasClassrooms ? 2 : 0);

  return (
    <div className="overflow-x-auto">
      <table aria-label={`Daftar ${config.pluralLabel}`} className="w-full min-w-[680px] text-left text-sm">
        <thead className="border-y border-line bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          <tr className="h-10">
            <th scope="col" className="w-14 px-4 text-center">NO</th>
            <th scope="col" className="px-4">{config.label.toUpperCase()}</th>
            <th scope="col" className="px-4">{config.identityLabel.toUpperCase()}</th>
            {config.hasCreatedAt && <th scope="col" className="px-4">TANGGAL DIBUAT</th>}
            {config.hasClassrooms && <th scope="col" className="px-4">KELAS AKTIF</th>}
            {config.hasClassrooms && <th scope="col" className="px-4 text-center">SISWA AKTIF</th>}
            <th scope="col" className="px-4">STATUS</th>
            <th scope="col" className="w-28 px-4 pr-5 text-right">AKSI</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {isLoading ? (
            <tr>
              <td colSpan={colCount} className="px-5 py-16 text-center text-muted-foreground">
                <span role="status">Memuat data {config.label.toLowerCase()}...</span>
              </td>
            </tr>
          ) : error ? (
            <tr>
              <td colSpan={colCount} className="px-5 py-14 text-center">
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
          ) : users.length === 0 ? (
            <tr>
              <td colSpan={colCount} className="px-5 py-16 text-center text-muted-foreground">
                <span role="status">Tidak ada data {config.label.toLowerCase()} yang ditemukan.</span>
              </td>
            </tr>
          ) : (
            users.map((user, index) => (
              <tr key={user.id} className="h-[68px] transition-colors hover:bg-slate-50/70">
                <td className="px-4 text-center tabular-nums text-muted-foreground">{offset + index + 1}</td>
                <th scope="row" className="px-4 py-3 font-normal">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-ink [overflow-wrap:anywhere]">{user.name}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground [overflow-wrap:anywhere]">{user.email}</div>
                  </div>
                </th>
                <td className="px-4 py-3">
                  <span className="inline-block rounded-md border border-line bg-white px-2.5 py-1 font-mono text-xs font-medium text-text">
                    {user.identityCode || "—"}
                  </span>
                </td>
                {config.hasCreatedAt && (
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-text">
                    {formatShortDate(user.createdAt)}
                  </td>
                )}
                {config.hasClassrooms && (
                  <td className="px-4 py-3">
                    {!user.activeClassrooms?.length ? (
                      <span className="text-xs text-muted-foreground">—</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {user.activeClassrooms.map((cls) => (
                          <span
                            key={cls.id}
                            className="inline-flex items-center rounded-md border border-navy100 bg-navy50 px-2 py-0.5 font-mono text-xs font-semibold text-navy800"
                          >
                            {cls.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                )}
                {config.hasClassrooms && (
                  <td className="px-4 py-3 text-center font-semibold tabular-nums text-ink">
                    {user.activeStudentsCount ?? 0}
                  </td>
                )}
                <td className="px-4 py-3">
                  {user.isActive ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-success">
                      <span className="size-1.5 rounded-full bg-success" aria-hidden />
                      Aktif
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                      <span className="size-1.5 rounded-full bg-slate-400" aria-hidden />
                      Nonaktif
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 pr-5">
                  <div className="flex justify-end gap-1.5">
                    <Link
                      href={{
                        pathname: editBasePath,
                        query: { [config.editIdParam]: user.id, status: "edit" },
                      }}
                      aria-label={`Edit ${config.label} ${user.name}`}
                      className={`${iconBtn} border-line text-muted-foreground hover:border-navy100 hover:bg-navy50 hover:text-navy800`}
                    >
                      <RiEditLine size={16} aria-hidden />
                    </Link>
                    <button
                      type="button"
                      aria-label={`Hapus ${config.label} ${user.name}`}
                      onClick={() => onDelete(user.id, user.name)}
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
