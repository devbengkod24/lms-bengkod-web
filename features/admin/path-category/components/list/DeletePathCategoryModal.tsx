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
      <p className="text-sm text-text">
        Apakah Anda yakin ingin menghapus Kategori Learning Path <strong className="text-ink">{target?.title}</strong>?
      </p>
      <div className="mt-4 flex justify-end gap-2 text-[13px]">
        <button type="button" onClick={onClose}
          className="h-10 cursor-pointer rounded-lg border border-lineStrong bg-white px-4 text-text hover:bg-navy50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700">
          Batal
        </button>
        <button type="button" onClick={onConfirm}
          className="h-10 cursor-pointer rounded-lg bg-red-600 px-4 font-semibold text-white hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2">
          Hapus
        </button>
      </div>
    </Modal>
  );
}
