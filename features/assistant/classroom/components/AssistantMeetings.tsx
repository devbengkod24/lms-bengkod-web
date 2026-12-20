import Link from "next/link";
import { RiEditLine } from "@remixicon/react";
import { ClassroomMeetings, type ClassroomDetailModel } from "@/features/shared/classroom";
import EditForm from "@/features/shared/components/EditForm";
import Modal from "@/features/shared/components/Modal";

export function AssistantMeetings({ model }: { model: ClassroomDetailModel }) {
  const item = model.kelas[0];
  return (
    <div id="group-content" className="p-3 sm:p-5">
      <ClassroomMeetings item={item} renderActions={meeting => (
        <>
          <Link href={`/dashboard/asisten/kelas/${item.classroom.id}/${meeting.id}`}
            aria-label={`Masuk pertemuan ${meeting.week}`}
            className="rounded-lg bg-navy800 px-4 py-2 text-center text-[13px] font-semibold text-white hover:bg-navy900 focus-visible:ring-2 max-md:flex-1">
            Masuk
          </Link>
          <button type="button" onClick={() => model.handleOpenModal("edit", meeting)}
            title="Edit tanggal" aria-label={`Edit tanggal pertemuan ${meeting.week}`}
            className="grid size-10 place-items-center rounded-lg border border-line text-muted-foreground hover:bg-navy50 hover:text-navy800 focus-visible:ring-2 md:size-9">
            <RiEditLine size={16} aria-hidden="true" />
          </button>
        </>
      )} />
      <Modal title="Edit Pertemuan" isOpen={model.isModalOpen && model.modalMode === "edit"} onClose={model.handleCloseModal}>
        {model.selectedMeeting && <EditForm user={model.selectedMeeting} onSave={model.handleSaveMeeting} />}
      </Modal>
    </div>
  );
}
