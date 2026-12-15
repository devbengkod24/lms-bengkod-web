import { RiArrowDownSLine, RiArrowLeftSLine, RiArrowRightSLine, RiSearchLine } from "@remixicon/react";
import type { AbsenceModel } from "@/features/shared/absence";
import { pageNumbers, pageOffset, typeLabel } from "../utils/absence";

const field = "h-9 w-full rounded-lg border border-lineStrong bg-white pl-3 pr-8 text-sm text-text outline-none focus:border-navy700 focus:ring-2 focus:ring-navy100";
const arrow = "pointer-events-none absolute right-2 top-2.5 text-slate-500";

type Props = { model: AbsenceModel; type: string };

export function AbsenceToolbar({ model, type, setType }: Props & { setType: (type: string) => void }) {
  const { filters, stats, list } = model;
  const types = new Set(["Sakit", "Izin", "Lainnya", type, ...list.filteredData.map(row => typeLabel(row.absence_type))]);
  return (
    <div className="flex flex-wrap items-center gap-2.5 px-4 py-3.5 sm:px-5">
      <label className="relative w-full sm:w-[292px]">
        <RiSearchLine size={16} className="absolute left-3 top-2.5 text-slate-400" aria-hidden />
        <input type="text" id="table-search" aria-label="Cari mahasiswa atau kelas"
          placeholder="Cari nama mahasiswa atau kelas..." onChange={filters.handleSearchChange}
          className={`${field} !border-line !bg-slate-50 !pl-9 !pr-2 placeholder:text-slate-400`} />
      </label>
      <label className="relative min-w-[144px] flex-1 sm:flex-none">
        <select aria-label="Status pengajuan" className={`${field} appearance-none`} value={list.filteredStatus}
          onChange={event => filters.handleFilterChange(event.target.value)}>
          <option value="semua">Semua Status</option>
          <option value="menunggu">Menunggu</option>
          <option value="approved">Diterima</option>
          <option value="rejected">Ditolak</option>
        </select>
        <RiArrowDownSLine size={16} className={arrow} aria-hidden />
      </label>
      <label className="relative min-w-[174px] flex-1 sm:flex-none" title="Filter keterangan di halaman ini">
        <select aria-label="Keterangan di halaman ini" className={`${field} appearance-none`}
          value={type} onChange={event => setType(event.target.value)}>
          <option value="">Semua Keterangan</option>
          <optgroup label="Di halaman ini">
            {[...types].filter(Boolean).map(value => <option key={value} value={value}>{value}</option>)}
          </optgroup>
        </select>
        <RiArrowDownSLine size={16} className={arrow} aria-hidden />
      </label>
      <span className="ml-auto rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[13px] font-semibold leading-4 text-amber-700">
        {stats.totalMenunggu} perlu verifikasi
      </span>
    </div>
  );
}

const button = "inline-grid size-8 place-items-center rounded-lg border border-line bg-white text-[13px] text-ink hover:bg-navy50 disabled:cursor-not-allowed disabled:opacity-40";

export function AbsencePager({ model, type, count }: Props & { count: number }) {
  const { pagination: { totalPages, currentPage, setCurrentPage }, pageInfo } = model;
  if (!totalPages) return null;
  const offset = pageOffset(pageInfo);
  const range = count ? `${offset + 1}–${offset + count}` : "0";
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-[13px] text-slate-500 sm:px-5">
      <span aria-live="polite">{type ? `${count} pengajuan di halaman ini`
        : pageInfo?.total != null && pageInfo.per_page
          ? `Menampilkan ${range} dari ${pageInfo.total} pengajuan`
          : `Menampilkan halaman ${currentPage} dari ${totalPages}`}</span>
      <nav aria-label="Halaman pengajuan izin" className="flex flex-wrap gap-1.5">
        <button type="button" aria-label="Sebelumnya" className={button} disabled={currentPage <= 1}
          onClick={() => setCurrentPage(currentPage - 1)}><RiArrowLeftSLine size={16} /></button>
        {pageNumbers(currentPage, totalPages).map((page, index) => page === null ? (
          <span key={`gap-${index}`} className="self-center" aria-hidden>…</span>
        ) : (
          <button type="button" key={page} aria-current={page === currentPage ? "page" : undefined}
            className={`${button} aria-[current=page]:border-navy800 aria-[current=page]:bg-navy800 aria-[current=page]:font-semibold aria-[current=page]:text-white`}
            onClick={() => setCurrentPage(page)}>{page}</button>
        ))}
        <button type="button" aria-label="Berikutnya" className={button} disabled={currentPage >= totalPages}
          onClick={() => setCurrentPage(currentPage + 1)}><RiArrowRightSLine size={16} /></button>
      </nav>
    </footer>
  );
}
