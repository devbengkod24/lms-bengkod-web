import Link from "next/link";
import type { ChangeEventHandler } from "react";
import { RiAddLine, RiLayoutLine, RiSearchLine } from "@remixicon/react";
import { primary, secondary } from "../styles";

export function CourseToolbar({ onSearchChange }: { onSearchChange: ChangeEventHandler<HTMLInputElement> }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="!text-2xl font-bold leading-8">Kursus</h1>
        <p className="mt-1 !text-sm leading-5 text-slate-500">Kelola katalog kursus, silabus, dan template materi pembelajaran.</p>
      </div>
      <div className="flex w-full flex-wrap items-end gap-3 sm:w-auto">
        <div className="relative w-full sm:w-60">
          <label htmlFor="table-search" className="mb-1 block text-[13px] text-text">Cari kursus</label>
          <RiSearchLine size={16} aria-hidden className="pointer-events-none absolute bottom-3 left-3 text-muted-foreground" />
          <input id="table-search" type="search" placeholder="Ketik judul kursus" onChange={onSearchChange}
            className="h-10 w-full rounded-lg border border-line bg-slate-50 pl-9 pr-3 text-sm placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100" />
        </div>
        <Link href="/dashboard/admin/template" className={secondary}><RiLayoutLine size={16} aria-hidden />Template</Link>
        <Link href="kursus/tambah" className={primary}>
          <RiAddLine size={18} aria-hidden /><span className="sr-only">Tambah </span>Kursus
        </Link>
      </div>
    </header>
  );
}
