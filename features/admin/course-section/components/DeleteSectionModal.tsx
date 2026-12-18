import Button from "@/features/shared/components/Button";
import Modal from "@/features/shared/components/Modal";
import type { SectionPageState } from "../hooks/useSectionPage";

interface DeleteSectionModalProps {
  page: SectionPageState;
}

export function DeleteSectionModal({ page }: DeleteSectionModalProps) {
  const { deleteType, isModalOpenDelete, handleCloseDeleteModal, handleDelete } = page;

  return (
    <Modal
      title={deleteType === "section" ? "Hapus Section" : "Hapus Artikel"}
      isOpen={isModalOpenDelete}
      onClose={handleCloseDeleteModal}
    >
      <div className="mt-4">
        <p className="mb-4">Apakah anda yakin ingin menghapus ini?</p>
        <Button text="Hapus" className="w-full" onClick={handleDelete} />
      </div>
    </Modal>
  );
}
