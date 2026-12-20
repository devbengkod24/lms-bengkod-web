"use client";

import { useState } from "react";
import { RiAddLine, RiDeleteBinLine, RiEditLine, RiNotification3Line } from "@remixicon/react";
import Modal from "@/features/shared/components/Modal";
import EditFormInfo from "@/features/shared/components/EditFormInfo";
import PostFormInfo from "@/features/shared/components/PostFormInfo";
import splitTextByURL from "@/app/lib/validUrl";
import type { DetailProps } from "../../../types/classroomDetail";
import { displayDate, visibleRows } from "../../../utils/detail";
import { iconButton, Pager, primary, Search, toolbar } from "../DetailControls";

export function PremiumAnnouncements({ model, item }: DetailProps) {
  const teaching = model.role_user === "assistant" || model.role_user === "lecture";
  const [localSearch, setLocalSearch] = useState("");
  const search = teaching ? model.searchTerm : localSearch;
  const [requested, change] = useState(1);
  const { selectedInformation: selected } = model;
  const id = item.classroom.id;
  const matches = item.class_informations.filter(info => info.title.toLowerCase().includes(search.toLowerCase()));
  const size = teaching ? 5 : 4;
  const page = teaching ? model.currentPageInfo : requested;
  const changePage = teaching ? model.setCurrentPageInfo : change;
  const { page: current, rows } = visibleRows(matches, page, size);
  function searchInfo(value: string) {
    if (teaching) {
      model.setSearchTerm(value);
      model.setCurrentPage(1);
    } else setLocalSearch(value);
    changePage(1);
  }
  return (
    <div id="informasi">
      <div className={toolbar}>
        <p className="!text-sm text-muted-foreground">Pengumuman yang tampil di halaman mahasiswa kelas</p>
        <div className="flex flex-wrap gap-2">
          <Search value={search} change={searchInfo} label="Cari informasi..." />
          <button className={primary} onClick={() => model.handleOpenModalInfo()}><RiAddLine size={18} /> Tambah Informasi</button>
        </div>
      </div>
      {rows.map((info, index) => (
        <article key={info.id ?? index} className="flex items-start gap-3 border-t border-slate-100 px-4 py-4 sm:px-5">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-navy100 bg-navy50 text-navy800">
            <RiNotification3Line size={18} />
          </span>
          <div className="min-w-0 grow break-words">
            <h3 className="!text-sm font-semibold text-ink">{info.title}</h3>
            {info.description && <div className="mt-1 whitespace-pre-line text-sm leading-5">{splitTextByURL(info.description)}</div>}
            {"created_at" in info && typeof info.created_at === "string" &&
              <time className="mt-1 block text-xs text-muted-foreground">{displayDate(info.created_at, true)}</time>}
          </div>
          <div className="flex gap-1.5 self-center">
            <button className={iconButton} title="Edit informasi" onClick={() => model.handleOpenModalInfo(info)}><RiEditLine size={18} /></button>
            <button className={iconButton + " !text-danger"} title="Hapus informasi"
              onClick={() => model.handleOpenDeleteModal(() => model.handleDeleteInfo(id, info.id!))}><RiDeleteBinLine size={18} /></button>
          </div>
        </article>
      ))}
      <Pager total={matches.length} page={current} size={size} change={changePage} label="informasi" />
      <Modal title={selected?.id ? "Update Info" : "Tambah Info"} isOpen={model.isModalOpen} onClose={model.handleCloseModalInfo}>
        {selected?.id
          ? <EditFormInfo user={selected} onSave={info => model.handleUpdateInfo(info, id, selected.id!)} />
          : <PostFormInfo user={selected} onSave={info => model.handleSaveInfo(info, id)} />}
      </Modal>
    </div>
  );
}
