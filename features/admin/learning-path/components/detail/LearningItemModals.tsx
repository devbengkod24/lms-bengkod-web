import Button from "@/features/shared/components/Button";
import Modal from "@/features/shared/components/Modal";

interface LearningItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteLearningItemModal({ isOpen, onClose, onConfirm }: LearningItemModalProps) {
  return (
    <Modal
      title="Hapus Learning Item"
      isOpen={isOpen}
      onClose={onClose}
    >
      <div className="mt-4">
        <p className="mb-4">
          Apakah anda yakin ingin menghapus learning item ini?
        </p>
        <Button
          text="Hapus Learning Item"
          className="w-full"
          onClick={onConfirm}
        />
      </div>
    </Modal>
  );
}

export function SortLearningItemsModal({ isOpen, onClose, onConfirm }: LearningItemModalProps) {
  return (
    <Modal
      title="Ubah Urutan Learning Item"
      isOpen={isOpen}
      onClose={onClose}
    >
      <div className="mt-4">
        <p className="mb-4">
          Apakah anda yakin ingin merubah urutan learning item?
        </p>
        <Button
          text="Ubah Urutan Learning Item"
          className="w-full"
          onClick={onConfirm}
        />
      </div>
    </Modal>
  );
}
