"use client";

import Link from "next/link";
import { RiArrowRightLine, RiDeleteBinLine, RiEditLine, RiAddLine } from "@remixicon/react";
import { ClassroomMeetings, displayDate, DetailTable, iconButton, Pager, primary, row, toolbar, type DetailProps } from "@/features/shared/classroom";
import Modal from "@/features/shared/components/Modal";
import EditForm from "@/features/shared/components/EditForm";
import PostFormPresence from "@/features/shared/components/PostFormPresence";

export function PremiumMeetings({ model, item }: DetailProps) {
  const { presences, classroom } = item;
  const { modalMode, selectedMeeting } = model;
  return (
    <>
      <ClassroomMeetings
        item={item}
        management={{
          Table: DetailTable,
          Pager,
          rowClass: row,
          formatDate: displayDate,
          toolbar: (
            <div className={toolbar}>
              <h2 className="!text-base font-bold text-ink">Daftar Pertemuan
                <span className="ml-2 rounded-full bg-slate-100 px-2 py-1 text-xs font-normal text-muted-foreground">{presences.length} sesi tercatat</span>
              </h2>
              <button className={primary} onClick={() => model.handleOpenModal("create")}><RiAddLine size={18} /> Tambah Pertemuan</button>
            </div>
          ),
        }}
        renderActions={presence => (
          <>
            <Link className={iconButton} title="Detail pertemuan" href={`${classroom.id}/${presence.id}`}><RiArrowRightLine size={18} /></Link>
            <button className={iconButton} title="Edit pertemuan" onClick={() => model.handleOpenModal("edit", presence)}><RiEditLine size={18} /></button>
            <button className={iconButton + " !text-danger"} title="Hapus pertemuan"
              onClick={() => model.handleOpenDeleteModal(() => model.handleDeletePresence(String(presence.id)))}><RiDeleteBinLine size={18} /></button>
          </>
        )}
      />
      <Modal title={modalMode === "edit" ? "Edit Pertemuan" : "Buat Presensi Baru"}
        isOpen={model.isModalOpen} onClose={model.handleCloseModal}>
        {modalMode === "edit" && selectedMeeting && <EditForm user={selectedMeeting} onSave={model.handleSaveMeeting} />}
        {modalMode === "create" && <PostFormPresence idClassroom={classroom.id} onSave={date => model.handleAddPresence(classroom.id, date)} />}
      </Modal>
    </>
  );
}
