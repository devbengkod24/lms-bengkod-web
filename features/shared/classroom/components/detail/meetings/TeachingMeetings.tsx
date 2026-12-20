import Link from "next/link";
import { RiAddLine, RiDeleteBinLine, RiEditLine } from "@remixicon/react";
import type { ClassroomDetailModel } from "../../../hooks/useClassroomDetail";
import { ClassroomMeetings } from "./ClassroomMeetings";
import PostFormPresence from "@/features/shared/components/PostFormPresence";
import { primary, iconButton } from "../DetailControls";
import EditForm from "@/features/shared/components/EditForm";
import Modal from "@/features/shared/components/Modal";

export function TeachingMeetings({ model }: { model: ClassroomDetailModel }) {
  const item = model.kelas[0];
  const lecturer = model.role_user === "lecture";
  const path = lecturer ? "dosen" : "asisten";
  return (
    <div id="group-content" className="p-3 sm:p-5">
      <ClassroomMeetings item={item} toolbar={lecturer && (
        <button type="button" className={primary} onClick={() => model.handleOpenModal("create")}>
          <RiAddLine size={18} aria-hidden /> Tambah Pertemuan
        </button>
      )} renderActions={meeting => (
        <>
          <Link href={`/dashboard/${path}/kelas/${item.classroom.id}/${meeting.id}`}
            aria-label={`Masuk pertemuan ${meeting.week}`}
            className="rounded-lg bg-navy800 px-4 py-2 text-center text-[13px] font-semibold text-white hover:bg-navy900 focus-visible:ring-2 max-md:flex-1">
            Masuk
          </Link>
          <button type="button" onClick={() => model.handleOpenModal("edit", meeting)}
            title="Edit tanggal" aria-label={`Edit tanggal pertemuan ${meeting.week}`}
            className="grid size-10 place-items-center rounded-lg border border-line text-muted-foreground hover:bg-navy50 hover:text-navy800 focus-visible:ring-2 md:size-9">
            <RiEditLine size={16} aria-hidden="true" />
          </button>
          {lecturer && (
            <button type="button" className={iconButton + " !text-danger"} aria-label={`Hapus pertemuan ${meeting.week}`}
              onClick={() => model.handleOpenDeleteModal(() => model.handleDeletePresence(String(meeting.id)))}>
              <RiDeleteBinLine size={16} aria-hidden />
            </button>
          )}
        </>
      )} />
      <Modal title="Edit Pertemuan" isOpen={model.isModalOpen && model.modalMode === "edit"} onClose={model.handleCloseModal}>
        {model.selectedMeeting && <EditForm user={model.selectedMeeting} onSave={model.handleSaveMeeting} />}
      </Modal>
      {lecturer && (
        <Modal title="Buat Presensi Baru" isOpen={model.isModalOpen && model.modalMode === "create"} onClose={model.handleCloseModal}>
          <PostFormPresence idClassroom={item.classroom.id} onSave={date => model.handleAddPresence(item.classroom.id, date)} />
        </Modal>
      )}
    </div>
  );
}
