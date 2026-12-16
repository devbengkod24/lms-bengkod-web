import Modal from "@/features/shared/components/Modal";
import type { DeleteTarget } from "../../types";

interface Props {
  target: DeleteTarget | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeletePathCategoryModal({ target, onClose, onConfirm }: Props) {
  return (
    <Modal title="Konfirmasi Hapus" isOpen={Boolean(target)} onClose={onClose}>
      <p className="text-gray-700">
        Apakah Anda yakin ingin menghapus Kategori Learning Path <strong>{target?.title}</strong>?
      </p>
      <div className="flex justify-end gap-2 mt-4">
        <button
          onClick={onClose}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
        >
          Batal
        </button>
        <button
          onClick={onConfirm}
          className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
        >
          Hapus
        </button>
      </div>
    </Modal>
  );
}
