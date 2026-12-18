import Modal from "@/features/shared/components/Modal";

export function MobileWarningModal({ isOpen, onCancel, onProceed }: { isOpen: boolean; onCancel: () => void; onProceed: () => void }) {
  return (
    <Modal
      title="Buka di Layar Lebih Besar"
      isOpen={isOpen}
      onClose={onCancel}
    >
      <div className="mt-4">
        <p className="text-sm text-neutral2 mb-4">
          Mengelola konten kursus lebih nyaman di layar besar. Tetap lanjut di sini?
        </p>
        <div className="flex flex-row gap-2 justify-end">
          <button
            onClick={onCancel}
            className="flex-1 sm:flex-none px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
          >
            Batal
          </button>
          <button
            onClick={onProceed}
            className="flex-1 sm:flex-none px-4 py-2 bg-primary1 hover:bg-primary2 text-white rounded-lg text-sm font-medium transition-all"
          >
            Lanjutkan Saja
          </button>
        </div>
      </div>
    </Modal>
  );
}
