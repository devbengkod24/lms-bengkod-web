import Link from "next/link";
import { RiArrowRightSLine, RiGroupLine } from "@remixicon/react";
import type { TeachingClassesModel, TeachingRole } from "../types";
import { PageControls } from "./PageControls";

export function TeachingClasses({ state, page, setCurrentPage, retry, rolePath }: TeachingClassesModel & { rolePath: TeachingRole }) {
  const lecturer = rolePath === "dosen";
  const title = lecturer ? "Kelas yang Diampu" : "Kelas yang Didampingi";
  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-line bg-surface">
      <h2 className="border-b border-line px-4 py-4 !text-base font-semibold text-ink">{title}</h2>
      {state.status === "loading" && (
        <div role="status" className="space-y-2 px-4 py-5 motion-safe:animate-pulse">
          <span className="sr-only">Memuat {title.toLowerCase()}…</span>
          <div className="h-4 w-3/4 rounded bg-line" />
          <div className="h-3 w-1/3 rounded bg-line" />
        </div>
      )}
      {state.status === "error" && (
        <div role="alert" className="px-4 py-5 text-center text-sm text-muted-foreground">
          Daftar kelas gagal dimuat.
          <button type="button" onClick={retry} className="mx-auto block min-h-9 rounded text-[13px] font-semibold text-navy800 hover:underline focus-visible:ring-2">
            Coba lagi
          </button>
        </div>
      )}
      {state.status === "ready" && (
        <>
          {state.result.data.length ? (
            <ul className="divide-y divide-line">
              {state.result.data.map(({ id, name, student_count }) => (
                <li key={id}>
                  <Link href={`/dashboard/${rolePath}/kelas/${id}`}
                    className="group flex items-center gap-3 px-4 py-4 transition-colors hover:bg-navy50/50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy700">
                    <div className="min-w-0 flex-1">
                      <h3 className="break-words !text-sm font-semibold text-ink group-hover:text-navy800">{name}</h3>
                      {student_count != null && (
                        <span className="mt-1 flex items-center gap-1.5 text-[13px] text-muted-foreground">
                          <RiGroupLine aria-hidden="true" className="size-4" />
                          {student_count} mahasiswa
                        </span>
                      )}
                    </div>
                    <RiArrowRightSLine aria-hidden="true" className="size-5 shrink-0 text-muted-foreground group-hover:text-navy800" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-5 text-center !text-sm text-muted-foreground">Belum ada kelas aktif yang Anda {lecturer ? "ampu" : "dampingi"}.</p>
          )}
          <PageControls label={`Halaman ${title.toLowerCase()}`} currentPage={page}
            totalPages={state.result.meta.pagination.total_pages} setCurrentPage={setCurrentPage} />
        </>
      )}
    </section>
  );
}
