"use client";

import Link from "next/link";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import { useLearningPathActions } from "../../hooks/useLearningPathActions";
import { useLearningPathList } from "../../hooks/useLearningPathList";
import type { LoadErrorKind } from "../../types";
import { LoadErrorNotice } from "../LoadErrorNotice";
import { RiAddLine } from "@remixicon/react";
import { LearningPathFooter } from "./LearningPathFooter";
import { primary, StatePanel } from "../StatePanel";
import { ArchiveLearningPathModal, Confirmation } from "./ArchiveLearningPathModal";
import { CategoryPills } from "./CategoryPills";
import { LearningPathGrid } from "./LearningPathGrid";
import { LearningPathSearchBar } from "./LearningPathSearchBar";

const LOAD_ERROR_COPY: Record<LoadErrorKind, { title: string; description: string }> = {
  connection: {
    title: "Koneksi terputus",
    description:
      "Server tidak bisa dihubungi, jadi daftar learning path belum termuat. Ini bukan berarti belum ada learning path. Periksa koneksi internet, lalu coba lagi.",
  },
  other: {
    title: "Daftar learning path tidak berhasil dimuat",
    description:
      "Server bermasalah atau akun ini tidak punya akses. Ini bukan berarti belum ada learning path. Coba lagi, atau muat ulang halaman.",
  },
};

export function LearningPathList() {
  const {
    list, searching, isLoading, loadError, pills, tab, changeTab, categoryId, changeCategory, handleSearchChange, refresh,
    currentPage, setCurrentPage, totalPages, pageSize, isSuperadmin,
  } = useLearningPathList();
  const { targetName, archive, restore, remove } = useLearningPathActions(refresh);

  const total = list?.meta?.pagination?.total;
  const archived = tab === "archived";

  return (
    <section className="min-w-0 text-ink">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="!text-2xl font-bold leading-8">Learning Path</h1>
          <p className="mt-1 !text-sm leading-5 text-slate-500">Susun urutan kursus yang akan diikuti mahasiswa.</p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <LearningPathSearchBar onChange={handleSearchChange} />
          {!archived && <Link href="learning-path/tambah" className={primary}>
            <RiAddLine size={18} aria-hidden /><span className="sr-only">Tambah </span>Learning Path
          </Link>}
        </div>
      </header>
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div role="group" aria-label="Status" className="flex rounded-lg border border-line bg-slate-100 p-1">
          {(["active", "archived"] as const).map(value => (
            <button key={value} aria-pressed={tab === value} onClick={() => changeTab(value)}
              className="h-7 cursor-pointer rounded-md px-3 text-[13px] text-muted-foreground hover:text-navy800 aria-pressed:bg-white aria-pressed:font-semibold aria-pressed:text-ink max-sm:h-11">
              {value === "active" ? "Aktif" : "Arsip"}
              {tab === value && !loadError && !isLoading && total != null && <span className="ml-2 text-navy800">{total}</span>}
            </button>
          ))}
        </div>
        <CategoryPills pills={pills} activeId={categoryId} onChange={changeCategory} />
      </div>

      {isLoading && <p role="status" className="mb-3 text-sm text-muted-foreground">Memuat learning path...</p>}
      <div aria-busy={isLoading} className="aria-busy:pointer-events-none aria-busy:opacity-60">
        {loadError ? (
          <StatePanel>
            <LoadErrorNotice kind={loadError} {...LOAD_ERROR_COPY[loadError]} busy={isLoading} onRetry={refresh} />
          </StatePanel>
        ) : list && (
          <>
            {list.data.length ? (
              <LearningPathGrid paths={list.data} archived={archived} onArchive={archive.open}
                onRestore={restore.open} onPermanentDelete={isSuperadmin ? remove.open : undefined} />
            ) : (
              <StatePanel>
                <p role="status">{searching || categoryId
                  ? "Tidak ada learning path yang cocok. Coba kata kunci atau kategori lain."
                  : archived ? "Belum ada learning path yang diarsipkan." : "Belum ada learning path aktif."}</p>
              </StatePanel>
            )}
            <LearningPathFooter currentPage={currentPage} totalPages={totalPages} pageSize={pageSize}
              count={list.data.length} total={total ?? list.data.length} setCurrentPage={setCurrentPage} />
          </>
        )}
      </div>
      {archive.isOpen && <ArchiveLearningPathModal name={targetName} onClose={archive.close} onConfirm={archive.confirm} error={archive.error} />}
      {restore.isOpen && (
        <Confirmation title="Pulihkan Learning Path" action="Pulihkan" onClose={restore.close} onConfirm={restore.confirm}>
          Pulihkan <strong>{targetName}</strong>? Learning path akan muncul kembali di katalog untuk pendaftar baru.
        </Confirmation>
      )}
      {isSuperadmin && remove.isOpen && (
        <Confirmation title="Hapus Permanen" action="Hapus Permanen" danger error={remove.error} onClose={remove.close} onConfirm={remove.confirm}>
          Hapus permanen <strong>{targetName}</strong>? Tindakan ini tidak bisa dibatalkan. Hanya learning path tanpa kelas, pendaftaran, dan sertifikat yang bisa dihapus.
        </Confirmation>
      )}
      <ToastContainer />
    </section>
  );
}
