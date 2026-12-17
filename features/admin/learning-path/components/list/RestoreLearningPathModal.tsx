import Modal from "@/features/shared/components/Modal";

interface RestoreLearningPathModalProps {
  isOpen: boolean;
  learningPathName: string;
  onClose: () => void;
  onRestore: () => void;
}

export function RestoreLearningPathModal({ isOpen, learningPathName, onClose, onRestore }: RestoreLearningPathModalProps) {
  return (
    <Modal title="Pulihkan Learning Path" isOpen={isOpen} onClose={onClose}>
      <div className="mt-4 space-y-4">
        <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            height="20px"
            viewBox="0 -960 960 960"
            width="20px"
            className="fill-blue-600 shrink-0 mt-0.5"
          >
            <path d="M440-122q-121-15-200.5-105.5T160-440q0-66 26-124.5T260-672l57 57q-38 34-57.5 79T240-440q0 88 56 155.5T440-202v80Zm80 0v-80q87-16 143.5-83T720-440q0-100-70-170t-170-70h-3l44 44-56 56-140-140 140-140 56 56-44 44h3q134 0 227 93t93 227q0 121-79.5 211.5T520-122Z" />
          </svg>
          <p className="text-sm text-blue-800">
            Path akan dipulihkan dan muncul kembali di katalog untuk pendaftar
            baru.
          </p>
        </div>
        <p className="text-sm text-gray-700">
          Pulihkan learning path <b>{learningPathName}</b>?
        </p>
        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
          >
            Batal
          </button>
          <button
            onClick={onRestore}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-all"
          >
            Pulihkan
          </button>
        </div>
      </div>
    </Modal>
  );
}
