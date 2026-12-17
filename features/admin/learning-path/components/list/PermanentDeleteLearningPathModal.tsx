import Modal from "@/features/shared/components/Modal";

interface PermanentDeleteLearningPathModalProps {
  isOpen: boolean;
  learningPathName: string;
  errorMessage: string;
  onClose: () => void;
  onDelete: () => void;
}

export function PermanentDeleteLearningPathModal({
  isOpen,
  learningPathName,
  errorMessage,
  onClose,
  onDelete,
}: PermanentDeleteLearningPathModalProps) {
  return (
    <Modal title="Hapus Permanen" isOpen={isOpen} onClose={onClose}>
      <div className="mt-4 space-y-4">
        <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            height="20px"
            viewBox="0 -960 960 960"
            width="20px"
            className="fill-red-600 shrink-0 mt-0.5"
          >
            <path d="M480-280q17 0 28.5-11.5T520-320q0-17-11.5-28.5T480-360q-17 0-28.5 11.5T440-320q0 17 11.5 28.5T480-280Zm-40-160h80v-240h-80v240Zm40 360q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z" />
          </svg>
          <div>
            <p className="text-sm font-medium text-red-800">
              Ini tidak dapat dibatalkan
            </p>
            <p className="text-xs text-red-700 mt-1">
              Hanya path yang benar-benar kosong (0 kelas, 0 pendaftaran, 0
              sertifikat) yang bisa dihapus permanen.
            </p>
          </div>
        </div>
        <p className="text-sm text-gray-700">
          Hapus permanen <b>{learningPathName}</b>?
        </p>
        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">{errorMessage}</p>
          </div>
        )}
        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
          >
            Batal
          </button>
          <button
            onClick={onDelete}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-all"
          >
            Hapus Permanen
          </button>
        </div>
      </div>
    </Modal>
  );
}
