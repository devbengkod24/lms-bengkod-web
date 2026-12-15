"use client";

import Modal from "@/features/shared/components/Modal";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  title?: string;
  message?: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export default function DeleteConfirmModal({
  isOpen,
  title = "Konfirmasi Hapus",
  message = "Apakah kamu ingin menghapus?",
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="py-4">
        <p>{message}</p>
        <div className="flex justify-end mt-4 gap-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded-md">Kembali</button>
          <button onClick={onConfirm} className="px-4 py-2 bg-red-600 text-white rounded-md">Hapus</button>
        </div>
      </div>
    </Modal>
  );
}
