"use client";

import { RiAddLine, RiArrowDownSLine, RiSearchLine } from "@remixicon/react";
import type { ClassroomListModel as Model } from "@/features/shared/classroom";
import { useClassroomDialogs } from "../../hooks/useClassroomDialogs";
import { ClassroomDialogs } from "./ClassroomDialogs";
import { ManagementTable } from "./ManagementTable";
import { ClassroomPagination } from "./ClassroomPagination";

const field = "h-9 w-full rounded-lg border border-lineStrong bg-white pl-3 pr-8 text-[12.5px] text-ink outline-none focus:border-navy700 focus:ring-2 focus:ring-navy100";

function Filters({ filters, kelas, total }: Pick<Model, "filters" | "kelas" | "total">) {
  const { handleSearchChange, setCurrentPage, statusFilter, setStatusFilter, kategoriFilter, setKategoriFilter } = filters;
  const active = kelas.filter((row) => row.is_active).length;

  return (
    <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-100 px-4 py-3.5 sm:px-5">
      <label className="relative w-full sm:w-auto sm:min-w-48 sm:max-w-[290px] sm:flex-1">
        <RiSearchLine aria-hidden size={16} className="absolute left-3 top-2.5 text-slate-400" />
        <input id="table-search" type="search" aria-label="Cari nama kelas" placeholder="Cari nama kelas..."
          onChange={handleSearchChange} className={`${field} !border-line !bg-slate-50 !pl-9 placeholder:text-slate-400`} />
      </label>
      <label className="relative min-w-[126px] flex-1 sm:w-[134px] sm:flex-none">
        <select aria-label="Status kelas" className={`${field} cursor-pointer appearance-none`} value={statusFilter}
          onChange={(event) => { setStatusFilter(event.target.value); setCurrentPage(1); }}>
          <option value="all">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Tidak Aktif</option>
        </select>
        <RiArrowDownSLine aria-hidden size={16} className="pointer-events-none absolute right-2.5 top-2.5 text-slate-500" />
      </label>
      <label className="relative min-w-[140px] flex-1 sm:w-[148px] sm:flex-none">
        <select aria-label="Kategori kelas" className={`${field} cursor-pointer appearance-none`} value={kategoriFilter}
          onChange={(event) => { setKategoriFilter(event.target.value); setCurrentPage(1); }}>
          <option value="all">Semua Kategori</option>
          <option value="free">Free</option>
          <option value="premium">Premium</option>
        </select>
        <RiArrowDownSLine aria-hidden size={16} className="pointer-events-none absolute right-2.5 top-2.5 text-slate-500" />
      </label>
      <span aria-live="polite" className="w-full text-xs text-slate-500 sm:ml-auto sm:w-auto">
        {total !== kelas.length && "Halaman ini · "}{active} aktif <span className="mx-1">•</span> {kelas.length - active} nonaktif
      </span>
    </div>
  );
}

export function ClassroomManagement({ model }: { model: Model }) {
  const { role, kelas, loading, error, isMobile, access, filters, pagination, total } = model;
  const { dialogs, onDelete } = useClassroomDialogs(model.refresh);
  const actions = { canDelete: access.canDelete, onDelete };
  const period = kelas[0]?.period_label;
  const samePeriod = period && kelas.every((row) => row.period_label === period);
  const offset = isMobile ? 0 : (pagination.currentPage - 1) * pagination.pageSize;

  return (
    <section className="min-w-0 text-ink">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold leading-[30px]">Daftar Kelas</h1>
          <p className="mt-0.5 !text-[12.5px] leading-[19px] text-slate-500">
            {samePeriod && total === kelas.length ? `Kelola seluruh kelas pada periode ${period}` : "Kelola kelas dan informasi pembelajaran"}
          </p>
        </div>
        <button type="button" disabled={loading || !access.canManage} onClick={() => dialogs.setIsTypeModalOpen(true)}
          className="inline-flex h-[38px] items-center justify-center gap-2 rounded-lg bg-navy800 px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-navy900 focus-visible:ring-2 focus-visible:ring-navy700 focus-visible:ring-offset-2">
          <RiAddLine aria-hidden size={16} /> Tambah Kelas
        </button>
      </header>
      <div className="overflow-hidden rounded-xl border border-line bg-white">
        {loading ? (
          <div role="status" className="space-y-4 p-5 motion-safe:animate-pulse">
            <span className="sr-only">Memuat kelas</span>
            <div className="h-9 w-2/3 rounded-lg bg-slate-100" />
            {Array.from({ length: 5 }, (_, i) => <div key={i} className="h-14 rounded-md bg-slate-50" />)}
          </div>
        ) : error ? (
          <div role="alert" className="py-16 text-center text-sm">
            {error}. <button className="font-semibold text-navy800 underline" onClick={() => window.location.reload()}>Muat ulang</button>
          </div>
        ) : (
          <>
            <Filters filters={filters} kelas={kelas} total={total} />
            {kelas.length ? (
              <ManagementTable rows={kelas} actions={actions} offset={offset} mobile={isMobile} />
            ) : (
              <div role="status" className="px-4 py-20 text-center text-sm text-slate-500">
                <strong className="block text-ink">Tidak ada kelas tersedia</strong>
                Coba ubah kata pencarian atau filter.
              </div>
            )}
            {!isMobile && <ClassroomPagination pagination={pagination} offset={offset} count={kelas.length} total={total} />}
          </>
        )}
      </div>
      <ClassroomDialogs role={role} {...dialogs} />
    </section>
  );
}
