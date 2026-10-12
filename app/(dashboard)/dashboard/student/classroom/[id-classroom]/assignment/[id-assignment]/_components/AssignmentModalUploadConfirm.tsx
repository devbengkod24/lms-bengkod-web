import Button from "@/features/shared/components/Button";
import Modal from "@/features/shared/components/Modal";

const AssignmentModalUploadConfirm = ({ isOpen, onClose, onSubmit }) => {
  return (
    <Modal title="Konfirmasi Upload" isOpen={isOpen} onClose={onClose}>
      <div className="mt-4">
        <div className="bg-yellow-50 p-4 rounded-lg mb-4">
          <div className="flex flex-row items-start">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="24px"
              viewBox="0 -960 960 960"
              width="24px"
              fill="#D97706"
              className="flex-shrink-0 mr-2 mt-0.5"
            >
              <path d="M480-280q17 0 28.5-11.5T520-320q0-17-11.5-28.5T480-360q-17 0-28.5 11.5T440-320q0 17 11.5 28.5T480-280Zm-40-160h80v-240h-80v240Zm40 360q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" />
            </svg>
            <p className="text-sm text-yellow-700">
              Perhatian: Anda tidak dapat lagi mengubah tugas yang Anda kerjakan
              setelah menekan tombol Konfirmasi.
            </p>
          </div>
        </div>
        <div className="flex justify-end space-x-3 pt-2">
          <Button text="Batal" theme="tertiary" onClick={onClose} />
          <Button
            text="Konfirmasi"
            onClick={onSubmit}
            className="bg-[#1E3A8A] hover:bg-[#152A66]"
          />
        </div>
      </div>
    </Modal>
  );
};

export default AssignmentModalUploadConfirm;
