import Modal from "../../../../../component/general/Modal";

const ListLearningPathDeleteModal = ({
  isOpen,
  onClose,
  onDelete,
  learningPathName,
  errorMessage,
}: {
  isOpen: boolean;
  onClose: () => void;
  onDelete: () => void;
  learningPathName: string;
  errorMessage?: string;
}) => {
  return (
    <Modal title="Arsipkan Learning Path" isOpen={isOpen} onClose={onClose}>
      <div className="mt-4 space-y-4">
        <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
          {/* Icon archive */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            height="20px"
            viewBox="0 -960 960 960"
            width="20px"
            className="fill-amber-600 shrink-0 mt-0.5"
          >
            <path d="M200-120q-33 0-56.5-23.5T120-200v-499q0-14 4.5-27t13.5-24l50-61q11-14 27.5-21.5T248-840h464q18 0 34.5 7.5T774-811l50 61q9 11 12.5 24t3.5 27v499q0 33-23.5 56.5T760-120H200Zm16-600h528l-34-40H250l-34 40Zm-16 80v400h560v-400H200Zm280 320 160-160-56-56-64 64v-168h-80v168l-64-64-56 56 160 160Zm-280 80h560-560Z" />
          </svg>
          <div>
            <p className="text-sm font-medium text-amber-800">
              Path akan diarsipkan, bukan dihapus
            </p>
            <p className="text-xs text-amber-700 mt-1">
              Mahasiswa yang sudah terdaftar tetap bisa melanjutkan belajar.
              Path hanya tidak muncul untuk pendaftar baru.
            </p>
          </div>
        </div>

        <p className="text-sm text-gray-700">
          Arsipkan learning path <b>{learningPathName}</b>?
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
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-sm font-medium transition-all"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="16px"
              viewBox="0 -960 960 960"
              width="16px"
              className="fill-white"
            >
              <path d="M200-120q-33 0-56.5-23.5T120-200v-499q0-14 4.5-27t13.5-24l50-61q11-14 27.5-21.5T248-840h464q18 0 34.5 7.5T774-811l50 61q9 11 12.5 24t3.5 27v499q0 33-23.5 56.5T760-120H200Zm16-600h528l-34-40H250l-34 40Zm-16 80v400h560v-400H200Zm280 320 160-160-56-56-64 64v-168h-80v168l-64-64-56 56 160 160Zm-280 80h560-560Z" />
            </svg>
            Arsipkan
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ListLearningPathDeleteModal;
